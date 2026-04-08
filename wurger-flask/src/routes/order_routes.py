from flask import Blueprint, jsonify, request
from src.models.entities import Pedido, DetallePedido, ProductoTerminado, Receta
from src.database import db
from datetime import datetime

order_bp = Blueprint('orders', __name__)

# --- 1. LISTAR TODOS LOS PEDIDOS ---
@order_bp.route('/orders', methods=['GET'])
def get_all_orders():
    orders = Pedido.query.order_by(Pedido.fecha.desc()).all()
    return jsonify([{
        "id_pedido": o.id_pedido,
        "fecha": o.fecha.strftime('%Y-%m-%d %H:%M:%S'),
        "observaciones": o.observaciones,
        "estado": o.estado,
        "total": float(o.total_venta),
        "id_usuario": o.id_usuario_info
    } for o in orders]), 200

# --- 2. CREAR PEDIDO (Lógica Maestra con Descuento de Stock) ---
@order_bp.route('/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    try:
        # 1. Crear la cabecera del pedido
        nuevo_pedido = Pedido(
            id_usuario_info=data.get('id_usuario_info', 1), # Default al primer usuario
            observaciones=data.get('observaciones', ''),
            estado='Pendiente',
            total_venta=0 # Se calculará sumando los detalles
        )
        db.session.add(nuevo_pedido)
        db.session.flush() # Para obtener el id_pedido antes del commit

        total_acumulado = 0
        productos_carrito = data.get('productos', []) # Lista de {id_producto, cantidad}

        for item in productos_carrito:
            prod = ProductoTerminado.query.get(item['id_producto'])
            if not prod: continue

            cantidad = int(item['cantidad'])
            subtotal = float(prod.precio_venta) * cantidad
            total_acumulado += subtotal

            # 2. Guardar el detalle
            detalle = DetallePedido(
                id_pedido=nuevo_pedido.id_pedido,
                id_producto=prod.id_producto,
                cantidad=cantidad,
                precio_unitario=prod.precio_venta,
                subtotal=subtotal
            )
            db.session.add(detalle)

            # 3. LÓGICA DE PLUS: Descontar Insumos si tiene receta
            recetas = Receta.query.filter_by(id_producto_final=prod.id_producto).all()
            if recetas:
                for r in recetas:
                    insumo = ProductoTerminado.query.get(r.id_insumo)
                    if insumo:
                        insumo.stock -= (float(r.cantidad_necesaria) * cantidad)
            else:
                # Si no tiene receta, descontamos el producto mismo (ej: una gaseosa)
                prod.stock -= cantidad

        nuevo_pedido.total_venta = total_acumulado
        db.session.commit()
        
        return jsonify({"message": "Pedido creado con éxito", "id": nuevo_pedido.id_pedido}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# --- 3. ACTUALIZAR ESTADO (Entregado/Cancelado) ---
@order_bp.route('/orders/<int:id>/status', methods=['PATCH'])
def update_order_status(id):
    data = request.get_json()
    pedido = Pedido.query.get(id)
    if not pedido: return jsonify({"error": "No existe"}), 404
    
    pedido.estado = data.get('estado')
    db.session.commit()
    return jsonify({"message": f"Pedido {id} actualizado a {pedido.estado}"}), 200

# --- 4. ELIMINAR PEDIDO ---
@order_bp.route('/orders/<int:id>', methods=['DELETE'])
def delete_order(id):
    pedido = Pedido.query.get(id)
    if not pedido: return jsonify({"error": "No existe"}), 404
    db.session.delete(pedido)
    db.session.commit()
    return jsonify({"message": "Pedido eliminado"}), 200