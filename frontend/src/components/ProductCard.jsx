import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await addToCart(product._id, 1);
        } catch (err) {
            alert('Please login to add items to cart!');
        }
    };

    const handleImageError = (e) => {
        e.target.src = `https://placehold.co/300x300?text=${encodeURIComponent(product.name)}`;
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group overflow-hidden flex flex-col h-full">
            <Link to={`/product/${product._id}`} className="block relative aspect-square overflow-hidden bg-gray-50">
                <img
                    src={product.image_url}
                    alt={product.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {!product.available && (
                    <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[2px]">
                        <span className="bg-gray-800 text-white text-xs font-bold px-3 py-1 rounded-full">OUT OF STOCK</span>
                    </div>
                )}
            </Link>

            <div className="p-4 flex flex-col flex-1">
                <Link to={`/product/${product._id}`} className="text-gray-800 font-bold line-clamp-2 hover:text-primary transition-colors">
                    {product.name}
                </Link>
                <p className="text-xs text-gray-500 mt-1">{product.category}</p>

                <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-gray-400 text-xs line-through">₹{Math.round(product.price * 1.2)}</span>
                        <span className="text-lg font-black text-gray-900">₹{product.price}</span>
                    </div>

                    <button
                        onClick={handleAddToCart}
                        disabled={!product.available}
                        className="bg-primary/10 text-primary p-2 rounded-lg hover:bg-primary hover:text-white transition-all disabled:opacity-20 disabled:hover:bg-primary/10 disabled:hover:text-primary"
                    >
                        <Plus className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
