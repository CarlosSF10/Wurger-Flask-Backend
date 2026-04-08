from flask import Blueprint, jsonify, request
from src.models.entities import Pedido, ProductoTerminado, DetallePedido
from src.database import db
from datetime import datetime

sales_bp = Blueprint('sales', __name__)

@sales_bp.route('/ventas', methods=['POST'])
def create_venta():
    try:
        data = request.get_json()
        productos_carrito = data.get('productos', [])

        if not productos_carrito:
            return jsonify({"error": "No hay productos en la orden"}), 400

        # Calculamos el total general para la tabla 'pedido'
        total_venta = sum(float(item['precio']) * int(item['cantidad']) for item in productos_carrito)

        # 1. Crear el registro del Pedido
        nuevo_pedido = Pedido(
            id_usuario_info=data.get('id_usuario_info', 1),
            fecha=datetime.now(),
            total_venta=total_venta,
            estado='Entregado',
            observaciones="Venta realizada desde el módulo POS"
        )
        
        db.session.add(nuevo_pedido)
        db.session.flush() # Importante: obtiene el id_pedido para los detalles

        # 2. Registrar los detalles y actualizar stock
        for item in productos_carrito:
            # SOLUCIÓN AL ERROR 1048: Calculamos el subtotal manualmente
            precio_unitario = float(item['precio'])
            cantidad = int(item['cantidad'])
            subtotal_item = precio_unitario * cantidad

            detalle = DetallePedido(
                id_pedido=nuevo_pedido.id_pedido,
                id_producto=item['id_producto'],
                cantidad=cantidad,
                precio_unitario=precio_unitario,
                subtotal=subtotal_item # <--- ESTO EVITA QUE SEA NULL
            )
            db.session.add(detalle)
            
            # Descontar stock de la tabla de productos
            prod = ProductoTerminado.query.get(item['id_producto'])
            if prod:
                prod.stock -= cantidad

        db.session.commit()
        return jsonify({
            "status": "success",
            "message": "Venta registrada correctamente", 
            "id": nuevo_pedido.id_pedido
        }), 201

    except Exception as e:
        db.session.rollback()
        print(f"❌ ERROR EN VENTAS: {str(e)}")
        return jsonify({"error": str(e)}), 500