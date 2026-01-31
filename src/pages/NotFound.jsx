import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

const NotFound = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <div className="relative mb-6">
                <AlertTriangle className="h-24 w-24 text-amber-500 animate-bounce" />
                <div className="absolute inset-0 bg-amber-500/10 blur-2xl rounded-full"></div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">404 - Page Not Found</h1>
            <p className="text-gray-600 mb-8 max-w-md">
                Oops! The page you're looking for doesn't exist or has been moved.
            </p>
            <Link
                to="/"
                className="flex items-center px-6 py-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-transform font-medium"
            >
                <Home className="mr-2 h-5 w-5" />
                Back to Dashboard
            </Link>
        </div>
    );
};

export default NotFound;
