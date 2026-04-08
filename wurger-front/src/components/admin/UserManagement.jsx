import { useState, useEffect } from 'react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userOrders, setUserOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState('Todos');
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [users, statusFilter, searchTerm, roleFilter]);

    const filterUsers = () => {
        if (!Array.isArray(users)) {
            setFilteredUsers([]);
            return;
        }

        let filtered = [...users];

        if (searchTerm) {
            filtered = filtered.filter(user =>
                user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== 'Todos') {
            filtered = filtered.filter(user =>
                user.estado && user.estado.toLowerCase() === statusFilter.toLowerCase()
            );
        }

        if (roleFilter) {
            const role = roleFilter.toLowerCase();
            filtered = filtered.filter(user => {
                if (!user.rol) return false;
                const userRole = user.rol.toLowerCase();
                return userRole === role;
            });
        }

        setFilteredUsers(filtered);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('Todos');
        setRoleFilter('');
    };

    // CORRECCIÓN: Ruta a /api/users y puerto 5000
    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users');
            if (!response.ok) throw new Error('Error fetching users');
            const data = await response.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        }
    };

    const fetchUserOrders = async (userId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/ventas/usuario/${userId}`);
            const data = await response.json();
            setUserOrders(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching user orders:', error);
            setUserOrders([]);
        }
    };

    const handleViewUser = (user) => {
        setSelectedUser(user);
        // Usamos id_usuario que es el que viene del backend
        fetchUserOrders(user.id_usuario);
    };

    const toggleUserStatus = async (user) => {
        const newStatus = user.estado === 'Activo' ? 'Inactivo' : 'Activo';

        try {
            const response = await fetch(`http://localhost:5000/api/users/${user.id_usuario}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...user, estado: newStatus })
            });

            if (response.ok) {
                fetchUsers();
                if (selectedUser && selectedUser.id_usuario === user.id_usuario) {
                    setSelectedUser({ ...selectedUser, estado: newStatus });
                }
            } else {
                alert('Error al actualizar estado');
            }
        } catch (error) {
            console.error('Error updating user:', error);
        }
    };

    const formatCOP = (value) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(value);
    };

    return (
        <div className="container-fluid animate-fade-in">
            <h2 className="mb-4">Gestión de Usuarios</h2>

            <div className="glass-panel p-4 rounded-4 mb-4">
                <div className="row g-3">
                    <div className="col-md-5">
                        <div className="input-group">
                            <span className="input-group-text bg-transparent border-end-0">
                                <i className="bi bi-search text-muted"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-start-0 ps-0"
                                placeholder="Buscar por email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-2">
                        <select
                            className="form-select"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="">Todos los roles</option>
                            <option value="Administrador">Administrador</option>
                            <option value="Usuario">Usuario</option>
                            <option value="Cliente">Cliente</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="Todos">Todos los estados</option>
                            <option value="Activo">Activo</option>
                            <option value="Inactivo">Inactivo</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <button className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                            <i className="bi bi-x-circle me-1"></i> Limpiar
                        </button>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-md-7">
                    <div className="glass-panel rounded-4 overflow-hidden h-100">
                        <div className="p-4 border-bottom border-secondary-subtle">
                            <h5 className="mb-0 fw-bold">Lista de Usuarios</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0 align-middle">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="px-4">Email</th>
                                        <th>Rol</th>
                                        <th>Estado</th>
                                        <th className="text-end px-4">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id_usuario} className={selectedUser?.id_usuario === user.id_usuario ? 'table-active' : ''}>
                                            <td className="px-4">
                                                <div className="fw-medium">{user.email}</div>
                                                <div className="small text-muted">ID: {user.id_usuario}</div>
                                            </td>
                                            <td>
                                                <span className={`badge rounded-pill ${user.rol === 'Administrador' ? 'bg-danger-subtle text-danger' : 'bg-primary-subtle text-primary'}`}>
                                                    {user.rol}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge rounded-pill ${user.estado === 'Activo' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                                                    {user.estado}
                                                </span>
                                            </td>
                                            <td className="text-end px-4">
                                                <button className="btn btn-sm btn-light me-2" onClick={() => handleViewUser(user)}>
                                                    <i className="bi bi-eye"></i>
                                                </button>
                                                <button 
                                                    className={`btn btn-sm ${user.estado === 'Activo' ? 'btn-light text-warning' : 'btn-light text-success'}`}
                                                    onClick={() => toggleUserStatus(user)}
                                                    disabled={user.rol === 'Administrador'}
                                                >
                                                    <i className={`bi ${user.estado === 'Activo' ? 'bi-slash-circle' : 'bi-check-circle'}`}></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-md-5">
                    <div className="glass-panel rounded-4 h-100">
                        {selectedUser ? (
                            <div className="p-4">
                                <div className="text-center mb-4">
                                    <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex justify-content-center align-items-center mb-3" style={{ width: 60, height: 60 }}>
                                        <i className="bi bi-person fs-2"></i>
                                    </div>
                                    <h5>{selectedUser.nombre || selectedUser.email}</h5>
                                    <p className="text-muted small">{selectedUser.email}</p>
                                </div>
                                <h6>Historial de Pedidos ({userOrders.length})</h6>
                                {/* ... resto del historial ... */}
                            </div>
                        ) : (
                            <div className="h-100 d-flex flex-column justify-content-center align-items-center text-muted p-5">
                                <i className="bi bi-person-lines-fill fs-1 mb-3 opacity-50"></i>
                                <p>Selecciona un usuario para ver detalles</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;