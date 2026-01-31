import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search, User } from 'lucide-react';
import { cn } from '../../utils/utils';

const Navbar = ({ sidebarOpen }) => {
    const { user } = useAuth();

    return (
        <header
            className={cn(
                "fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b bg-white/80 px-8 backdrop-blur-md transition-all duration-300",
                sidebarOpen ? "left-64" : "left-20"
            )}
        >
            <div className="flex-1">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search anything..."
                        className="w-full rounded-full border-0 bg-gray-100/80 py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center space-x-6">
                <button className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-primary transition-all">
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
                </button>

                <div className="flex items-center space-x-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-gray-800">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs font-medium text-gray-400 capitalize">{user?.type?.name || 'Admin'}</p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                        {user?.image ? (
                            <img src={`http://localhost:5000/${user.image}`} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            <User className="h-5 w-5 text-primary" />
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
