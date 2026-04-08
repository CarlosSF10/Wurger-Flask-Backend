import { useState, useEffect } from 'react';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [filters, setFilters] = useState({
        estado: '',
        fechaInicio: '',
        fechaFin: '',
        cliente: '',
        searchTerm: ''
    });
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [error, setError] = useState(null);

    // ✅ CORRECCIÓN: La ruta correcta es /api/pedidos
    const API_URL = 'http://localhost:5000/api/pedidos';

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, orders]);

    const fetchOrders = async () => {
        setError(null);
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error(`Error: ${response.status}`);
            const data = await response.json();
            
            // ✅ CORRECCIÓN: Flask envía "id", no "id_pedido"
            const sortedData = Array.isArray(data) ? data.sort((a, b) => b.id - a.id) : [];
            setOrders(sortedData);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setError("No se pudo conectar con el servidor Flask.");
            setOrders([]);
        }
    };

    const applyFilters = () => {
        if (!Array.isArray(orders)) {
            setFilteredOrders([]);
            return;
        }

        let filtered = [...orders];

        if (filters.estado) {
            filtered = filtered.filter(order => order.estado === filters.estado);
        }

        if (filters.fechaInicio) {
            filtered = filtered.filter(order => new Date(order.fecha) >= new Date(filters.fechaInicio));
        }

        if (filters.fechaFin) {
            filtered = filtered.filter(order => new Date(order.fecha) <= new Date(filters.fechaFin));
        }

        if (filters.searchTerm) {
            const term = filters.searchTerm.toLowerCase();
            filtered = filtered.filter(order =>
                // ✅ CORRECCIÓN: Usar order.id
                order.id.toString().includes(term) ||
                (order.observaciones || '').toLowerCase().includes(term)
            );
        }

        setFilteredOrders(filtered);
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            // Nota: Esta ruta debe existir en tu app.py si quieres cambiar estados
            const response = await fetch(`${API_URL}/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: newStatus })
            });

            if (response.ok) {
                fetchOrders();
                alert('Estado actualizado correctamente');
            } else {
                alert('Error al actualizar el estado');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Pendiente': return 'bg-warning text-dark';
            case 'Entregado': return 'bg-success';
            case 'Cancelado': return 'bg-danger';
            default: return 'bg-secondary';
        }
    };

    const formatCOP = (value) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(value || 0);
    };

    return (
        <div className="container-fluid p-4 animate-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestión de Pedidos 📦</h2>
                <button className="btn btn-primary rounded-pill shadow-sm" onClick={fetchOrders}>
                    <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
                </button>
            </div>

            {error && (
                <div className="alert alert-danger rounded-4 border-0 shadow-sm">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                </div>
            )}

            {/* Filtros */}
            <div className="card border-0 shadow-sm rounded-4 mb-4 p-3 bg-light">
                <div className="row g-3">
                    <div className="col-md-4">
                        <input
                            type="text"
                            className="form-control rounded-pill border-0 shadow-sm"
                            placeholder="Buscar por ID o notas..."
                            value={filters.searchTerm}
                            onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                        />
                    </div>
                    <div className="col-md-3">
                        <select
                            className="form-select rounded-pill border-0 shadow-sm"
                            value={filters.estado}
                            onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
                        >
                            <option value="">Todos los estados</option>
                            <option value="Pendiente">Pendiente</option>
                            <option value="Entregado">Entregado</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                    </div>
                    <div className="col-md-5 d-flex gap-2">
                        <input type="date" className="form-control rounded-pill border-0 shadow-sm" onChange={(e) => setFilters({ ...filters, fechaInicio: e.target.value })} />
                        <input type="date" className="form-control rounded-pill border-0 shadow-sm" onChange={(e) => setFilters({ ...filters, fechaFin: e.target.value })} />
                    </div>
                </div>
            </div>

            {/* Tabla de Pedidos */}
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-dark text-uppercase small">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3 text-center">Estado</th>
                                <th className="px-4 py-3 text-end">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => (
                                // ✅ CORRECCIÓN: Usar order.id
                                <tr key={order.id}>
                                    <td className="px-4 py-3 fw-bold">#{order.id}</td>
                                    <td className="px-4 py-3 text-muted">{new Date(order.fecha).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 fw-bold text-primary">{formatCOP(order.total)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`badge rounded-pill ${getStatusBadgeClass(order.estado)}`}>
                                            {order.estado}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-end">
                                        <div className="d-flex justify-content-end gap-2">
                                            <select 
                                                className="form-select form-select-sm rounded-pill w-auto border-0 shadow-sm"
                                                value={order.estado}
                                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                            >
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="Entregado">Entregado</option>
                                                <option value="Cancelado">Cancelado</option>
                                            </select>
                                            <button className="btn btn-sm btn-info text-white rounded-circle shadow-sm" onClick={() => setSelectedOrder(order)}>
                                                <i className="bi bi-eye"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Detalles */}
            {selectedOrder && (
                <div className="modal show d-block" tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg">
                            <div className="modal-header bg-primary text-white rounded-top-4">
                                <h5 className="modal-title fw-bold">Detalle Pedido #{selectedOrder.id}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedOrder(null)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <p className="mb-1 text-muted">Notas del cliente:</p>
                                <div className="bg-light p-3 rounded-3 mb-4 italic">
                                    "{selectedOrder.observaciones || 'Sin observaciones'}"
                                </div>
                                
                                <div className="d-flex justify-content-between border-bottom pb-2 mb-3">
                                    <span className="fw-bold">Total Venta:</span>
                                    <span className="h4 fw-bold text-success">{formatCOP(selectedOrder.total)}</span>
                                </div>

                                <div className="text-center">
                                    <p className="small text-muted mb-0">Fecha registro: {new Date(selectedOrder.fecha).toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button className="btn btn-secondary rounded-pill px-4" onClick={() => setSelectedOrder(null)}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.4)' }}></div>
                </div>
            )}
        </div>
    );
};

export default OrderManagement;