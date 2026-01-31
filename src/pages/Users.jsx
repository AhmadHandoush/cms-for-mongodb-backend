import React from 'react';
import { Users as UsersIcon } from 'lucide-react';

const Users = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                <div className="mx-auto h-16 w-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
                    <UsersIcon className="h-8 w-8 text-blue-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">User Management Coming Soon</h3>
                <p>This feature is currently under development.</p>
            </div>
        </div>
    );
};

export default Users;
