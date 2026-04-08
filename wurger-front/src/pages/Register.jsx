import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        email: '', password: '', nombre: '', telefono: '', direccion: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // URL corregida a localhost:5000
            const response = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert("¡Registro exitoso! Ya puedes iniciar sesión 🍔");
                navigate('/'); 
            } else {
                const data = await response.json();
                setError(data.error || 'Error en el registro');
            }
        } catch (err) {
            setError('Error de conexión con el servidor (Flask)');
        }
    };

    return (
        <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: 'url(/login_background.png)', backgroundSize: 'cover', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)' }}></div>
            <div className="card shadow-lg" style={{ maxWidth: '500px', width: '100%', zIndex: 1, backgroundColor: 'rgba(30, 30, 30, 0.9)', borderRadius: '20px', color: 'white' }}>
                <div className="card-body p-5">
                    <h2 className="text-center mb-4">Registro Wurger</h2>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <input name="nombre" placeholder="Nombre Completo" className="form-control mb-3" onChange={handleChange} required />
                        <input name="email" type="email" placeholder="Email" className="form-control mb-3" onChange={handleChange} required />
                        <input name="password" type="password" placeholder="Contraseña" className="form-control mb-3" onChange={handleChange} required />
                        <input name="telefono" placeholder="Teléfono" className="form-control mb-3" onChange={handleChange} required />
                        <textarea name="direccion" placeholder="Dirección" className="form-control mb-4" onChange={handleChange} required />
                        <button type="submit" className="btn btn-primary w-100 fw-bold">REGISTRARSE</button>
                    </form>
                    <p className="mt-3 text-center">¿Ya tienes cuenta? <Link to="/">Inicia Sesión</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Register;