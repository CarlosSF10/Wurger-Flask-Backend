from flask import Flask, request, jsonify
from flask_cors import CORS
from src.database import db
from src.routes.product_routes import product_bp 
from src.routes.usuario_routes import usuario_bp 
from src.routes.promo_routes import promo_bp # Nueva ruta de promociones
from src.models.entities import Usuario 
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)

# Configuración de CORS para permitir la comunicación con el Frontend (React)
CORS(app)

# --- CONFIGURACIÓN DE SQLALCHEMY ---
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+mysqlconnector://root:@localhost/wurger'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicializar SQLAlchemy
db.init_app(app)

# --- CONFIGURACIÓN DE BASE DE DATOS MANUAL (mysql-connector) ---
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '', 
    'database': 'wurger'
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**db_config)
        return connection
    except Error as e:
        print(f"❌ ERROR DE CONEXIÓN DB MANUAL: {e}")
        return None

# --- REGISTRO DE BLUEPRINTS ---
app.register_blueprint(product_bp, url_prefix='/api')
app.register_blueprint(usuario_bp, url_prefix='/api')
app.register_blueprint(promo_bp, url_prefix='/api')

# --- 1. OBTENER LISTADO DE PEDIDOS ---
@app.route('/api/pedidos', methods=['GET'])
def get_pedidos():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Error de DB"}), 500
    try:
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT 
                id_pedido AS id, 
                fecha, 
                total_venta AS total, 
                estado, 
                observaciones 
            FROM pedido 
            ORDER BY fecha DESC
        """
        cursor.execute(query)
        pedidos = cursor.fetchall()
        return jsonify(pedidos)
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

# --- 2. OBTENER PRODUCTOS (CARGA EL MENÚ CON PRECIOS REALES) ---
@app.route('/api/productos', methods=['GET'])
def get_productos_selector():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Error de conexión a la base de datos"}), 500
    try:
        cursor = conn.cursor(dictionary=True)
        # Aseguramos que precio y stock vengan como números claros
        query = """
            SELECT 
                id_producto_terminado AS id, 
                nombre, 
                descripcion, 
                categoria, 
                precio, 
                stock_actual, 
                imagen 
            FROM producto_terminado 
            WHERE estado = 'Activo'
        """
        cursor.execute(query)
        productos = cursor.fetchall()
        return jsonify(productos)
    except Error as e:
        print(f"❌ Error en query productos: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

# --- 3. REGISTRAR VENTA, CREAR PEDIDO Y DESCONTAR STOCK ---
@app.route('/api/ventas', methods=['POST'])
def create_venta():
    data = request.json
    id_usuario = data.get('id_usuario_info', 1) 
    # Soportamos múltiples nombres de llave para el carrito
    productos_vendidos = data.get('productos') or data.get('carrito', [])
    observaciones = data.get('observaciones', '')

    # Si la lista está vacía, lanzamos el 400
    if not productos_vendidos:
        return jsonify({"error": "Carrito vacío"}), 400

    conn = get_db_connection()
    if conn is None: return jsonify({"error": "Error de conexión"}), 500

    try:
        cursor = conn.cursor()
        
        # Calculamos el total asegurando que cada item sea procesado como número
        total_venta = 0
        for item in productos_vendidos:
            # Buscamos 'precio' o 'price' y 'cantidad' o 'quantity'
            p = float(item.get('precio') or item.get('price') or 0)
            q = int(item.get('cantidad') or item.get('quantity') or 1)
            total_venta += (p * q)
        
        # Si el total sigue siendo 0 después del cálculo, hay un problema de datos
        if total_venta <= 0:
            return jsonify({"error": "Error en los precios del carrito"}), 400

        # Insertar registro en la tabla de ventas
        sql_venta = "INSERT INTO venta (fecha, estado, Total_venta, id_usuario) VALUES (NOW(), 'Pagada', %s, %s)"
        cursor.execute(sql_venta, (total_venta, id_usuario))
        id_venta = cursor.lastrowid

        # Insertar registro en la tabla de pedidos
        sql_pedido = "INSERT INTO pedido (fecha, estado, id_usuario_info, total_venta, observaciones) VALUES (NOW(), 'Pendiente', %s, %s, %s)"
        cursor.execute(sql_pedido, (id_usuario, total_venta, observaciones))

        for prod in productos_vendidos:
            cantidad = int(prod.get('cantidad') or prod.get('quantity') or 1)
            precio = float(prod.get('precio') or prod.get('price') or 0)
            subtotal = precio * cantidad
            prod_id = prod.get('id')

            # Detalle de la venta
            sql_detalle = "INSERT INTO detalle_venta (cantidad, precio_unitario, subtotal, id_venta, id_producto) VALUES (%s, %s, %s, %s, %s)"
            cursor.execute(sql_detalle, (cantidad, precio, subtotal, id_venta, prod_id))

            # Descontar stock de producto_terminado
            cursor.execute("UPDATE producto_terminado SET stock_actual = stock_actual - %s WHERE id_producto_terminado = %s",
                           (cantidad, prod_id))

        conn.commit()
        return jsonify({"message": "Venta exitosa", "id_venta": id_venta}), 201
    except Exception as e:
        if conn: conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

# --- 4. GESTIÓN DE GASTOS ---
@app.route('/api/gastos', methods=['GET'])
def get_gastos():
    conn = get_db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id_gasto, descripcion, monto, categoria, fecha FROM gasto ORDER BY fecha DESC")
        return jsonify(cursor.fetchall())
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

@app.route('/api/gastos', methods=['POST'])
def add_gasto():
    data = request.json
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        sql = "INSERT INTO gasto (descripcion, monto, categoria, fecha) VALUES (%s, %s, %s, NOW())"
        cursor.execute(sql, (data['descripcion'], data['monto'], data['categoria']))
        conn.commit()
        return jsonify({"message": "Gasto guardado correctamente"}), 201
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

# --- 5. CIERRE DE CAJA ---
@app.route('/api/cierre/resumen-hoy', methods=['GET'])
def get_resumen_hoy():
    conn = get_db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT SUM(Total_venta) as total FROM venta WHERE DATE(fecha) = CURDATE()")
        ventas_res = cursor.fetchone()
        ventas = ventas_res['total'] if ventas_res['total'] else 0
        
        cursor.execute("SELECT SUM(monto) as total FROM gasto WHERE DATE(fecha) = CURDATE()")
        gastos_res = cursor.fetchone()
        gastos = gastos_res['total'] if gastos_res['total'] else 0
        
        return jsonify({
            "total_ventas": float(ventas),
            "total_gastos": float(gastos),
            "saldo_esperado": float(ventas - gastos)
        })
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

@app.route('/api/cierre', methods=['POST'])
def save_cierre():
    data = request.json
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        sql = """INSERT INTO cierre_caja (fecha, total_ventas, total_gastos, saldo_esperado, saldo_real, diferencia) 
                  VALUES (NOW(), %s, %s, %s, %s, %s)"""
        diferencia = float(data['saldo_real']) - float(data['saldo_esperado'])
        cursor.execute(sql, (data['total_ventas'], data['total_gastos'], data['saldo_esperado'], data['saldo_real'], diferencia))
        conn.commit()
        return jsonify({"message": "Cierre guardado correctamente"}), 201
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn: conn.close()

# --- INICIO DEL SERVIDOR ---
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)