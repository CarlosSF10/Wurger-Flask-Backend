from flask import Blueprint, jsonify, request
from src.models.entities import Pedido, Gasto, CierreCaja
from src.database import db
from datetime import date
from sqlalchemy import func

finance_bp = Blueprint('finance', __name__)

@finance_bp.route('/gastos', methods=['GET'])
def get_gastos():
    gastos = Gasto.query.order_by(Gasto.fecha.desc()).all()
    return jsonify([{
        "id_gasto": g.id_gasto,
        "descripcion": g.descripcion,
        "monto": float(g.monto),
        "categoria": g.categoria,
        "fecha": g.fecha.strftime('%Y-%m-%d')
    } for g in gastos]), 200

@finance_bp.route('/gastos', methods=['POST'])
def create_gasto():
    data = request.get_json()
    nuevo_gasto = Gasto(
        descripcion=data['descripcion'],
        monto=data['monto'],
        categoria=data.get('categoria', 'Otros'),
        fecha=date.today()
    )
    db.session.add(nuevo_gasto)
    db.session.commit()
    return jsonify({"message": "Gasto registrado"}), 201

@finance_bp.route('/cierre/resumen-hoy', methods=['GET'])
def get_resumen_hoy():
    hoy = date.today()
    # Coalesce (or 0) para evitar errores si la tabla está vacía
    ventas_hoy = db.session.query(func.sum(Pedido.total_venta)).filter(
        Pedido.fecha == hoy, Pedido.estado == 'Entregado'
    ).scalar() or 0
    
    gastos_hoy = db.session.query(func.sum(Gasto.monto)).filter(
        Gasto.fecha == hoy
    ).scalar() or 0
    
    saldo_esperado = float(ventas_hoy) - float(gastos_hoy)
    
    return jsonify({
        "fecha": hoy.strftime('%Y-%m-%d'),
        "total_ventas": float(ventas_hoy),
        "total_gastos": float(gastos_hoy),
        "saldo_esperado": saldo_esperado
    }), 200

@finance_bp.route('/cierre', methods=['POST'])
def save_cierre():
    data = request.get_json()
    # Forzamos conversión a float por seguridad
    esperado = float(data['saldo_esperado'])
    real = float(data['saldo_real'])
    
    nuevo_cierre = CierreCaja(
        total_ventas=data['total_ventas'],
        total_gastos=data['total_gastos'],
        saldo_esperado=esperado,
        saldo_real=real,
        diferencia=real - esperado,
        observaciones=data.get('observaciones', 'Cierre diario')
    )
    db.session.add(nuevo_cierre)
    db.session.commit()
    return jsonify({"message": "Cierre guardado"}), 201