import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const CierreCaja = () => {
    const [resumen, setResumen] = useState({ total_ventas: 0, total_gastos: 0, saldo_esperado: 0 });
    const [saldoReal, setSaldoReal] = useState(0);

    const cargarResumen = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/cierre/resumen-hoy');
            setResumen(res.data);
        } catch (error) {
            console.error("Error cargando resumen", error);
        }
    };

    useEffect(() => { cargarResumen(); }, []);

    const diferencia = parseFloat(saldoReal) - resumen.saldo_esperado;

    const ejecutarCierre = async () => {
        try {
            await axios.post('http://localhost:5000/api/cierre', {
                ...resumen,
                saldo_real: saldoReal
            });
            Swal.fire('¡Éxito!', 'El cierre de caja ha sido guardado', 'success');
        } catch (error) {
            Swal.fire('Error', 'No se pudo procesar el cierre', 'error');
        }
    };

    return (
        <div className="container mt-4 animate-fade-in">
            <div className="card shadow-lg border-0 rounded-4">
                <div className="card-header bg-primary text-white p-3 rounded-top-4">
                    <h4 className="mb-0"><i className="bi bi-safe2 me-2"></i>Cierre de Caja Diario</h4>
                </div>
                <div className="card-body p-4">
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="p-3 border rounded-3 bg-light text-center">
                                <small className="text-muted d-block text-uppercase fw-bold">Ventas (Entregadas)</small>
                                <span className="fs-3 text-success">${resumen.total_ventas.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="p-3 border rounded-3 bg-light text-center">
                                <small className="text-muted d-block text-uppercase fw-bold">Gastos Totales</small>
                                <span className="fs-3 text-danger">-${resumen.total_gastos.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="p-3 border rounded-3 bg-primary bg-opacity-10 text-center">
                                <small className="text-primary d-block text-uppercase fw-bold">Saldo Esperado</small>
                                <span className="fs-3 fw-bold text-primary">${resumen.saldo_esperado.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-4 bg-white shadow-sm">
                        <label className="form-label fw-bold">Efectivo Real en Caja:</label>
                        <div className="input-group input-group-lg mb-3">
                            <span className="input-group-text bg-white">$</span>
                            <input 
                                type="number" 
                                className="form-control" 
                                value={saldoReal}
                                onChange={(e) => setSaldoReal(parseFloat(e.target.value) || 0)}
                            />
                        </div>

                        <div className={`p-3 rounded-3 mb-4 ${diferencia >= 0 ? 'bg-success-subtle' : 'bg-danger-subtle'}`}>
                            <h5 className="mb-0 d-flex justify-content-between">
                                <span>Diferencia:</span>
                                <span className={diferencia >= 0 ? 'text-success' : 'text-danger'}>
                                    {diferencia >= 0 ? `+$${diferencia.toFixed(2)}` : `-$${Math.abs(diferencia).toFixed(2)}`}
                                </span>
                            </h5>
                            <small className="text-muted">
                                {diferencia === 0 ? "La caja cuadra perfectamente." : 
                                 diferencia > 0 ? "Tienes dinero sobrante." : "Falta dinero en caja."}
                            </small>
                        </div>

                        <button onClick={ejecutarCierre} className="btn btn-primary btn-lg w-100 rounded-3 shadow">
                            Guardar Arqueo Final
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CierreCaja;