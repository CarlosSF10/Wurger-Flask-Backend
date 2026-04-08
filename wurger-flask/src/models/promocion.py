from src.database import db

class Promocion(db.Model):
    __tablename__ = 'promocion'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    descripcion = db.Column(db.String(255))
    inicio = db.Column(db.String(20), nullable=False) # Guardamos como string para simplificar con el input date de React
    fin = db.Column(db.String(20), nullable=False)
    cantidad_usos = db.Column(db.Integer, default=0)
    estado = db.Column(db.String(20), default='Activa')
    descuento = db.Column(db.Float, nullable=False)
    tipo_descuento = db.Column(db.String(20), nullable=False) # PORCENTAJE o FIJO
    id_producto = db.Column(db.Integer, db.ForeignKey('producto_terminado.id_producto'), nullable=True)

    # Relación para obtener el nombre del producto fácilmente
    producto = db.relationship('ProductoTerminado', backref='promociones')

    def to_dict(self):
        return {
            "id": self.id,
            "nombre": self.nombre,
            "descripcion": self.descripcion,
            "inicio": self.inicio,
            "fin": self.fin,
            "cantidadUsos": self.cantidad_usos,
            "estado": self.estado,
            "descuento": self.descuento,
            "tipoDescuento": self.tipo_descuento,
            "idProducto": self.id_producto,
            "producto": {
                "nombreProducto": self.producto.nombre_producto if self.producto else "Todos"
            }
        }