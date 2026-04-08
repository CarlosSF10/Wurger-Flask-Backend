from flask import Blueprint, request, jsonify
from src.database import db
from src.models.entities import Promocion
from datetime import datetime

promo_bp = Blueprint('promociones', __name__)

@promo_bp.route('/promociones', methods=['GET'])
def listar_promociones():
    try:
        promos = Promocion.query.all()
        return jsonify([{
            "id_promocion": p.id_promocion,
            "nombre": p.nombre,
            "inicio": p.inicio.isoformat() if p.inicio else None,
            "fin": p.fin.isoformat() if p.fin else None,
            "descuento": float(p.descuento) if p.descuento else 0,
            "tipo_descuento": p.tipo_descuento,
            "estado": p.estado,
            "id_producto": p.id_producto
        } for p in promos]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@promo_bp.route('/promociones', methods=['POST'])
def crear_promocion():
    try:
        data = request.json
        nueva_promo = Promocion(
            nombre=data['nombre'],
            inicio=datetime.strptime(data['inicio'], '%Y-%m-%d').date(),
            fin=datetime.strptime(data['fin'], '%Y-%m-%d').date() if data.get('fin') else None,
            descuento=data.get('descuento'),
            tipo_descuento=data.get('tipo_descuento'),
            id_producto=data.get('id_producto'),
            estado='Activa'
        )
        db.session.add(nueva_promo)
        db.session.commit()
        return jsonify({"message": "Promoción creada"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

@promo_bp.route('/promociones/<int:id>', methods=['PUT'])
def actualizar_promocion(id):
    try:
        data = request.json
        promo = Promocion.query.get_or_404(id)
        
        promo.nombre = data['nombre']
        promo.inicio = datetime.strptime(data['inicio'], '%Y-%m-%d').date()
        promo.fin = datetime.strptime(data['fin'], '%Y-%m-%d').date() if data.get('fin') else None
        promo.descuento = data.get('descuento')
        promo.tipo_descuento = data.get('tipo_descuento')
        promo.id_producto = data.get('id_producto')
        promo.estado = data.get('estado')

        db.session.commit()
        return jsonify({"message": "Actualizado"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400