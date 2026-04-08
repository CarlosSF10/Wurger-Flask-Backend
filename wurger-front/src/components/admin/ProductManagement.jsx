import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    const API_BASE = 'http://localhost:5000/api';

    const [formData, setFormData] = useState({
        nombre_producto: '',
        stock: 0,
        stock_min: 5,
        precio_venta: 0,
        estado: 'Activo',
        id_categoria: '',
        imagen: '',
        tipo_producto: 'Insumo',
        categoria_uso: 'Venta',
        unidad_medida: 'unidades'
    });

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        setLoading(true);
        try {
            const [resP, resC] = await Promise.all([
                fetch(`${API_BASE}/products`),
                fetch(`${API_BASE}/categories`)
            ]);

            if (resP.ok) {
                const dataP = await resP.json();
                setProducts(Array.isArray(dataP) ? dataP : []);
            }
            if (resC.ok) {
                const dataC = await resC.json();
                setCategories(Array.isArray(dataC) ? dataC : []);
            }
        } catch (error) {
            console.error("Error conectando con el servidor:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // 1. VALIDACIÓN: Evita enviar si no hay categoría seleccionada
        if (!formData.id_categoria) {
            Swal.fire('Atención', 'Por favor selecciona una categoría', 'warning');
            return;
        }

        const id = editingProduct?.id_producto;
        const url = id ? `${API_BASE}/products/${id}` : `${API_BASE}/products`;
        const method = id ? 'PUT' : 'POST';

        const payload = {
            ...formData,
            precio_venta: parseFloat(formData.precio_venta) || 0,
            stock: parseInt(formData.stock) || 0,
            stock_min: parseInt(formData.stock_min) || 5,
            // 2. CORRECCIÓN: Forzamos que el ID de categoría sea un número para la BD
            id_categoria: parseInt(formData.id_categoria)
        };

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                Swal.fire('¡Éxito!', id ? 'Producto actualizado' : 'Producto creado', 'success');
                resetForm();
                loadInitialData();
            } else {
                const err = await response.json();
                Swal.fire('Error', err.error || 'No se pudo guardar', 'error');
            }
        } catch (error) {
            Swal.fire('Error', 'Falla de conexión con Flask', 'error');
        }
    };

    const handleDelete = async (id) => {
        // 3. SEGURIDAD: Validar que el ID exista antes de intentar borrar
        if (!id) return;

        const result = await Swal.fire({
            title: '¿Eliminar producto?',
            text: "Esta acción no se puede deshacer",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sí, borrar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const response = await fetch(`${API_BASE}/products/${id}`, { 
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' }
                });

                if (response.ok) {
                    Swal.fire('Borrado', 'El producto ha sido eliminado', 'success');
                    loadInitialData();
                } else {
                    const err = await response.json();
                    Swal.fire('Error', err.error || 'No se pudo eliminar', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Error de red al intentar borrar', 'error');
            }
        }
    };

    const handleEdit = (p) => {
        setEditingProduct(p);
        setFormData({
            nombre_producto: p.nombre_producto || '',
            stock: p.stock || 0,
            stock_min: p.stock_min || 5,
            precio_venta: p.precio_venta || 0,
            estado: p.estado || 'Activo',
            id_categoria: p.id_categoria || '', // Se cargará el ID correcto en el select
            imagen: p.imagen || '',
            tipo_producto: p.tipo_producto || 'Insumo',
            categoria_uso: p.categoria_uso || 'Venta',
            unidad_medida: p.unidad_medida || 'unidades'
        });
        setShowForm(true);
        window.scrollTo(0, 0); // Sube la pantalla al formulario
    };

    const resetForm = () => {
        setEditingProduct(null);
        setShowForm(false);
        setFormData({
            nombre_producto: '', stock: 0, stock_min: 5, precio_venta: 0,
            estado: 'Activo', id_categoria: '', imagen: '',
            tipo_producto: 'Insumo', categoria_uso: 'Venta', unidad_medida: 'unidades'
        });
    };

    return (
        <div className="container mt-4 pb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestión de Productos 🍔</h2>
                <button 
                    className={`btn ${showForm ? 'btn-danger' : 'btn-warning text-white'} rounded-pill px-4 shadow-sm`} 
                    onClick={() => showForm ? resetForm() : setShowForm(true)}
                >
                    {showForm ? '✖ Cancelar' : '➕ Nuevo Producto'}
                </button>
            </div>

            {showForm && (
                <div className="card p-4 shadow-sm mb-4 border-0 rounded-4 animate__animated animate__fadeIn">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Nombre del Producto</label>
                                <input type="text" className="form-control" value={formData.nombre_producto} onChange={e => setFormData({...formData, nombre_producto: e.target.value})} required />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Precio Venta</label>
                                <input type="number" step="0.01" className="form-control" value={formData.precio_venta} onChange={e => setFormData({...formData, precio_venta: e.target.value})} required />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Stock Actual</label>
                                <input type="number" className="form-control" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Categoría</label>
                                <select 
                                    className="form-select border-2" 
                                    style={{borderColor: '#ffc107'}}
                                    value={formData.id_categoria} 
                                    onChange={e => setFormData({...formData, id_categoria: e.target.value})} 
                                    required
                                >
                                    <option value="">Seleccione una categoría...</option>
                                    {categories.map(c => (
                                        <option key={c.id_categoria} value={c.id_categoria}>{c.nombre_categoria}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Estado</label>
                                <select className="form-select" value={formData.estado} onChange={e => setFormData({...formData, estado: e.target.value})}>
                                    <option value="Activo">Activo</option>
                                    <option value="Inactivo">Inactivo</option>
                                </select>
                            </div>
                            <div className="col-12 mt-3">
                                <button type="submit" className="btn btn-success w-100 py-2 fw-bold shadow-sm">
                                    {editingProduct ? 'ACTUALIZAR DATOS' : 'GUARDAR PRODUCTO'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            <div className="table-responsive shadow-sm rounded-4 overflow-hidden bg-white">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-dark">
                        <tr>
                            <th className="ps-4">Producto</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Estado</th>
                            <th className="text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-5">Cargando inventario...</td></tr>
                        ) : products.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-5">No hay productos registrados.</td></tr>
                        ) : (
                            products.map(p => {
                                const valorPrecio = p.precio_venta || p.precio || 0;
                                const catName = categories.find(c => c.id_categoria === p.id_categoria)?.nombre_categoria || 'General';

                                return (
                                    <tr key={p.id_producto}>
                                        <td className="ps-4 fw-bold">{p.nombre_producto}</td>
                                        <td><span className="badge bg-light text-dark border">{catName}</span></td>
                                        <td className="text-success fw-bold">
                                            ${parseFloat(valorPrecio).toLocaleString('es-CO', { minimumFractionDigits: 0 })}
                                        </td>
                                        <td>
                                            <span className={`badge rounded-pill ${p.stock <= (p.stock_min || 5) ? 'bg-danger' : 'bg-primary'}`}>
                                                {p.stock} uds
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${p.estado === 'Activo' ? 'bg-success' : 'bg-secondary'}`}>
                                                {p.estado}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => handleEdit(p)}>✏️ Editar</button>
                                            <button className="btn btn-sm btn-outline-danger border-0" onClick={() => handleDelete(p.id_producto)}>🗑️ Borrar</button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductManagement;