import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle, Package, Truck, ArrowLeft, ExternalLink } from 'lucide-react';

const OrderSuccess = () => {
    const location = useLocation();
    const order = location.state?.order;

    if (!order) return <Navigate to="/" />;

    return (
        <div className="max-w-2xl mx-auto text-center py-12">
            <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                <CheckCircle className="text-green-600 w-12 h-12" />
            </div>

            <h1 className="text-4xl font-black italic mb-4">Order Placed!</h1>
            <p className="text-gray-500 text-lg mb-10">
                Your groceries are being packed. Hang tight, we're coming fast!
            </p>

            <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm mb-12 text-left">
                <div className="flex justify-between items-center mb-6 pb-6 border-b">
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Order ID</p>
                        <p className="text-xl font-black text-gray-900">{order.order_id}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Total Amount</p>
                        <p className="text-xl font-black text-primary">₹{order.total}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-2">
                        <Package className="w-5 h-5 text-gray-400" />
                        Items Ordered
                    </h4>
                    <ul className="space-y-2">
                        {order.items.map((item, idx) => (
                            <li key={idx} className="flex justify-between text-gray-600 italic">
                                <span>{item.name} × {item.quantity}</span>
                                <span className="font-medium text-gray-900">₹{item.price * item.quantity}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                    to={`/order-tracking/${order.order_id}`}
                    className="btn-primary px-8 py-4 text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                    <Truck className="w-6 h-6" /> Track Your Order
                </Link>
                <Link
                    to="/"
                    className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-8 py-4 text-lg rounded-2xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                    <ArrowLeft className="w-5 h-5" /> Back to Shopping
                </Link>
            </div>
        </div>
    );
};

export default OrderSuccess;
