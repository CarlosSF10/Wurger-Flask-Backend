import { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const Reports = () => {
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);
    
    const getLocalDateString = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [dateRange, setDateRange] = useState({
        start: getLocalDateString(new Date(new Date().setDate(new Date().getDate() - 30))),
        end: getLocalDateString(new Date())
    });

    useEffect(() => {
        fetchData();
    }, [dateRange]);

    const fetchData = async () => {
        try {
            // CORRECCIÓN: Ajustadas las rutas a tus blueprints de Flask
            const [salesRes, productsRes] = await Promise.all([
                fetch('http://localhost:5000/api/products/history'), // Cambiaremos esto en el backend abajo
                fetch('http://localhost:5000/api/products')
            ]);
            const salesData = await salesRes.json();
            const productsData = await productsRes.json();

            setSales(Array.isArray(salesData) ? salesData : []);
            setProducts(Array.isArray(productsData) ? productsData : []);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const getFilteredSales = () => {
        if (!Array.isArray(sales)) return [];
        return sales.filter(sale => {
            if (!sale || !sale.fecha) return false;
            const saleDate = new Date(sale.fecha);
            if (isNaN(saleDate.getTime())) return false;

            const [startYear, startMonth, startDay] = dateRange.start.split('-').map(Number);
            const startDate = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0);

            const [endYear, endMonth, endDay] = dateRange.end.split('-').map(Number);
            const endDate = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999);

            return saleDate >= startDate && saleDate <= endDate;
        });
    };

    const getTotalRevenue = () => {
        return getFilteredSales().reduce((sum, sale) => {
            // CORRECCIÓN: Coincidir con total_venta del Pedido en Python
            const val = parseFloat(sale.total_venta || sale.total || 0);
            return sum + (isNaN(val) ? 0 : val);
        }, 0);
    };

    const getBestSellingProducts = () => {
        const productSales = {};
        const filtered = getFilteredSales();

        filtered.forEach(sale => {
            if (Array.isArray(sale.detalles)) {
                sale.detalles.forEach(detalle => {
                    if (!detalle || !detalle.producto) return;
                    // CORRECCIÓN: id_producto es lo que usas en el modelo
                    const productId = detalle.producto.id_producto || detalle.producto.id;
                    const productName = detalle.producto.nombre_producto || 'Desconocido';

                    if (productId) {
                        if (!productSales[productId]) {
                            productSales[productId] = { name: productName, quantity: 0, revenue: 0 };
                        }
                        const qty = parseInt(detalle.cantidad) || 0;
                        const sub = parseFloat(detalle.subtotal) || 0;
                        productSales[productId].quantity += qty;
                        productSales[productId].revenue += sub;
                    }
                });
            }
        });

        return Object.entries(productSales)
            .map(([id, data]) => ({ id, ...data }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);
    };

    const getSalesByStatus = () => {
        const statusCount = {};
        getFilteredSales().forEach(sale => {
            const status = sale.estado || 'Desconocido';
            statusCount[status] = (statusCount[status] || 0) + 1;
        });
        return statusCount;
    };

    const formatCOP = (value) => {
        if (value === null || value === undefined || isNaN(value)) return '$ 0';
        return new Intl.NumberFormat('es-CO', {
            style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0
        }).format(value);
    };

    const downloadPDF = async () => {
        try {
            const jsPDF = (await import('jspdf')).default;
            const autoTable = (await import('jspdf-autotable')).default;
            const doc = new jsPDF();
            doc.setFontSize(20);
            doc.setTextColor(244, 123, 32);
            doc.text('WURGER - Reporte de Gestión', 15, 20);
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generado el: ${new Date().toLocaleString()}`, 15, 28);
            doc.text(`Rango: ${dateRange.start} hasta ${dateRange.end}`, 15, 33);

            autoTable(doc, {
                startY: 40,
                head: [['Métrica', 'Valor']],
                body: [
                    ['Total Ingresos', formatCOP(getTotalRevenue())],
                    ['Total Pedidos', getFilteredSales().length.toString()],
                    ['Ticket Promedio', formatCOP(getFilteredSales().length > 0 ? getTotalRevenue() / getFilteredSales().length : 0)]
                ],
                theme: 'striped',
                headStyles: { fillColor: [40, 40, 40] }
            });

            doc.setFontSize(14);
            doc.text('Top Productos Vendidos', 15, doc.lastAutoTable.finalY + 15);
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 20,
                head: [['Producto', 'Cant.', 'Ingresos']],
                body: getBestSellingProducts().map(p => [p.name, p.quantity, formatCOP(p.revenue)]),
                headStyles: { fillColor: [244, 123, 32] }
            });

            doc.save(`Wurger_Reporte_${dateRange.start}.pdf`);
        } catch (error) { console.error('Error PDF:', error); }
    };

    const downloadExcel = async () => {
        try {
            const ExcelJS = await import('exceljs');
            const { saveAs } = await import('file-saver');
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Ventas');
            worksheet.columns = [
                { header: 'ID', key: 'id', width: 10 },
                { header: 'Fecha', key: 'fecha', width: 20 },
                { header: 'Estado', key: 'estado', width: 15 },
                { header: 'Total', key: 'total', width: 15 }
            ];
            getFilteredSales().forEach(sale => {
                worksheet.addRow({
                    id: sale.id_pedido || sale.id,
                    fecha: new Date(sale.fecha).toLocaleDateString(),
                    estado: sale.estado,
                    total: sale.total_venta
                });
            });
            const buffer = await workbook.xlsx.writeBuffer();
            saveAs(new Blob([buffer]), `Ventas_Wurger_${dateRange.start}.xlsx`);
        } catch (error) { console.error('Error Excel:', error); }
    };

    const downloadCSV = () => {
        const filtered = getFilteredSales();
        let csvContent = "data:text/csv;charset=utf-8,ID,Fecha,Estado,Total\n";
        filtered.forEach(s => {
            csvContent += `${s.id_pedido},${s.fecha},${s.estado},${s.total_venta}\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "reporte_wurger.csv");
        document.body.appendChild(link);
        link.click();
    };

    const filteredSales = getFilteredSales();
    const totalRevenue = getTotalRevenue();
    const bestSelling = getBestSellingProducts();
    const salesByStatus = getSalesByStatus();

    const statusChartData = {
        labels: Object.keys(salesByStatus),
        datasets: [{
            data: Object.values(salesByStatus),
            backgroundColor: ['#10B981', '#F59E0B', '#3B82F6', '#EF4444'],
            borderWidth: 2
        }]
    };

    const productsChartData = {
        labels: bestSelling.map(p => p.name),
        datasets: [{
            label: 'Cantidad Vendida',
            data: bestSelling.map(p => p.quantity),
            backgroundColor: 'rgba(255, 159, 28, 0.8)',
            borderRadius: 8
        }]
    };

    const getSalesTrend = () => {
        const monthlyData = {};
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            months.push(date.toLocaleDateString('es-ES', { month: 'short' }));
            monthlyData[monthKey] = 0;
        }
        sales.forEach(sale => {
            const d = new Date(sale.fecha);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (monthlyData.hasOwnProperty(key)) monthlyData[key] += (parseFloat(sale.total_venta) || 0);
        });
        return { labels: months, values: Object.values(monthlyData) };
    };

    const trend = getSalesTrend();
    const trendChartData = {
        labels: trend.labels,
        datasets: [{
            label: 'Ventas Mensuales',
            data: trend.values,
            borderColor: '#FF9F1C',
            fill: true,
            tension: 0.4,
            backgroundColor: 'rgba(255, 159, 28, 0.1)'
        }]
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-dark">Panel de Estadísticas 📊</h2>
                <div className="btn-group shadow-sm">
                    <button className="btn btn-outline-danger" onClick={downloadPDF}>PDF</button>
                    <button className="btn btn-outline-success" onClick={downloadExcel}>Excel</button>
                    <button className="btn btn-outline-secondary" onClick={downloadCSV}>CSV</button>
                </div>
            </div>

            <div className="glass-panel p-3 mb-4 rounded-4 shadow-sm bg-light">
                <div className="row g-3 align-items-center">
                    <div className="col-md-3">
                        <label className="small text-muted d-block">Desde</label>
                        <input type="date" className="form-control" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                        <label className="small text-muted d-block">Hasta</label>
                        <input type="date" className="form-control" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
                    </div>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="p-4 bg-primary text-white rounded-4 shadow-sm">
                        <small className="text-uppercase opacity-75">Ventas Totales</small>
                        <h3 className="mb-0 fw-bold">{formatCOP(totalRevenue)}</h3>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="p-4 bg-success text-white rounded-4 shadow-sm">
                        <small className="text-uppercase opacity-75">Nro. Pedidos</small>
                        <h3 className="mb-0 fw-bold">{filteredSales.length}</h3>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="p-4 bg-info text-white rounded-4 shadow-sm">
                        <small className="text-uppercase opacity-75">Productos Activos</small>
                        <h3 className="mb-0 fw-bold">{products.length}</h3>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="p-4 bg-warning text-dark rounded-4 shadow-sm">
                        <small className="text-uppercase opacity-75">Ticket Promedio</small>
                        <h3 className="mb-0 fw-bold">{formatCOP(filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0)}</h3>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="bg-white p-4 rounded-4 shadow-sm" style={{ height: '400px' }}>
                        <Line data={trendChartData} options={{ maintainAspectRatio: false, plugins: { title: { display: true, text: 'Tendencia de Ingresos' } } }} />
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="bg-white p-4 rounded-4 shadow-sm" style={{ height: '400px' }}>
                        <Doughnut data={statusChartData} options={{ maintainAspectRatio: false, plugins: { title: { display: true, text: 'Estados de Pedido' } } }} />
                    </div>
                </div>
                <div className="col-12">
                    <div className="bg-white p-4 rounded-4 shadow-sm" style={{ height: '300px' }}>
                        <Bar data={productsChartData} options={{ indexAxis: 'y', maintainAspectRatio: false, plugins: { title: { display: true, text: 'Ranking de Productos' } } }} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;