import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { cn } from '../../utils/utils';

const MainLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900">
            <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

            <div
                className={cn(
                    "transition-all duration-300",
                    sidebarOpen ? "pl-64" : "pl-20"
                )}
            >
                <Navbar sidebarOpen={sidebarOpen} />

                <main className="p-8 pt-24 min-h-[calc(100vh-64px)]">
                    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {children || <Outlet />}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
