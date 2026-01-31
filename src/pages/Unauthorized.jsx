import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <div className="relative mb-6">
                <ShieldAlert className="h-24 w-24 text-red-500" />
                <div className="absolute inset-0 bg-red-500/10 blur-2xl rounded-full"></div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Access Denied</h1>
            <p className="text-gray-600 mb-8 max-w-md">
                You do not have the necessary permissions to view this page. Please contact your administrator if you believe this is an error.
            </p>
            <Link
                to="/"
                className="flex items-center px-6 py-3 bg-gray-900 text-white rounded-xl shadow-lg hover:scale-105 transition-transform font-medium"
            >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Safety
            </Link>
        </div>
    );
};

export default Unauthorized;
