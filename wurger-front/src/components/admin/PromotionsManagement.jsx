import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const PromotionsManagement = () => {
    const [promotions, setPromotions] = useState([]);
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingPromo, setEditingPromo] = useState(null);
    const [formData, setFormData] = useState({
        nombre: '', descripcion: '', inicio: '', fin: '',
        estado: 'Activa', descuento: '', tipoDescuento: 'PORCENTAJE', idProducto: ''
    });

    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchPromotions();
        fetchProducts();
    }, []);

    const fetchPromotions = async () => {
        try {
            const response = await fetch(`${API_URL}/promociones`);
            if (response.ok) {
                const data = await response.json();
                setPromotions(data);
            }
        } catch (error) { console.error('Error cargando promos:', error); }
    };

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${API_URL}/productos`);
            if (response.ok) {
                const data = await response.json();
                setProducts(data);
            }
        } catch (error) { console.error('Error productos:', error); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const id = editingPromo?.id_promocion;
        const url = editingPromo ? `${API_URL}/promociones/${id}` : `${API_URL}/promociones`;
        
        const payload = {
            nombre: formData.nombre,
            descripcion: formData.descripcion,
            inicio: formData.inicio,
            fin: formData.fin,
            descuento: formData.descuento,
            tipo_descuento: formData.tipoDescuento,
            id_producto: formData.idProducto,
            estado: formData.estado
        };

        try {
            const response = await fetch(url, {
                method: editingPromo ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                fetchPromotions();
                setShowModal(false);
                setEditingPromo(null);
            } else {
                const err = await response.json();
                alert("Error: " + err.error);
            }
        } catch (error) { alert('Error de conexión'); }
    };

    return (
        <div className="container-fluid p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-warning">Gestión de Promociones</h2>
                <button className="btn btn-warning rounded-pill px-4" onClick={() => { 
                    setEditingPromo(null); 
                    setFormData({nombre:'', descripcion:'', inicio:'', fin:'', estado:'Activa', descuento:'', tipoDescuento:'PORCENTAJE', idProducto:''}); 
                    setShowModal(true); 
                }}>
                    Nueva Promoción
                </button>
            </div>

            <div className="card bg-dark text-white border-secondary">
                <table className="table table-dark table-hover mb-0">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Descuento</th>
                            <th>Estado</th>
                            <th className="text-end">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {promotions.map(promo => (
                            <tr key={promo.id_promocion}>
                                <td>{promo.nombre}</td>
                                <td className="text-warning">
                                    {promo.tipo_descuento === 'PORCENTAJE' ? `${promo.descuento}%` : `$${promo.descuento}`}
                                </td>
                                <td><span className={`badge ${promo.estado === 'Activa' ? 'bg-success' : 'bg-danger'}`}>{promo.estado}</span></td>
                                <td className="text-end">
                                    <button className="btn btn-sm btn-outline-info" onClick={() => {
                                        setEditingPromo(promo);
                                        setFormData({
                                            nombre: promo.nombre,
                                            descripcion: promo.descripcion || '',
                                            inicio: promo.inicio,
                                            fin: promo.fin || '',
                                            descuento: promo.descuento,
                                            tipoDescuento: promo.tipo_descuento,
                                            idProducto: promo.id_producto,
                                            estado: promo.estado
                                        });
                                        setShowModal(true);
                                    }}>Editar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && createPortal(
                <div style={{position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.8)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center'}}>
                    <div className="bg-dark p-4 rounded-4 border border-warning w-100 mx-3" style={{maxWidth:'600px'}}>
                        <h4 className="text-warning mb-4">{editingPromo ? 'Editar' : 'Crear'} Promoción</h4>
                        <form onSubmit={handleSubmit} className="row g-3">
                            <div className="col-md-6">
                                <label className="text-white-50 small">Nombre</label>
                                <input type="text" className="form-control bg-secondary text-white border-0" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} required />
                            </div>
                            <div className="col-md-6">
                                <label className="text-white-50 small">Producto</label>
                                <select className="form-select bg-secondary text-white border-0" value={formData.idProducto} onChange={e => setFormData({...formData, idProducto: e.target.value})} required>
                                    <option value="">Seleccione...</option>
                                    {products.map(p => <option key={p.id_producto} value={p.id_producto}>{p.nombre_producto}</option>)}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small">Valor</label>
                                <input type="number" className="form-control bg-secondary text-white border-0" value={formData.descuento} onChange={e => setFormData({...formData, descuento: e.target.value})} required />
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small">Tipo</label>
                                <select className="form-select bg-secondary text-white border-0" value={formData.tipoDescuento} onChange={e => setFormData({...formData, tipoDescuento: e.target.value})}>
                                    <option value="PORCENTAJE">Porcentaje (%)</option>
                                    <option value="FIJO">Fijo ($)</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small">Estado</label>
                                <select className="form-select bg-secondary text-white border-0" value={formData.estado} onChange={e => setFormData({...formData, estado: e.target.value})}>
                                    <option value="Activa">Activa</option>
                                    <option value="Inactiva">Inactiva</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="text-white-50 small">Inicio</label>
                                <input type="date" className="form-control bg-secondary text-white border-0" value={formData.inicio} onChange={e => setFormData({...formData, inicio: e.target.value})} required />
                            </div>
                            <div className="col-md-6">
                                <label className="text-white-50 small">Fin</label>
                                <input type="date" className="form-control bg-secondary text-white border-0" value={formData.fin} onChange={e => setFormData({...formData, fin: e.target.value})} />
                            </div>
                            <div className="col-12 mt-4 d-flex gap-2">
                                <button type="button" className="btn btn-outline-light w-100" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-warning w-100">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.getElementById('modal-portal') || document.body
            )}
        </div>
    );
};

export default PromotionsManagement;