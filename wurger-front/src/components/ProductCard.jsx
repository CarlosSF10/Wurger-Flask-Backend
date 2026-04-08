import React from 'react';

const ProductCard = ({ product, onAddToCart }) => {
    // Saneamiento de datos: si algo viene nulo de la DB, le ponemos un valor por defecto
    const id = product.id;
    const nombre = product.nombre || "Producto";
    const precio = Number(product.precio) || 0;
    const stock = Number(product.stock_actual) || 0;
    const imagen = product.imagen || 'https://placehold.co/600x400?text=Wurger';

    const formatPrice = (val) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(val);
    };

    const handleAddToCart = () => {
        // Al agregar, nos aseguramos de enviar las llaves 'precio' y 'cantidad' 
        // que son las que espera el backend
        onAddToCart({
            ...product,
            id: id,
            precio: precio,
            nombre: nombre,
            cantidad: 1, // Usamos 'cantidad' explícitamente
            quantity: 1  // Y 'quantity' por si acaso para el front
        });
    };

    return (
        <div className="mb-4">
            <div className="glass-card h-100 border-0 shadow-sm d-flex flex-column" 
                 style={{ background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', borderRadius: '15px' }}>
                <div style={{ height: '180px', overflow: 'hidden', borderRadius: '15px 15px 0 0' }}>
                    <img 
                        src={imagen} 
                        className="w-100 h-100 object-fit-cover" 
                        alt={nombre} 
                        onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=Wurger'; }}
                    />
                </div>
                <div className="p-3 d-flex flex-column flex-grow-1">
                    <small className="text-primary fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
                        {product.categoria || 'Menú'}
                    </small>
                    <h5 className="fw-bold mb-1">{nombre}</h5>
                    <p className="text-muted small flex-grow-1">
                        {product.descripcion || 'Sin descripción disponible.'}
                    </p>
                    
                    <div className="mt-3 d-flex justify-content-between align-items-center">
                        <div>
                            <span className="h5 fw-bold text-dark d-block mb-0">
                                {formatPrice(precio)}
                            </span>
                            <small className="text-muted">Stock: {stock}</small>
                        </div>
                        <button
                            className={`btn btn-sm rounded-pill px-3 fw-bold ${stock > 0 ? 'btn-primary' : 'btn-warning text-white'}`}
                            disabled={stock <= 0}
                            onClick={handleAddToCart}
                        >
                            {stock > 0 ? 'Agregar' : 'Agotado'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;