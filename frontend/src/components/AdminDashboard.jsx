import React, { useState, useEffect } from 'react';
import { Users, FileText, Activity, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/stats');
                setStats(res.data);
            } catch {
                setError('Failed to load admin stats. Make sure you are logged in as Admin.');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="flex items-center gap-3 text-indigo-400">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            Loading admin panel…
        </div>
    );

    if (error) return (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-2xl text-sm">{error}</div>
    );

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-rose-500/15 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-rose-400" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-white">Admin Analytics</h2>
                    <p className="text-xs text-slate-500">Platform-wide statistics</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="card-dark rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
                    <div className="h-12 w-12 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                        <Users className="h-6 w-6 text-indigo-400" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">Total Users</p>
                    <p className="text-4xl font-bold text-white">{stats.totalUsers}</p>
                    <div className="flex gap-3 text-xs text-slate-500 pt-1 border-t border-white/5 w-full justify-center">
                        <span>Students: <strong className="text-slate-300">{stats.totalStudents}</strong></span>
                        <span>Researchers: <strong className="text-slate-300">{stats.totalResearchers}</strong></span>
                    </div>
                </div>

                <div className="card-dark rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
                    <div className="h-12 w-12 rounded-xl bg-blue-500/15 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-blue-400" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">Papers Uploaded</p>
                    <p className="text-4xl font-bold text-white">{stats.totalPapers}</p>
                </div>

                <div className="card-dark rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
                    <div className="h-12 w-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                        <Activity className="h-6 w-6 text-emerald-400" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">System Health</p>
                    <p className="text-xl font-bold text-emerald-400 mt-2">{stats.systemHealth}</p>
                </div>

                <div className="card-dark rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
                    <div className="h-12 w-12 rounded-xl bg-purple-500/15 flex items-center justify-center">
                        <ShieldCheck className="h-6 w-6 text-purple-400" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">AI Confidence Avg</p>
                    <p className="text-4xl font-bold text-white">{stats.aiConfidenceAvg}<span className="text-sm text-slate-500 font-normal">%</span></p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
