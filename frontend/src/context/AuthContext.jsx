import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { SERVICES } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`${SERVICES.USER}/profile`);
            setUser(response.data);
        } catch (error) {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const response = await api.post(`${SERVICES.USER}/login`, { email, password });
        const { token, user_id } = response.data;
        localStorage.setItem('token', token);
        await fetchProfile();
        return response.data;
    };

    const register = async (name, email, password) => {
        const response = await api.post(`${SERVICES.USER}/register`, { name, email, password, otp: "1234" });
        const { token } = response.data;
        localStorage.setItem('token', token);
        await fetchProfile();
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
