import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

// Importación de componentes de administración
import ProductManagement from '../components/admin/ProductManagement';
import OrderManagement from '../components/admin/OrderManagement';
import StockAlerts from '../components/admin/StockAlerts';
import Reports from '../components/admin/Reports';
import UserManagement from '../components/admin/UserManagement';
import PromotionsManagement from '../components/admin/PromotionsManagement';
import Gastos from '../components/admin/Gastos';
import CierreCaja from '../components/admin/CierreCaja';
import POS from '../components/admin/POS';

function Admin() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const [activeView, setActiveView] = useState('products');

    useEffect(() => {
        const storedUser = localStorage.getItem('usuario');
        if (!storedUser) {
            navigate('/login', { replace: true });
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('usuario');
        window.location.replace('/login');
    };

    const renderView = () => {
        switch (activeView) {
            case 'pos': return <POS />;
            case 'products': return <ProductManagement />;
            case 'orders': return <OrderManagement />;
            case 'stock': return <StockAlerts />;
            case 'gastos': return <Gastos />;
            case 'cierre': return <CierreCaja />;
            case 'reports': return <Reports />;
            case 'users': return <UserManagement />;
            case 'promotions': return <PromotionsManagement />;
            default: return <ProductManagement />;
        }
    };

    const menuItems = [
        { id: 'pos', icon: 'bi-calculator', label: 'Venta Rápida' },
        { id: 'products', icon: 'bi-box-seam', label: 'Productos' },
        { id: 'orders', icon: 'bi-cart', label: 'Pedidos' },
        { id: 'stock', icon: 'bi-exclamation-triangle', label: 'Stock' },
        { id: 'gastos', icon: 'bi-cash-coin', label: 'Gastos' },
        { id: 'cierre', icon: 'bi-safe2', label: 'Cierre Caja' },
        { id: 'reports', icon: 'bi-bar-chart', label: 'Reportes' },
        { id: 'users', icon: 'bi-people', label: 'Usuarios' },
        { id: 'promotions', icon: 'bi-tag', label: 'Promociones' },
    ];

    return (
        <div className="d-flex min-vh-100 bg-light-subtle">
            <aside className="p-3 d-none d-md-block" style={{ width: '280px', position: 'sticky', top: 0, height: '100vh', zIndex: 100 }}>
                <div className="glass-panel h-100 rounded-4 p-4 d-flex flex-column shadow-sm border border-secondary-subtle">
                    <div className="d-flex align-items-center mb-4 pb-3 border-bottom border-secondary-subtle">
                        <div className="bg-warning rounded-3 p-2 me-3 shadow-sm">
                            <i className="bi bi-shop text-dark fs-4"></i>
                        </div>
                        <div>
                            <h5 className="fw-bold mb-0 text-warning">Wurger</h5>
                            <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.7rem' }}>Panel Admin</small>
                        </div>
                    </div>

                    <nav className="nav nav-pills flex-column gap-2 mb-auto" style={{ overflowY: 'auto' }}>
                        {menuItems.map(item => (
                            <button
                                key={item.id}
                                className={`nav-link w-100 text-start d-flex align-items-center p-3 rounded-3 transition-all border-0 ${activeView === item.id ? 'active bg-warning text-dark fw-bold shadow-sm' : 'text-body-secondary bg-transparent'}`}
                                onClick={() => setActiveView(item.id)}
                            >
                                <i className={`bi ${item.icon} me-3 fs-5`}></i>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="mt-4 pt-4 border-top border-secondary-subtle d-grid gap-2">
                        <button className="btn btn-light border d-flex align-items-center justify-content-center p-2 rounded-3" onClick={toggleTheme}>
                            {theme === 'light' ? <><i className="bi bi-moon-stars-fill me-2"></i> Oscuro</> : <><i className="bi bi-sun-fill me-2"></i> Claro</>}
                        </button>
                        <button className="btn btn-outline-danger d-flex align-items-center justify-content-center p-2 rounded-3" onClick={handleLogout}>
                            <i className="bi bi-box-arrow-right me-2"></i> Salir
                        </button>
                    </div>
                </div>
            </aside>

            <main className="flex-grow-1 p-4" style={{ minWidth: 0 }}>
                <section className="animate-fade-in">
                    {renderView()}
                </section>
            </main>
        </div>
    );
}

export default Admin;