import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const POS = () => {
    const [productos, setProductos] = useState([]);
    const [carrito, setCarrito] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const cargarProductos = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/products');
                setProductos(res.data);
                setLoading(false);
            } catch (error) {
                console.error("Error cargando productos:", error);
                setLoading(false);
            }
        };
        cargarProductos();
    }, []);

    const agregarAlCarrito = (prod) => {
        const existe = carrito.find(item => item.id_producto === prod.id_producto);
        if (existe) {
            setCarrito(carrito.map(item => 
                item.id_producto === prod.id_producto ? { ...item, cantidad: item.cantidad + 1 } : item
            ));
        } else {
            setCarrito([...carrito, { ...prod, cantidad: 1 }]);
        }
    };

    const eliminarDelCarrito = (id) => {
        const itemExistente = carrito.find(item => item.id_producto === id);
        if (itemExistente.cantidad === 1) {
            setCarrito(carrito.filter(item => item.id_producto !== id));
        } else {
            setCarrito(carrito.map(item =>
                item.id_producto === id ? { ...item, cantidad: item.cantidad - 1 } : item
            ));
        }
    };

    const finalizarVenta = async () => {
        if (carrito.length === 0) return;

        const payload = {
            id_usuario_info: 1, 
            productos: carrito.map(item => ({
                id_producto: item.id_producto,
                cantidad: item.cantidad,
                precio: parseFloat(item.precio)
            }))
        };

        try {
            const response = await axios.post('http://localhost:5000/api/ventas', payload);
            if (response.status === 201 || response.status === 200) {
                await Swal.fire({
                    title: '¡Venta Exitosa!',
                    text: `Orden registrada correctamente`,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
                setCarrito([]);
                setBusqueda("");
            }
        } catch (error) {
            console.error("Error en la petición:", error.response?.data);
            Swal.fire({
                title: 'Error en la Venta',
                text: error.response?.data?.error || 'Error interno del servidor',
                icon: 'error'
            });
        }
    };

    const productosFiltrados = productos.filter(p => 
        p.nombre_producto?.toLowerCase().includes(busqueda.toLowerCase())
    );

    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    return (
        <div className="container-fluid mt-3 animate-fade-in">
            <div className="row g-4">
                <div className="col-md-8">
                    <div className="card shadow-sm border-0 rounded-4 p-3 bg-white">
                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-search me-2 text-muted"></i>
                            <input 
                                type="text" 
                                className="form-control border-0 bg-light shadow-none" 
                                placeholder="Buscar en el menú..." 
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>
                        {loading ? (
                            <div className="text-center p-5">Cargando productos...</div>
                        ) : (
                            <div className="row g-3" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                                {productosFiltrados.map(p => (
                                    <div key={p.id_producto} className="col-6 col-lg-3">
                                        <div className="card h-100 border-0 shadow-sm text-center p-2 transition-card"
                                            onClick={() => agregarAlCarrito(p)}
                                            style={{ cursor: 'pointer' }}>
                                            <div className="p-2">
                                                <img src={p.imagen || 'https://via.placeholder.com/150'} className="img-fluid rounded-3" style={{ height: '90px', width: '100%', objectFit: 'cover' }} alt={p.nombre_producto} />
                                            </div>
                                            <div className="card-body p-2">
                                                <h6 className="mb-1 fw-bold text-truncate" style={{ fontSize: '0.9rem' }}>{p.nombre_producto}</h6>
                                                <span className="badge bg-primary-subtle text-primary fs-6">${parseFloat(p.precio).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card shadow-lg border-0 rounded-4 h-100 bg-white p-3">
                        <div className="card-header bg-transparent border-bottom mb-3 pb-2 px-0 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold">Cuenta Actual</h5>
                            <button className="btn btn-sm btn-outline-danger border-0" onClick={() => setCarrito([])}><i className="bi bi-trash"></i></button>
                        </div>
                        <div className="flex-grow-1 overflow-auto" style={{ minHeight: '350px' }}>
                            {carrito.length === 0 ? (
                                <div className="text-center text-muted mt-5"><i className="bi bi-cart3 fs-1 d-block mb-2"></i>Esperando orden...</div>
                            ) : (
                                carrito.map(item => (
                                    <div key={item.id_producto} className="d-flex justify-content-between mb-3 border-bottom pb-2">
                                        <div style={{ width: '60%' }}>
                                            <div className="fw-bold text-truncate">{item.nombre_producto}</div>
                                            <small className="text-muted">${parseFloat(item.precio).toLocaleString()} x {item.cantidad}</small>
                                        </div>
                                        <div className="text-end">
                                            <div className="fw-bold mb-1">${(item.precio * item.cantidad).toLocaleString()}</div>
                                            <div className="btn-group btn-group-sm">
                                                <button className="btn btn-light border py-0 px-2" onClick={() => eliminarDelCarrito(item.id_producto)}>-</button>
                                                <button className="btn btn-light border py-0 px-2" onClick={() => agregarAlCarrito(item)}>+</button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="border-top pt-3 mt-auto">
                            <div className="d-flex justify-content-between mb-3">
                                <span className="fs-5 text-muted">TOTAL</span>
                                <span className="fs-3 fw-bold text-success">${total.toLocaleString()}</span>
                            </div>
                            <button className="btn btn-primary btn-lg w-100 py-3 rounded-3 shadow-sm fw-bold" disabled={carrito.length === 0} onClick={finalizarVenta}>
                                <i className="bi bi-cash-coin me-2"></i>PAGAR Y FINALIZAR
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default POS;