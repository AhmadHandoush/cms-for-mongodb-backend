import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LogOut,
    ChevronLeft,
    ChevronRight,
    ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/utils';
import { sidebarConfig } from '../../config/sidebarConfig';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user, logout, hasPermission } = useAuth();

    const filteredItems = sidebarConfig.filter(item => {
        if (!item.privilegeId || item.privilegeId === 'dashboard') return true;
        return hasPermission(item.privilegeId, 'access_read');
    });

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-40 bg-white border-r border-gray-200 transition-all duration-300 ease-in-out flex flex-col shadow-xl",
                isOpen ? "w-64" : "w-20"
            )}
        >
            {/* Header */}
            <div className="flex items-center h-16 px-6 border-b border-gray-100">
                <div className={cn("flex items-center space-x-3 overflow-hidden transition-all", !isOpen && "w-0")}>
                    <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                        <ShieldCheck className="text-white h-5 w-5" />
                    </div>
                    <span className="font-bold text-gray-800 text-lg whitespace-nowrap">CMS Portal</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center h-11 px-3 rounded-xl transition-all group",
                            isActive
                                ? "bg-primary text-white shadow-md shadow-primary/20"
                                : "text-gray-500 hover:bg-gray-50 hover:text-primary"
                        )}
                    >
                        <item.icon className={cn("h-5 w-5 shrink-0", !isOpen && "mx-auto")} />
                        {isOpen && (
                            <span className="ml-3 font-medium whitespace-nowrap">{item.title}</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 space-y-4">
                <button
                    onClick={logout}
                    className={cn(
                        "flex items-center w-full h-11 px-3 text-red-500 rounded-xl hover:bg-red-50 transition-all group",
                        !isOpen && "justify-center"
                    )}
                >
                    <LogOut className="h-5 w-5" />
                    {isOpen && <span className="ml-3 font-medium">Logout</span>}
                </button>

                <button
                    onClick={toggleSidebar}
                    className="flex items-center justify-center w-full h-8 text-gray-400 hover:text-gray-600 border border-gray-100 rounded-lg bg-gray-50/50 transition-colors"
                >
                    {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
