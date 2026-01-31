import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser && storedUser !== 'undefined') {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error("Failed to parse user from localStorage", error);
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = (userData, token, privileges) => {
        const fullUser = { ...userData, privileges };
        setUser(fullUser);
        localStorage.setItem('user', JSON.stringify(fullUser));
        localStorage.setItem('token', token);
        navigate('/');
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/auth/login');
    };

    const hasPermission = (id, action = 'access_read') => {
        if (!user) return false;

        // Super admin has all permissions
        if (user?.type?.name?.toLowerCase()?.replace(' ', '') === 'superadmin') {
            return true;
        }

        if (!user.privileges) return false;

        // Check by ID first (as it's the key in the privileges object)
        if (user.privileges[id]) {
            return user.privileges[id][action] === 1;
        }

        // Fallback: Look for the module by name in the privileges object
        const privilege = Object.values(user.privileges).find(p => p.name === id);

        return privilege ? privilege[action] === 1 : false;
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
