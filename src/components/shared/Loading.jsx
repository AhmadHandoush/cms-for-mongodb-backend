import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = () => {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-50/50 backdrop-blur-sm z-50">
            <div className="relative">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
            </div>
            <p className="mt-4 text-gray-600 font-medium animate-pulse">Loading amazing things...</p>
        </div>
    );
};

export default Loading;
