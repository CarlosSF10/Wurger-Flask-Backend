import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const Gastos = () => {
    const [gastos, setGastos] = useState([]);
    const [form, setForm] = useState({ descripcion: '', monto: '', categoria: 'Insumos' });

    const fetchGastos = async () => {
        const res = await axios.get('http://localhost:5000/api/gastos');
        setGastos(res.data);
    };

    useEffect(() => { fetchGastos(); }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/gastos', form);
            setForm({ descripcion: '', monto: '', categoria: 'Insumos' });
            fetchGastos();
            Swal.fire('Guardado', 'Gasto registrado correctamente', 'success');
        } catch (e) {
            Swal.fire('Error', 'No se pudo guardar', 'error');
        }
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4 fw-bold">💸 Gestión de Gastos</h2>
            <div className="card p-4 shadow-sm rounded-4 border-0 mb-4 bg-white">
                <form onSubmit={handleSave} className="row g-3 align-items-end">
                    <div className="col-md-5">
                        <label className="form-label fw-bold">Descripción</label>
                        <input type="text" className="form-control" placeholder="Ej: Compra de carne" required
                            value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-bold">Monto ($)</label>
                        <input type="number" className="form-control" placeholder="0.00" required
                            value={form.monto} onChange={e => setForm({...form, monto: e.target.value})} />
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-bold">Categoría</label>
                        <select className="form-select" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})}>
                            <option value="Insumos">Insumos</option>
                            <option value="Servicios">Servicios</option>
                            <option value="Mantenimiento">Mantenimiento</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <button className="btn btn-danger w-100 rounded-3">Añadir</button>
                    </div>
                </form>
            </div>

            <div className="glass-panel rounded-4 p-0 overflow-hidden shadow-sm">
                <table className="table table-hover mb-0">
                    <thead className="table-light">
                        <tr>
                            <th className="p-3">Fecha</th>
                            <th className="p-3">Categoría</th>
                            <th className="p-3">Descripción</th>
                            <th className="p-3 text-end">Monto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {gastos.map(g => (
                            <tr key={g.id_gasto}>
                                <td className="p-3">{g.fecha}</td>
                                <td className="p-3"><span className="badge bg-secondary">{g.categoria}</span></td>
                                <td className="p-3">{g.descripcion}</td>
                                <td className="p-3 text-end fw-bold text-danger">-${parseFloat(g.monto).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Gastos;