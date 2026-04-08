from flask import Blueprint, request, jsonify
from src.database import db
from src.models.entities import Usuario, UsuarioInfo

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    try:
        nuevo_usuario = Usuario(
            email=data['email'],
            password=data['password'], 
            rol='Usuario',     
            estado='Activo'    
        )
        
        db.session.add(nuevo_usuario)
        db.session.flush() 
        
        nueva_info = UsuarioInfo(
            nombre=data.get('nombre', 'Sin nombre'),
            telefono=data.get('telefono'),
            direccion=data.get('direccion'),
            id_usuario=nuevo_usuario.id 
        )
        
        db.session.add(nueva_info)
        db.session.commit()
        
        return jsonify({"message": "¡Usuario registrado exitosamente! 🍔"}), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Error en registro: {str(e)}")
        return jsonify({"error": f"Error en el registro: {str(e)}"}), 400

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    # Buscamos al usuario por email
    usuario = Usuario.query.filter_by(email=email).first()
    
    if usuario and usuario.password == password:
        # Buscamos su información personal para personalizar la experiencia
        info = UsuarioInfo.query.filter_by(id_usuario=usuario.id).first()
        nombre_mostrado = info.nombre if info else "Usuario"

        return jsonify({
            "message": "Login exitoso",
            "user": {
                "id": usuario.id,
                "email": usuario.email,
                "nombre": nombre_mostrado,
                "rol": usuario.rol
            }
        }), 200
        
    return jsonify({"error": "Correo o contraseña incorrectos"}), 401