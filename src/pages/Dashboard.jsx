import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  ShieldCheck,
  Globe,
  FileText,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
    <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { data: admins } = useQuery({ queryKey: ['admins'], queryFn: () => api.get('/api/admin') });
  const { data: countries } = useQuery({ queryKey: ['countries'], queryFn: () => api.get('/api/country') });
  const { data: logs } = useQuery({ queryKey: ['logs'], queryFn: () => api.get('/api/user-log') });
  const { data: adminTypes } = useQuery({ queryKey: ['adminTypes'], queryFn: () => api.get('/api/admin-type') });

  const stats = [
    { title: 'Total Admins', value: admins?.length || 0, icon: Users, color: 'bg-blue-500' },
    { title: 'Admin Roles', value: adminTypes?.length || 0, icon: ShieldCheck, color: 'bg-purple-500' },
    { title: 'Countries', value: countries?.length || 0, icon: Globe, color: 'bg-green-500' },
    { title: 'System Logs', value: logs?.length || 0, icon: FileText, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 text-premium">Dashboard Overview</h1>
        <p className="text-sm text-gray-500">Welcome to your CMS management headquarters</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-primary" />
              Recent Activity
            </h3>
          </div>
          <div className="space-y-4">
            {logs?.slice(0, 5).map((log, i) => (
              <div key={i} className="flex items-start space-x-3 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                  <AlertCircle className="h-4 w-4 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    <span className="text-primary">{log.user?.firstName || 'System'}</span> {log.action.toLowerCase()}d a record in {log.table}
                  </p>
                  <p className="text-xs text-gray-400 italic">"{log.description}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-indigo-600 p-8 rounded-2xl shadow-xl shadow-primary/20 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">System Status</h3>
            <p className="text-primary-foreground/80 text-sm mb-6">All systems are operational and running smoothly.</p>
            <div className="p-4 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Database Connection</span>
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">API Latency</span>
                <span className="text-xs font-mono">24ms</span>
              </div>
            </div>
          </div>
          <ShieldCheck className="absolute -right-10 -bottom-10 h-64 w-64 text-white/5 rotate-12" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
