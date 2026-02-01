import React, { lazy } from "react";
import { Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "../components/shared/ProtectedRoute";

// Fallback AuthLayout component
const AuthLayout = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Outlet />
    </div>
);

// Lazy load components
const MainLayout = lazy(() => import("../components/layout/MainLayout"));
const Login = lazy(() => import("../pages/Login"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Unauthorized = lazy(() => import("../pages/Unauthorized"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Admins = lazy(() => import("../pages/Admins"));
const AdminTypes = lazy(() => import("../pages/AdminTypes"));
const Countries = lazy(() => import("../pages/Countries"));
const Logs = lazy(() => import("../pages/Logs"));
const Users = lazy(() => import("../pages/Users"));
const Rooms = lazy(() => import("../pages/rooms/Rooms"));
const SingleRoom = lazy(() => import("../pages/rooms/SingleRoom"));

// Helper function to check access
const hasAccess = (privileges, id, accessType = 'access_read') => {
    return privileges && privileges[id] && privileges[id][accessType] === 1;
};

// Helper function to create protected routes conditionally
const createProtectedRoute = (condition, route) => {
    return condition ? route : null;
};

export function generateRoutes(privileges, userType) {
    console.log("Generating routes with privileges:", privileges);

    const isSuperAdmin = userType?.toLowerCase()?.replace(' ', '') === 'superadmin';

    const canAccess = (id) => {
        if (isSuperAdmin) return true;
        return hasAccess(privileges, id, "access_read");
    };

    return [
        {
            path: "/",
            element: (
                <ProtectedRoute>
                    <Navigate to="/dashboard" replace />
                </ProtectedRoute>
            ),
            index: true,
        },
        {
            path: "/",
            element: (
                <ProtectedRoute>
                    <MainLayout />
                </ProtectedRoute>
            ),
            children: [
                // Dashboard route (usually accessible to all authenticated users or has specific ID)
                {
                    path: "dashboard",
                    element: <Dashboard />,
                },

                // Admins route
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff74"), {
                    path: "admins",
                    element: <Admins />,
                }),

                // Admin Types route
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff7c"), {
                    path: "admin-types",
                    element: <AdminTypes />,
                }),

                // User Management route
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff7f"), {
                    path: "users",
                    element: <Users />,
                }),

                // Countries route
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff88"), {
                    path: "countries",
                    element: <Countries />,
                }),

                // Rooms route
                createProtectedRoute(canAccess("697f79b9be141e51aa44a400"), {
                    path: "rooms",
                    element: <Rooms />,
                }),
                createProtectedRoute(canAccess("697f79b9be141e51aa44a400"), {
                    path: "rooms/:id",
                    element: <SingleRoom />,
                }),

                // Logs route
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff82"), {
                    path: "logs",
                    element: <Logs />,
                }),

                // Settings route (example ID from login response)
                createProtectedRoute(canAccess("697dfafd4b22d03f09f6ff85"), {
                    path: "settings",
                    element: <div>Settings Page</div>, // Assuming a settings page
                }),

            ].filter((route) => route !== null),
        },
        {
            path: "/auth",
            element: <AuthLayout />,
            children: [
                {
                    path: "login",
                    element: <Login />,
                },
            ],
        },
        {
            path: "/unauthorized",
            element: <Unauthorized />,
        },
        {
            path: "*",
            element: (
                <ProtectedRoute>
                    <NotFound />
                </ProtectedRoute>
            ),
        },
    ];
}

export default generateRoutes;
