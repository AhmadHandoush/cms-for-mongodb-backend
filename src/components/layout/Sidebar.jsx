import React, { useState } from 'react';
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
import ConfirmModal from '../ui/ConfirmModal';
import { logout as logoutApi } from '../../queries/auth';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user, logout, hasPermission } = useAuth();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const filteredItems = sidebarConfig.filter(item => {
        if (!item.privilegeId || item.privilegeId === 'dashboard') return true;
        return hasPermission(item.privilegeId, 'access_read');
    });

    const handleLogout = async () => {
        try {
            setIsLoading(true);
            await logoutApi();
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            logout();
            setIsLogoutModalOpen(false);
            setIsLoading(false);
        }
    };

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-40 bg-card border-r border-border transition-all duration-300 ease-in-out flex flex-col shadow-xl dark:bg-background/80",
                isOpen ? "w-64" : "w-20"
            )}
        >
            {/* Header */}
            <div className="flex items-center h-16 px-6 border-b border-border">
                <div className={cn("flex items-center space-x-3 overflow-hidden transition-all", !isOpen && "w-0")}>
                    <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                        <ShieldCheck className="text-primary-foreground h-5 w-5" />
                    </div>
                    <span className="font-bold text-foreground text-lg whitespace-nowrap">CMS Portal</span>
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
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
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
            <div className="p-4 border-t border-border space-y-4">
                <button
                    onClick={() => setIsLogoutModalOpen(true)}
                    className={cn(
                        "flex items-center w-full cursor-pointer h-11 px-3 text-destructive rounded-xl hover:bg-destructive/10 transition-all group",
                        !isOpen && "justify-center"
                    )}
                >
                    <LogOut className="h-5 w-5" />
                    {isOpen && <span className="ml-3 font-medium">Logout</span>}
                </button>

                <button
                    onClick={toggleSidebar}
                    className="flex items-center justify-center w-full h-8 text-muted-foreground hover:text-foreground border border-border rounded-lg bg-accent/50 transition-colors"
                >
                    {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
            </div>

            <ConfirmModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onConfirm={handleLogout}
                title="Confirm Logout"
                message="Are you sure you want to logout? You will need to login again to access your account."
                confirmLabel="Logout"
                type="danger"
                isLoading={isLoading}
            />
        </aside>
    );
};

export default Sidebar;
