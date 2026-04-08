from flask import Blueprint, request, jsonify
from src.database import db
from src.models.promocion import Promocion

promo_bp = Blueprint('promo_bp', __name__)

@promo_bp.route('/promociones', methods=['GET'])
def get_promos():
    promos = Promocion.query.all()
    return jsonify([p.to_dict() for p in promos])

@promo_bp.route('/promociones', methods=['POST'])
def create_promo():
    data = request.json
    try:
        nueva_promo = Promocion(
            nombre=data['nombre'],
            descripcion=data.get('descripcion'),
            inicio=data['inicio'],
            fin=data['fin'],
            cantidad_usos=data.get('cantidadUsos', 0),
            estado=data.get('estado', 'Activa'),
            descuento=float(data['descuento']),
            tipo_descuento=data['tipoDescuento'],
            id_producto=data.get('idProducto') if data.get('idProducto') != "" else None
        )
        db.session.add(nueva_promo)
        db.session.commit()
        return jsonify(nueva_promo.to_dict()), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@promo_bp.route('/promociones/<int:id>', methods=['PUT'])
def update_promo(id):
    promo = Promocion.query.get_or_404(id)
    data = request.json
    try:
        promo.nombre = data['nombre']
        promo.descripcion = data.get('descripcion')
        promo.inicio = data['inicio']
        promo.fin = data['fin']
        promo.estado = data['estado']
        promo.descuento = float(data['descuento'])
        promo.tipo_descuento = data['tipoDescuento']
        promo.id_producto = data.get('idProducto') if data.get('idProducto') != "" else None
        
        db.session.commit()
        return jsonify(promo.to_dict())
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@promo_bp.route('/promociones/<int:id>', methods=['DELETE'])
def delete_promo(id):
    promo = Promocion.query.get_or_404(id)
    db.session.delete(promo)
    db.session.commit()
    return '', 204