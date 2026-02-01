import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Bell, User, Moon, Sun } from 'lucide-react';
import { cn } from '../../utils/utils';

const Navbar = ({ sidebarOpen }) => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <header
            className={cn(
                "fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 px-8 backdrop-blur-md transition-all duration-300",
                sidebarOpen ? "left-64" : "left-20"
            )}
        >
            <div className="flex-1">
                {/* Search removed */}
            </div>

            <div className="flex items-center space-x-4">
                <button
                    onClick={toggleTheme}
                    className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all"
                    aria-label="Toggle theme"
                >
                    {theme === 'dark' ? (
                        <Sun className="h-5 w-5" />
                    ) : (
                        <Moon className="h-5 w-5" />
                    )}
                </button>
                <button className="relative rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all">
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive border-2 border-background"></span>
                </button>

                <div className="flex items-center space-x-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-foreground">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs font-medium text-muted-foreground capitalize">{user?.type?.name || 'Admin'}</p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border-2 border-background shadow-sm overflow-hidden">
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
