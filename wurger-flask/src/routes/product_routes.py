from flask import Blueprint, jsonify, request
from src.models.entities import ProductoTerminado, Receta, Usuario, Pedido, CategoriaProducto
from src.database import db
from flask_mail import Message
from datetime import date

product_bp = Blueprint('products', __name__)

def enviar_alerta_stock(nombre_insumo, stock_restante):
    from app import mail 
    try:
        msg_admin = Message(
            subject=f"⚠️ STOCK BAJO: {nombre_insumo}",
            recipients=["carlossanchezvargass.f@gmail.com"], 
            body=f"El insumo '{nombre_insumo}' ha bajado del mínimo. Quedan: {stock_restante} unidades."
        )
        mail.send(msg_admin)
    except Exception as e:
        print(f"❌ Error al enviar correo: {e}")

# --- 1. LISTAR PRODUCTOS ---
@product_bp.route('/products', methods=['GET'])
def get_products():
    try:
        productos = ProductoTerminado.query.all()
        resultado = []
        for p in productos:
            resultado.append({
                "id_producto": p.id_producto,
                "nombre_producto": p.nombre_producto,
                "stock": p.stock,
                "stock_min": p.stock_min,
                "precio": float(p.precio_venta) if p.precio_venta else 0.0,
                "precio_venta": float(p.precio_venta) if p.precio_venta else 0.0,
                "tipo_producto": p.tipo_producto,
                "categoria_uso": p.categoria_uso,
                "unidad_medida": p.unidad_medida,
                "estado": p.estado,
                "id_categoria": p.id_categoria,
                "imagen": p.imagen,
                "descripcion": p.categoria_uso 
            })
        return jsonify(resultado), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 2. OBTENER CATEGORÍAS ---
@product_bp.route('/categories', methods=['GET'])
def get_categories():
    try:
        categorias = CategoriaProducto.query.all()
        return jsonify([
            {"id_categoria": c.id_categoria, "nombre_categoria": c.nombre_categoria} 
            for c in categorias
        ]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 3. CREAR PRODUCTO ---
@product_bp.route('/products', methods=['POST'])
def create_product():
    try:
        data = request.get_json()
        nuevo_p = ProductoTerminado(
            nombre_producto=data.get('nombre_producto'),
            stock=int(data.get('stock', 0)),
            stock_min=int(data.get('stock_min', 5)),
            precio_compra=float(data.get('precio_compra', 0)),
            precio_venta=float(data.get('precio_venta', 0)),
            tipo_producto=data.get('tipo_producto', 'Insumo'),
            categoria_uso=data.get('categoria_uso', 'Venta'),
            unidad_medida=data.get('unidad_medida', 'unidades'),
            id_categoria=data.get('id_categoria'),
            estado=data.get('estado', 'Activo'),
            imagen=data.get('imagen')
        )
        db.session.add(nuevo_p)
        db.session.commit()
        return jsonify({"message": "Producto creado", "id": nuevo_p.id_producto}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# --- 4. PROCESAR VENTA INDIVIDUAL ---
@product_bp.route('/products/sell/<int:id>', methods=['POST'])
def sell_product(id):
    try:
        producto_venta = ProductoTerminado.query.get(id)
        if not producto_venta: return jsonify({"error": "No encontrado"}), 404
        
        ingredientes = Receta.query.filter_by(id_producto_final=id).all()
        if not ingredientes:
            producto_venta.stock -= 1
        else:
            for item in ingredientes:
                insumo = ProductoTerminado.query.get(item.id_insumo)
                if insumo:
                    insumo.stock -= int(item.cantidad_necesaria)
                    if insumo.stock <= insumo.stock_min:
                        enviar_alerta_stock(insumo.nombre_producto, insumo.stock)

        nuevo_pedido = Pedido(
            fecha=date.today(),
            observaciones=f"Venta de {producto_venta.nombre_producto}",
            estado='Entregado',
            id_usuario_info=1,
            total_venta=float(producto_venta.precio_venta) if producto_venta.precio_venta else 0.0
        )
        db.session.add(nuevo_pedido)
        db.session.commit()
        return jsonify({"message": "Venta registrada"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# --- 5. ACTUALIZAR PRODUCTO ---
@product_bp.route('/products/<int:id>', methods=['PUT'])
def update_product(id):
    try:
        data = request.get_json()
        p = ProductoTerminado.query.get(id)
        if not p: return jsonify({"error": "No encontrado"}), 404
        p.nombre_producto = data.get('nombre_producto', p.nombre_producto)
        p.stock = int(data.get('stock', p.stock))
        p.precio_venta = float(data.get('precio_venta', p.precio_venta))
        p.id_categoria = data.get('id_categoria', p.id_categoria)
        p.estado = data.get('estado', p.estado)
        db.session.commit()
        return jsonify({"message": "Actualizado"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# --- 6. ELIMINAR PRODUCTO ---
@product_bp.route('/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    try:
        p = ProductoTerminado.query.get(id)
        if not p: return jsonify({"error": "No encontrado"}), 404
        db.session.delete(p)
        db.session.commit()
        return jsonify({"message": "Producto eliminado"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# --- 7. HISTORIAL ---
@product_bp.route('/products/history', methods=['GET'])
def get_sales_history():
    try:
        pedidos = Pedido.query.all()
        return jsonify([{
            "id_pedido": ped.id_pedido, "fecha": ped.fecha.isoformat(),
            "estado": ped.estado, "total_venta": float(ped.total_venta),
            "observaciones": ped.observaciones
        } for ped in pedidos]), 200
    except Exception as e: return jsonify({"error": str(e)}), 500

# --- NUEVA: ESTADÍSTICAS PARA MÓDULO STOCK ---
@product_bp.route('/stock/stats', methods=['GET'])
def get_stock_stats():
    try:
        productos = ProductoTerminado.query.all()
        productos_bajo_stock = [p for p in productos if p.stock <= (p.stock_min or 0)]
        
        return jsonify({
            "resumen": {
                "total_productos": len(productos),
                "bajo_stock_count": len(productos_bajo_stock)
            },
            "bajo_stock_lista": [{
                "id": p.id_producto,
                "nombre": p.nombre_producto,
                "stock_actual": p.stock,
                "stock_minimo": p.stock_min
            } for p in productos_bajo_stock],
            "grafica_distribucion": {
                "labels": ["Stock Bajo", "Stock Normal"],
                "series": [len(productos_bajo_stock), len(productos) - len(productos_bajo_stock)]
            }
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- NUEVA: EMAIL PROMOCIONES ---
@product_bp.route('/products/email-promo', methods=['POST'])
def email_promo():
    from app import mail
    try:
        data = request.get_json()
        usuarios = Usuario.query.all()
        destinatarios = [u.email for u in usuarios if u.email]
        if destinatarios:
            msg = Message(data.get('asunto'), recipients=destinatarios)
            msg.body = data.get('mensaje')
            mail.send(msg)
            return jsonify({"message": "Promoción enviada"}), 200
        return jsonify({"message": "No hay clientes"}), 404
    except Exception as e: return jsonify({"error": str(e)}), 500