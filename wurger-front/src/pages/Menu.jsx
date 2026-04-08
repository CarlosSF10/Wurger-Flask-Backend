import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Menu() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate();
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    useEffect(() => {
        // Ajustamos a la URL de Flask (puerto 5000 y prefijo /api)
        fetch('http://localhost:5000/api/products')
            .then(res => {
                if (!res.ok) throw new Error("Error en la respuesta del servidor");
                return res.json();
            })
            .then(data => {
                setProductos(data);
                setCargando(false);
            })
            .catch(err => {
                console.error("Error cargando productos:", err);
                setCargando(false);
            });
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    if (cargando) return <div className="text-center mt-5"><h3>Cargando menú... 🍔</h3></div>;

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                {/* Usamos el email del usuario logueado */}
                <h2>🍔 Hola, {usuario?.email || 'Cliente'}</h2>
                <button onClick={handleLogout} className="btn btn-danger">Cerrar Sesión</button>
            </div>

            <div className="row">
                {productos.length === 0 ? (
                    <div className="col-12 text-center">
                        <p className="alert alert-info">No hay productos disponibles en este momento.</p>
                    </div>
                ) : (
                    productos.map(prod => (
                        <div key={prod.id} className="col-md-4 mb-4">
                            <div className="card h-100 shadow-sm border-0">
                                {/* Imagen dinámica: si no hay, usa la de default */}
                                <img 
                                    src={prod.imagen} 
                                    className="card-img-top" 
                                    alt={prod.nombre}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                    onError={(e) => e.target.src = 'https://via.placeholder.com/200?text=Hamburguesa'}
                                />
                                <div className="card-body">
                                    <h5 className="card-title fw-bold">{prod.nombre}</h5>
                                    <p className="text-muted small">{prod.categoria || 'Sin categoría'}</p>
                                    <p className="card-text text-truncate">{prod.descripcion}</p>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="text-primary mb-0">${prod.precio.toLocaleString()}</h4>
                                        <span className={`badge ${prod.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                                            Stock: {prod.stock}
                                        </span>
                                    </div>
                                </div>
                                <div className="card-footer bg-white border-0 pb-3">
                                    <button className="btn btn-warning w-100 fw-bold" disabled={prod.stock === 0}>
                                        {prod.stock > 0 ? 'Agregar al Carrito' : 'Agotado'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Menu;