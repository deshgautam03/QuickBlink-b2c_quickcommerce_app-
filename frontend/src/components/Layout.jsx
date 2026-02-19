import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    return (
        <div className="min-vh-100 flex flex-col">
            <Navbar />
            <main className="flex-1 container mx-auto px-4 py-8">
                <Outlet />
            </main>
            <footer className="bg-white border-t py-8">
                <div className="container mx-auto px-4 text-center text-gray-500">
                    <p className="font-bold text-gray-800">QuickBlink Commerce</p>
                    <p className="text-sm">Assuring quality and speed since 2026.</p>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
