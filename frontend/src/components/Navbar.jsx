import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cart } = useCart();
    const navigate = useNavigate();

    const cartItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-2xl font-black text-primary flex items-center gap-2">
                    <Package className="w-8 h-8" />
                    <span>QuickBlink</span>
                </Link>

                {/* Search Bar (Placeholder for visual) */}
                <div className="hidden md:flex flex-1 max-w-lg mx-8 relative">
                    <input
                        type="text"
                        placeholder="Search for grocery, milk, etc..."
                        className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary outline-none"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-6">
                    {user ? (
                        <>
                            <div className="flex items-center gap-2 text-gray-700">
                                <User className="w-5 h-5" />
                                <span className="hidden sm:inline font-medium">{user.name}</span>
                            </div>
                            <Link to="/orders" className="text-gray-600 hover:text-primary relative" title="My Orders">
                                <Package className="w-6 h-6" />
                            </Link>
                            <Link to="/cart" className="text-gray-600 hover:text-primary relative">
                                <ShoppingCart className="w-6 h-6" />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                        {cartItemCount}
                                    </span>
                                )}
                            </Link>
                            <button onClick={logout} className="text-gray-400 hover:text-red-500" title="Logout">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-600 hover:text-primary font-medium">Login</Link>
                            <Link to="/signup" className="btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
