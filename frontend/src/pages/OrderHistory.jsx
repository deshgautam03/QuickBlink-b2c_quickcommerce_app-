import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { SERVICES } from '../services/api';
import { Loader2, Package, ChevronRight, ShoppingBag, Clock } from 'lucide-react';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get(`${SERVICES.CART}/orders`);
            setOrders(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
    );

    if (orders.length === 0) return (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold italic text-gray-400">No orders yet</h2>
            <Link to="/" className="inline-block mt-4 text-primary font-bold hover:underline">Start Shopping</Link>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-black mb-8 italic">Your Order History</h1>

            <div className="space-y-6">
                {orders.map((order) => (
                    <div key={order.order_id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-50">
                            <div className="flex items-center gap-4">
                                <div className="bg-primary/10 p-3 rounded-2xl">
                                    <ShoppingBag className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-bold uppercase">Order ID</p>
                                    <p className="font-black text-gray-900 tracking-tight">{order.order_id}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 font-bold uppercase">Total</p>
                                    <p className="font-black text-primary text-xl">₹{order.total}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 font-bold uppercase">Status</p>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700 font-black'
                                        }`}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-2 text-gray-500 text-sm italic">
                                <Clock className="w-4 h-4" />
                                {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
                            </div>
                            <Link
                                to={`/order-tracking/${order.order_id}`}
                                className="flex items-center gap-2 text-primary font-black hover:gap-3 transition-all"
                            >
                                View Details & Tracking <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderHistory;
