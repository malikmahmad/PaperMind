import React, { useState, useEffect } from 'react';
import { BarChart2, Brain, FileText, Layers, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4'];

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
    <div className="card-dark rounded-2xl p-5 flex items-center gap-4">
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
            <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-2xl font-bold text-white mt-0.5 leading-none">{value}{sub && <span className="text-sm text-slate-500 font-normal ml-1">{sub}</span>}</p>
        </div>
    </div>
);

const AnalyticsDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAnalytics(); }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await api.get('/analytics');
            setAnalytics(res.data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="flex items-center gap-3 text-indigo-400">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Loading analytics…
                </div>
            </div>
        );
    }

    if (!analytics || analytics.totalPapers === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 card-dark rounded-2xl border-2 border-dashed border-white/8 text-center p-12">
                <BarChart2 className="h-12 w-12 text-slate-700 mb-3" />
                <h3 className="text-base font-semibold text-slate-500">No Analytics Available</h3>
                <p className="text-sm text-slate-600 mt-1">Upload some research papers first to generate insights.</p>
            </div>
        );
    }

    const topicData = Object.keys(analytics.topicDistribution).map((key) => ({
        name: key, value: analytics.topicDistribution[key],
    }));
    const trendsData = Object.keys(analytics.uploadTrends).map((key) => ({
        name: key, papers: analytics.uploadTrends[key],
    }));

    const tooltipStyle = {
        backgroundColor: '#1E293B',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '12px',
        color: '#e2e8f0',
    };

    return (
        <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FileText}  label="Total Papers"    value={analytics.totalPapers}    color="bg-indigo-500/15 text-indigo-400" />
                <StatCard icon={Layers}    label="Summaries"       value={analytics.totalSummaries} color="bg-emerald-500/15 text-emerald-400" />
                <StatCard icon={TrendingUp} label="Top Topic"      value={analytics.topTopic}       color="bg-amber-500/15 text-amber-400" />
                <StatCard icon={Brain}     label="Avg Complexity"  value={analytics.averageComplexity} sub="/10" color="bg-purple-500/15 text-purple-400" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card-dark rounded-2xl p-6" style={{ height: 380 }}>
                    <h3 className="text-sm font-semibold text-white mb-4">Topic Distribution</h3>
                    <ResponsiveContainer width="100%" height="88%">
                        <PieChart>
                            <Pie data={topicData} cx="50%" cy="45%" innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value">
                                {topicData.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="card-dark rounded-2xl p-6" style={{ height: 380 }}>
                    <h3 className="text-sm font-semibold text-white mb-4">Upload Trends</h3>
                    <ResponsiveContainer width="100%" height="88%">
                        <LineChart data={trendsData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Line type="monotone" dataKey="papers" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366F1', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
