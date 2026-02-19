import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { SERVICES } from '../services/api';
import { Loader2, Package, CheckCircle2, Truck, Home, Clock, AlertCircle } from 'lucide-react';

const OrderTracking = () => {
    const { orderId } = useParams();
    const [tracking, setTracking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [orderId]);

    const fetchStatus = async () => {
        try {
            const response = await api.get(`${SERVICES.DELIVERY}/order/${orderId}/status`);
            setTracking(response.data);
            setError(null);
        } catch (err) {
            setError("Could not fetch tracking info.");
        } finally {
            setLoading(false);
        }
    };

    const STATUS_FLOW = [
        { id: "PLACED", label: "Order Placed", icon: <Clock className="w-6 h-6" />, desc: "We've received your order." },
        { id: "PACKED", label: "Packed", icon: <Package className="w-6 h-6" />, desc: "Your items are being hand-picked." },
        { id: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: <Truck className="w-6 h-6" />, desc: "Our rider is on the way!" },
        { id: "DELIVERED", label: "Delivered", icon: <Home className="w-6 h-6" />, desc: "Order reached your doorstep." }
    ];

    const getStatusIndex = (status) => STATUS_FLOW.findIndex(s => s.id === status);
    const currentIndex = tracking ? getStatusIndex(tracking.current_status) : 0;

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <p className="mt-4 text-gray-500 animate-pulse">Connecting to Delivery Service...</p>
        </div>
    );

    if (error) return (
        <div className="text-center py-24 bg-red-50 rounded-3xl p-8 border border-red-100 max-w-lg mx-auto">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-700">Tracking Error</h2>
            <p className="text-red-600/80 mt-2">{error}</p>
            <button onClick={fetchStatus} className="mt-6 btn-primary bg-red-600 hover:bg-red-700 shadow-red-200">Retry Fetch</button>
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-10 text-center">
                <h1 className="text-4xl font-black mb-2">Track Your Order</h1>
                <p className="text-gray-500 font-medium">ID: <span className="text-primary font-black uppercase text-lg">{orderId}</span></p>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                    <Package className="w-32 h-32" />
                </div>

                {/* Vertical Timeline */}
                <div className="relative space-y-12">
                    {/* Progress Bar (Line) */}
                    <div className="absolute left-[27px] top-6 bottom-6 w-1 bg-gray-100 -z-0">
                        <div
                            className="bg-primary w-full transition-all duration-1000 ease-in-out"
                            style={{ height: `${(currentIndex / (STATUS_FLOW.length - 1)) * 100}%` }}
                        />
                    </div>

                    {STATUS_FLOW.map((status, index) => {
                        const isCompleted = index <= currentIndex;
                        const isCurrent = index === currentIndex;

                        return (
                            <div key={status.id} className="relative z-10 flex items-start gap-8">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${isCurrent ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' :
                                        isCompleted ? 'bg-primary/20 text-primary' : 'bg-gray-100 text-gray-400'
                                    }`}>
                                    {isCompleted ? <CheckCircle2 className="w-7 h-7" /> : status.icon}
                                </div>
                                <div className="flex-1 pt-1">
                                    <h3 className={`text-xl font-black ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                                        {status.label}
                                        {isCurrent && <span className="ml-3 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-widest align-middle">Active</span>}
                                    </h3>
                                    <p className={`mt-1 font-medium italic ${isCompleted ? 'text-gray-500' : 'text-gray-300'}`}>
                                        {status.desc}
                                    </p>
                                    {isCompleted && (
                                        <p className="text-[10px] text-gray-400 mt-2 font-mono">
                                            {tracking.status_history.find(h => h.status === status.id)?.timestamp
                                                ? new Date(tracking.status_history.find(h => h.status === status.id).timestamp).toLocaleTimeString()
                                                : 'Pending'
                                            }
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-12 text-center text-gray-400">
                <div className="bg-blue-50 text-blue-700 p-4 rounded-2xl text-sm flex gap-3 text-left max-w-lg mx-auto">
                    <Clock className="w-5 h-5 shrink-0" />
                    <p><strong>Note for Demo:</strong> Orders automatically progress statuses every few minutes (system auto-progression is enabled).</p>
                </div>
                <Link to="/" className="inline-block mt-8 font-bold text-primary hover:underline">Continue Shopping</Link>
            </div>
        </div>
    );
};

export default OrderTracking;
