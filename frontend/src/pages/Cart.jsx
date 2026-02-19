import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api, { SERVICES } from '../services/api';
import { Trash2, ShoppingBag, ArrowRight, Loader2, Minus, Plus } from 'lucide-react';

const Cart = () => {
    const { cart, removeFromCart, addToCart, fetchCart, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleCheckout = async () => {
        try {
            setLoading(true);
            const response = await api.post(`${SERVICES.CART}/order/create`);
            clearCart();
            navigate('/order-success', { state: { order: response.data.order } });
        } catch (err) {
            alert("Error placing order. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleQuantityUpdate = async (productId, currentQty, delta) => {
        if (currentQty + delta <= 0) {
            await removeFromCart(productId);
        } else {
            await addToCart(productId, delta);
        }
    };

    if (cart.items.length === 0) {
        return (
            <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-dashed border-gray-300">
                <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag className="text-primary w-12 h-12" />
                </div>
                <h2 className="text-3xl font-black italic">Your cart is empty</h2>
                <p className="text-gray-500 mt-4 text-lg">Time to fill it with some goodies!</p>
                <Link to="/" className="inline-block mt-8 btn-primary px-8 py-3 text-lg rounded-full">Explore Products</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-black mb-8 flex items-center gap-4">
                Your Shopping Cart
                <span className="text-sm font-normal text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{cart.items.length} items</span>
            </h1>

            <div className="flex flex-col lg:flex-row gap-10">
                {/* Cart Items List */}
                <div className="flex-1 space-y-4">
                    {cart.items.map((item) => (
                        <div key={item.product_id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-6 group hover:border-primary/30 transition-colors">
                            <div className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden shrink-0">
                                <img
                                    src={`https://placehold.co/300x300?text=${item.name.split(' ')[0]}`}
                                    alt={item.name}
                                    onError={(e) => { e.target.src = `https://placehold.co/300x300?text=${encodeURIComponent(item.name)}`; }}
                                    className="w-full h-full object-cover"
                                />
                            </div>


                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-800 truncate">{item.name}</h3>
                                <p className="text-primary font-black mt-1">₹{item.price}</p>
                            </div>

                            <div className="flex items-center bg-gray-100 rounded-full px-2 py-1">
                                <button
                                    onClick={() => handleQuantityUpdate(item.product_id, item.quantity, -1)}
                                    className="p-1.5 hover:bg-white rounded-full transition-colors"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-8 text-center font-bold">{item.quantity}</span>
                                <button
                                    onClick={() => handleQuantityUpdate(item.product_id, item.quantity, 1)}
                                    className="p-1.5 hover:bg-white rounded-full transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>

                            <button
                                onClick={() => removeFromCart(item.product_id)}
                                className="text-gray-300 hover:text-red-500 transition-colors"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className="w-full lg:w-80 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md">
                        <h3 className="text-xl font-bold mb-6">Order Summary</h3>

                        <div className="space-y-4 text-gray-600">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-bold text-gray-900">₹{cart.total_price}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Delivery Fee</span>
                                <span className="text-green-600 font-bold uppercase text-xs">Free</span>
                            </div>
                            <div className="flex justify-between pt-4 border-t border-dashed">
                                <span className="text-lg font-bold text-gray-900">Grand Total</span>
                                <span className="text-2xl font-black text-primary">₹{cart.total_price}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={loading}
                            className="w-full btn-primary mt-8 h-14 text-lg rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-primary/20"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Place Order <ArrowRight className="w-5 h-5" /></>}
                        </button>

                        <p className="text-center text-[10px] text-gray-400 mt-4">
                            By placing an order, you agree to our Terms of Service.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
