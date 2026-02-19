import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { SERVICES } from '../services/api';
import { useCart } from '../context/CartContext';
import { Loader2, Plus, Minus, ShoppingCart, ArrowLeft, ShieldCheck, Clock, Package } from 'lucide-react';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await api.get(`${SERVICES.PRODUCT}/products/${id}`);
            setProduct(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async () => {
        try {
            setAdding(true);
            await addToCart(product._id, quantity);
            navigate('/cart');
        } catch (err) {
            alert('Login to add items to cart!');
        } finally {
            setAdding(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
    );

    if (!product) return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-bold">Product not found</h2>
            <button onClick={() => navigate('/')} className="mt-4 btn-primary">Back to Home</button>
        </div>
    );

    const handleImageError = (e) => {
        e.target.src = `https://placehold.co/600x600?text=${encodeURIComponent(product.name)}`;
    };

    return (
        <div className="max-w-5xl mx-auto">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-primary mb-8 font-medium">
                <ArrowLeft className="w-5 h-5" /> Back
            </button>

            <div className="flex flex-col md:flex-row gap-12 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                {/* Image */}
                <div className="flex-1">
                    <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
                        <img
                            src={product.image_url}
                            alt={product.name}
                            onError={handleImageError}
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>


                {/* Info */}
                <div className="flex-1 space-y-6">
                    <div>
                        <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            {product.category}
                        </span>
                        <h1 className="text-4xl font-black mt-4">{product.name}</h1>
                        <div className="flex items-center gap-4 mt-4">
                            <span className="text-3xl font-black text-gray-900">₹{product.price}</span>
                            <span className="text-gray-400 line-through text-lg">₹{Math.round(product.price * 1.2)}</span>
                        </div>
                    </div>

                    <p className="text-gray-600 leading-relaxed text-lg italic">
                        "{product.description}"
                    </p>

                    <div className="bg-green-50 p-4 rounded-xl flex gap-4 text-green-800 text-sm">
                        <Clock className="w-5 h-5 shrink-0" />
                        <p>Instant delivery to your doorstep in <strong>10-15 minutes</strong>.</p>
                    </div>

                    {product.available ? (
                        <div className="space-y-6">
                            <div className="flex items-center gap-6">
                                <span className="font-bold text-gray-700">Quantity:</span>
                                <div className="flex items-center bg-gray-100 rounded-full px-2 py-1">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="p-2 hover:bg-white rounded-full transition-colors"
                                    >
                                        <Minus className="w-5 h-5" />
                                    </button>
                                    <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="p-2 hover:bg-white rounded-full transition-colors"
                                    >
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={adding}
                                className="w-full btn-primary h-14 text-xl flex items-center justify-center gap-4 shadow-lg shadow-primary/30"
                            >
                                {adding ? <Loader2 className="animate-spin" /> : <><ShoppingCart className="w-6 h-6" /> Add to Cart</>}
                            </button>
                        </div>
                    ) : (
                        <div className="bg-gray-100 text-gray-500 p-6 rounded-2xl text-center font-bold text-lg">
                            Currently Out of Stock
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-6 border-t mt-8 text-xs text-gray-500 font-medium">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-primary" /> 100% Quality Assurance
                        </div>
                        <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-primary" /> Hygienic Packaging
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
