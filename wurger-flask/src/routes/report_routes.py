from flask import Blueprint, jsonify
from src.models.entities import Pedido, ProductoTerminado, Receta
from src.database import db
from sqlalchemy import func

report_bp = Blueprint('reports', __name__)

@report_bp.route('/reports/dashboard', methods=['GET'])
def get_dashboard_stats():
    try:
        # 1. Ventas Totales (Suma de la columna total_venta en la tabla pedido)
        total_ventas = db.session.query(func.sum(Pedido.total_venta)).filter(Pedido.estado != 'Cancelado').scalar() or 0

        # 2. Número de Pedidos
        nro_pedidos = db.session.query(func.count(Pedido.id_pedido)).filter(Pedido.estado != 'Cancelado').scalar() or 0

        # 3. Productos Activos (Conteo de productos en estado Activo)
        productos_activos = db.session.query(func.count(ProductoTerminado.id_producto)).filter(ProductoTerminado.estado == 'Activo').scalar() or 0

        # 4. Ticket Promedio
        ticket_promedio = float(total_ventas) / nro_pedidos if nro_pedidos > 0 else 0

        return jsonify({
            "ventas_totales": float(total_ventas),
            "nro_pedidos": int(nro_pedidos),
            "productos_activos": int(productos_activos),
            "ticket_promedio": round(ticket_promedio, 2)
        }), 200
    except Exception as e:
        return jsonify({"error": f"Error en reportes: {str(e)}"}), 500