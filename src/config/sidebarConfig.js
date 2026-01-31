import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    Globe,
    FileText,
    MapPin,
    Settings
} from 'lucide-react';

export const sidebarConfig = [
    {
        title: 'Dashboard',
        icon: LayoutDashboard,
        path: '/',
        privilegeId: 'dashboard', // Usually dashboard is accessible to all or has a specific ID
    },
    {
        title: 'Admins',
        icon: Users,
        path: '/admins',
        privilegeId: '697dfafd4b22d03f09f6ff74',
    },
    {
        title: 'Admin Types',
        icon: ShieldCheck,
        path: '/admin-types',
        privilegeId: '697dfafd4b22d03f09f6ff7c',
    },
    {
        title: 'Users',
        icon: Users, // Using Users icon for Users as well, can be changed
        path: '/users',
        privilegeId: '697dfafd4b22d03f09f6ff7f',
    },
    {
        title: 'Countries',
        icon: Globe,
        path: '/countries',
        privilegeId: '697dfafd4b22d03f09f6ff88',
    },
    {
        title: 'Cities',
        icon: MapPin,
        path: '/cities',
        privilegeId: '697dfafd4b22d03f09f6ff89', // Assuming an ID for cities, user mentioned 9 in sample
    },
    {
        title: 'User Logs',
        icon: FileText,
        path: '/logs',
        privilegeId: '697dfafd4b22d03f09f6ff82',
    },
    {
        title: 'Settings',
        icon: Settings,
        path: '/settings',
        privilegeId: '697dfafd4b22d03f09f6ff85',
    }
];
