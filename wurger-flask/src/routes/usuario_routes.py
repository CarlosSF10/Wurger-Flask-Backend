from flask import Blueprint, request, jsonify
from src.database import db
from src.models.entities import Usuario, UsuarioInfo

usuario_bp = Blueprint('usuarios', __name__)

# --- RUTA DE LOGIN ---
@usuario_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        # Buscamos al usuario por email
        usuario = Usuario.query.filter_by(email=email).first()

        if usuario and usuario.password == password:  # Nota: En prod usar hashing
            return jsonify({
                "message": "Login exitoso",
                "user": {
                    "id": usuario.id_usuario,
                    "email": usuario.email,
                    "rol": usuario.rol,
                    "nombre": usuario.info.nombre if usuario.info else "Usuario"
                }
            }), 200
        else:
            return jsonify({"error": "Correo o contraseña incorrectos"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- RUTA DE REGISTRO (Desde el Formulario externo) ---
@usuario_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        if Usuario.query.filter_by(email=data.get('email')).first():
            return jsonify({"error": "El email ya está registrado"}), 400

        nuevo_usuario = Usuario(
            email=data.get('email'),
            password=data.get('password'),
            rol='Usuario', # Rol por defecto para clientes
            estado='Activo'
        )
        db.session.add(nuevo_usuario)
        db.session.flush()

        nueva_info = UsuarioInfo(
            nombre=data.get('nombre'),
            telefono=data.get('telefono'),
            direccion=data.get('direccion'),
            id_usuario=nuevo_usuario.id_usuario
        )
        db.session.add(nueva_info)
        db.session.commit()

        return jsonify({"message": "Registro exitoso"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# --- RUTAS PARA EL PANEL DE ADMIN (/api/users) ---
@usuario_bp.route('/users', methods=['GET'])
def listar_usuarios():
    try:
        usuarios = Usuario.query.all()
        resultado = []
        for u in usuarios:
            resultado.append({
                "id_usuario": u.id_usuario,
                "email": u.email,
                "rol": u.rol,
                "estado": u.estado,
                "nombre": u.info.nombre if u.info else "Sin nombre"
            })
        return jsonify(resultado), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@usuario_bp.route('/users', methods=['POST'])
def crear_usuario():
    # ... (tu código actual de crear_usuario está bien para el panel admin)
    try:
        data = request.get_json()
        nuevo_usuario = Usuario(
            email=data.get('email'),
            password=data.get('password'), 
            rol=data.get('rol', 'Usuario'),
            estado=data.get('estado', 'Activo')
        )
        db.session.add(nuevo_usuario)
        db.session.flush() 
        nueva_info = UsuarioInfo(
            nombre=data.get('nombre', 'Nuevo Usuario'),
            telefono=data.get('telefono'),
            direccion=data.get('direccion'),
            id_usuario=nuevo_usuario.id_usuario
        )
        db.session.add(nueva_info)
        db.session.commit()
        return jsonify({"message": "Usuario creado"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400