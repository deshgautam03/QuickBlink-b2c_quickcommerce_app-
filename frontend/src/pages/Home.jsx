import React, { useState, useEffect } from 'react';
import api, { SERVICES } from '../services/api';
import ProductCard from '../components/ProductCard';
import { Loader2, Search, Filter } from 'lucide-react';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory]);

    const fetchCategories = async () => {
        try {
            const response = await api.get(`${SERVICES.PRODUCT}/categories`);
            setCategories(response.data.categories);
        } catch (err) {
            console.error("Error fetching categories", err);
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const url = selectedCategory
                ? `${SERVICES.PRODUCT}/products?category=${encodeURIComponent(selectedCategory)}`
                : `${SERVICES.PRODUCT}/products`;
            const response = await api.get(url);
            setProducts(response.data);
        } catch (err) {
            setError("Failed to load products. Make sure backend services are running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Category Tabs */}
            <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar mb-8">
                <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-6 py-2 rounded-full font-bold whitespace-nowrap transition-all border ${selectedCategory === null
                        ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'
                        }`}
                >
                    All Items
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-6 py-2 rounded-full font-bold whitespace-nowrap transition-all border ${selectedCategory === cat
                            ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="mt-4 text-gray-500 font-medium">Fetching fresh groceries...</p>
                </div>
            ) : error ? (
                <div className="text-center py-20">
                    <p className="text-red-500 font-bold text-lg">{error}</p>
                    <button onClick={fetchProducts} className="mt-4 btn-primary">Try Again</button>
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-bold text-xl">No products found</p>
                    <p className="text-gray-400 italic">Try seeding the database or checking your filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            )}

        </div>
    );
};

export default Home;
