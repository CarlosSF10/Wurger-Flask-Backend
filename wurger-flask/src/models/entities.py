from sqlalchemy import String, Integer, ForeignKey, Numeric, Enum, Date
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.database import db
from datetime import date

# 1. MODELO DE USUARIO
class Usuario(db.Model):
    __tablename__ = "usuario"
    id_usuario: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    password: Mapped[str] = mapped_column(String(150), nullable=False)
    rol: Mapped[str] = mapped_column(String(50), default="Usuario")
    estado: Mapped[str] = mapped_column(String(20), default="Activo")
    
    info = relationship("UsuarioInfo", back_populates="usuario", uselist=False, cascade="all, delete-orphan")

# 2. MODELO DE INFORMACIÓN DE USUARIO
class UsuarioInfo(db.Model):
    __tablename__ = "usuario_info"
    id_usuario_info: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    telefono: Mapped[str] = mapped_column(String(20), nullable=True)
    direccion: Mapped[str] = mapped_column(String(255), nullable=True)
    
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuario.id_usuario"), unique=True, nullable=False)
    usuario = relationship("Usuario", back_populates="info")

# 3. MODELO DE CATEGORÍAS
class CategoriaProducto(db.Model):
    __tablename__ = 'categoria_producto'
    id_categoria = db.Column(db.Integer, primary_key=True)
    nombre_categoria = db.Column(db.String(100), nullable=False)
    cantidad_categoria = db.Column(db.Integer, default=0)
    productos = relationship("ProductoTerminado", backref="categoria_rel")

# 4. MODELO DE PRODUCTOS
class ProductoTerminado(db.Model):
    __tablename__ = 'producto'
    id_producto = db.Column(db.Integer, primary_key=True)
    nombre_producto = db.Column(db.String(100), nullable=False)
    stock = db.Column(db.Integer, default=0)
    stock_min = db.Column(db.Integer, default=5)
    stock_max = db.Column(db.Integer, nullable=True)
    precio_compra = db.Column(db.Numeric(10, 2))
    precio_venta = db.Column(db.Numeric(10, 2))
    tipo_producto = db.Column(db.String(50))
    estado = db.Column(db.String(20), default='Activo')
    fecha_ingreso = db.Column(db.Date)
    id_categoria = db.Column(db.Integer, db.ForeignKey('categoria_producto.id_categoria'))
    categoria_uso = db.Column(db.String(20), default='Venta') 
    unidad_medida = db.Column(db.String(20), default='unidades')
    imagen = db.Column(db.String(255))
    
    # Relación con promociones
    promociones = relationship("Promocion", back_populates="producto")

# 5. MODELO DE RECETAS
class Receta(db.Model):
    __tablename__ = 'receta'
    id_receta = db.Column(db.Integer, primary_key=True)
    id_producto_final = db.Column(db.Integer, db.ForeignKey('producto.id_producto'))
    id_insumo = db.Column(db.Integer, db.ForeignKey('producto.id_producto'))
    cantidad_necesaria = db.Column(db.Numeric(10, 2))

# 6. MODELO DE PEDIDOS
class Pedido(db.Model):
    __tablename__ = "pedido"
    id_pedido = db.Column(db.Integer, primary_key=True, autoincrement=True)
    fecha = db.Column(db.Date, nullable=False, default=date.today)
    observaciones = db.Column(db.String(255))
    estado = db.Column(db.Enum('Pendiente', 'Entregado', 'Cancelado'), default='Pendiente')
    id_usuario_info = db.Column(db.Integer, db.ForeignKey('usuario_info.id_usuario_info'), nullable=False)
    total_venta = db.Column(db.Numeric(10, 2), default=0.0)
    detalles = relationship("DetallePedido", backref="pedido", cascade="all, delete-orphan")

# 7. MODELO DE DETALLE DE PEDIDO
class DetallePedido(db.Model):
    __tablename__ = "detalle_pedido"
    id_detalle = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_pedido = db.Column(db.Integer, db.ForeignKey('pedido.id_pedido'), nullable=False)
    id_producto = db.Column(db.Integer, db.ForeignKey('producto.id_producto'), nullable=False)
    cantidad = db.Column(db.Integer, nullable=False)
    precio_unitario = db.Column(db.Numeric(10, 2), nullable=False)
    subtotal = db.Column(db.Numeric(10, 2), nullable=False)

# 8. MODELO DE GASTOS
class Gasto(db.Model):
    __tablename__ = "gasto"
    id_gasto = db.Column(db.Integer, primary_key=True, autoincrement=True)
    descripcion = db.Column(db.String(255), nullable=False)
    monto = db.Column(db.Numeric(10, 2), nullable=False)
    categoria = db.Column(db.String(50))
    fecha = db.Column(db.Date, nullable=False, default=date.today)

# 9. MODELO DE CIERRE DE CAJA
class CierreCaja(db.Model):
    __tablename__ = "cierre_caja"
    id_cierre = db.Column(db.Integer, primary_key=True, autoincrement=True)
    fecha = db.Column(db.Date, nullable=False, default=date.today)
    total_ventas = db.Column(db.Numeric(10, 2), nullable=False)
    total_gastos = db.Column(db.Numeric(10, 2), nullable=False)
    saldo_esperado = db.Column(db.Numeric(10, 2), nullable=False)
    saldo_real = db.Column(db.Numeric(10, 2), nullable=False)
    diferencia = db.Column(db.Numeric(10, 2), nullable=False)
    observaciones = db.Column(db.String(255))


# 10. MODELO DE PROMOCIONES

class Promocion(db.Model):
    __tablename__ = 'promocion'
    id_promocion = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(100), nullable=False)
    inicio = db.Column(db.Date, nullable=False)
    fin = db.Column(db.Date)
    cantidad_usos = db.Column(db.Integer, default=0)
    estado = db.Column(db.Enum('Activa', 'Inactiva'), default='Activa')
    descripcion = db.Column(db.String(255))
    
    # Estos son los campos que faltaban o daban error:
    descuento = db.Column(db.Numeric(10, 2), default=0.0)
    tipo_descuento = db.Column(db.String(20), default='FIJO') # FIJO o PORCENTAJE
    
    id_producto = db.Column(db.Integer, db.ForeignKey('producto.id_producto'))
    producto = relationship("ProductoTerminado", back_populates="promociones")