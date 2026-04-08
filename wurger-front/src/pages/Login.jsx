import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Asegúrate de que Flask esté corriendo en el puerto 5000
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Guardamos la info del usuario en localStorage
                localStorage.setItem('usuario', JSON.stringify(data.user));

                // Redirección según el rol de la base de datos
                if (data.user.rol === 'Administrador') {
                    navigate('/admin');
                } else {
                    navigate('/client-dashboard');
                }
            } else {
                setError(data.error || 'Correo o contraseña incorrectos');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Error de conexión con el servidor de Flask');
        }
    };

    return (
        <div className="login-container" style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'url(/login_background.png)', // Verifica que la imagen esté en public/
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative'
        }}>
            {/* Capa oscura para legibilidad */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)'
            }}></div>

            <div className="card shadow-lg" style={{
                maxWidth: '420px',
                width: '100%',
                margin: '20px',
                borderRadius: '20px',
                zIndex: 1,
                backgroundColor: 'rgba(30, 30, 30, 0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white'
            }}>
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <img src="/logo.png" alt="Wurger Logo" style={{ height: '80px' }} />
                        <h3 className="mt-3 fw-bold" style={{ color: '#e67e22' }}>Bienvenido</h3>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2 text-center" role="alert">
                            <small>{error}</small>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label small">Correo Electrónico</label>
                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="usuario@correo.com"
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label small">Contraseña</label>
                            <div className="input-group">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                />
                                <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ color: 'white' }}
                                >
                                    {showPassword ? '👁️' : '🔒'}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-warning w-100 fw-bold py-2 mb-3"
                            style={{ backgroundColor: '#e67e22', border: 'none', color: 'white' }}
                        >
                            INGRESAR
                        </button>

                        <hr style={{ opacity: 0.2 }} />

                        <div className="text-center">
                            <p className="small mb-2">¿Eres nuevo cliente?</p>
                            {/* BOTÓN PARA MANDAR AL REGISTER */}
                            <Link 
                                to="/register" 
                                className="btn btn-outline-light w-100 py-2"
                                style={{ borderRadius: '10px', fontSize: '0.9rem', fontWeight: '500' }}
                            >
                                CREAR UNA CUENTA
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;