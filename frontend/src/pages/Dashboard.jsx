import React, { useState, useEffect } from 'react';
import { FileUp, LogOut, Library, BarChart2, Scale, ShieldCheck, Sparkles, ChevronRight } from 'lucide-react';
import PaperUpload from '../components/PaperUpload';
import PaperViewer from '../components/PaperViewer';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import AdminDashboard from '../components/AdminDashboard';
import ComparePapers from '../components/ComparePapers';
import api from '../services/api';

const NAV_ITEMS = [
    { id: 'upload',    label: 'Upload Paper',    icon: FileUp },
    { id: 'viewer',    label: 'My Library',      icon: Library },
    { id: 'analytics', label: 'Analytics',       icon: BarChart2 },
    { id: 'compare',   label: 'Compare Papers',  icon: Scale },
];

const Dashboard = () => {
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');
    const [activeTab, setActiveTab] = useState('upload');
    const [papers, setPapers] = useState([]);
    const [activePaper, setActivePaper] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => { fetchPapers(); }, []);

    const fetchPapers = async () => {
        try {
            const res = await api.get('/papers');
            setPapers(res.data);
            if (res.data.length > 0 && !activePaper) setActivePaper(res.data[0]);
        } catch (error) {
            console.error('Error fetching papers:', error);
        }
    };

    const handleUploadSuccess = (newPaper) => {
        setPapers([newPaper, ...papers]);
        setActivePaper(newPaper);
        setActiveTab('viewer');
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    const tabLabel = {
        upload: 'Upload Paper',
        viewer: 'My Library',
        analytics: 'Analytics',
        compare: 'Compare Papers',
        admin: 'Admin Panel',
    }[activeTab];

    return (
        <div className="flex h-screen bg-slate-950 font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: '#0F172A', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                {/* Logo */}
                <div className="p-6 flex items-center space-x-3">
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <p className="text-white font-bold text-base tracking-tight leading-none">PaperMind</p>
                        <p className="text-slate-500 text-xs mt-0.5">Knowledge Platform</p>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-2 space-y-1">
                    {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                        const active = activeTab === id;
                        return (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                                    active
                                        ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                }`}
                            >
                                <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                                    active ? 'bg-indigo-500/20' : 'bg-white/5 group-hover:bg-white/10'
                                }`}>
                                    <Icon className={`h-4 w-4 ${active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                                </div>
                                <span className="flex-1 text-left">{label}</span>
                                {active && <ChevronRight className="h-4 w-4 text-indigo-400" />}
                            </button>
                        );
                    })}

                    {role === 'ADMIN' && (
                        <button
                            onClick={() => setActiveTab('admin')}
                            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 mt-2 group ${
                                activeTab === 'admin'
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    : 'text-slate-500 hover:text-rose-300 hover:bg-rose-500/10'
                            }`}
                        >
                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                activeTab === 'admin' ? 'bg-rose-500/20' : 'bg-white/5'
                            }`}>
                                <ShieldCheck className={`h-4 w-4 ${activeTab === 'admin' ? 'text-rose-400' : 'text-slate-500'}`} />
                            </div>
                            <span className="flex-1 text-left">Admin Panel</span>
                            {activeTab === 'admin' && <ChevronRight className="h-4 w-4 text-rose-400" />}
                        </button>
                    )}
                </nav>

                {/* Papers count pill */}
                <div className="mx-3 mb-3 glass rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500 font-medium">Papers</p>
                        <p className="text-white font-bold text-lg leading-none mt-0.5">{papers.length}</p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                        <Library className="h-5 w-5 text-indigo-400" />
                    </div>
                </div>

                {/* User + Logout */}
                <div className="p-3 border-t border-white/5">
                    <div className="flex items-center space-x-3 px-3 py-2 mb-2">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                            {username?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{username}</p>
                            <p className="text-xs text-slate-500 truncate">{role?.charAt(0) + role?.slice(1).toLowerCase()}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-150 border border-transparent hover:border-rose-500/20"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top bar */}
                <header className="flex-shrink-0 h-14 flex items-center px-8 justify-between" style={{ background: '#0F172A', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center space-x-3">
                        <h2 className="text-base font-semibold text-white">{tabLabel}</h2>
                        <span className="hidden sm:block text-xs text-slate-600">•</span>
                        <span className="hidden sm:block text-xs text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="hidden sm:flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>All services running</span>
                        </span>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6" style={{ background: '#0B1120' }}>
                    {activeTab === 'upload' && (
                        <div className="max-w-2xl mx-auto mt-6">
                            <PaperUpload onUploadSuccess={handleUploadSuccess} />
                        </div>
                    )}

                    {activeTab === 'viewer' && (
                        <div className="flex gap-5 h-full">
                            <div className="w-72 flex-shrink-0 card-dark rounded-2xl overflow-hidden flex flex-col">
                                <div className="px-5 py-4 border-b border-white/5">
                                    <h3 className="text-sm font-semibold text-white">Library</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">{papers.length} paper{papers.length !== 1 ? 's' : ''}</p>
                                </div>
                                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                                    {papers.map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => setActivePaper(p)}
                                            className={`w-full text-left p-3 rounded-xl transition-all duration-150 border ${
                                                activePaper?.id === p.id
                                                    ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300'
                                                    : 'border-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200'
                                            }`}
                                        >
                                            <p className={`text-xs font-semibold line-clamp-2 leading-snug mb-2 ${activePaper?.id === p.id ? 'text-indigo-200' : 'text-slate-300'}`}>{p.title}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-slate-500">{p.publicationYear}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                                                    activePaper?.id === p.id
                                                        ? 'bg-indigo-500/20 text-indigo-300'
                                                        : 'bg-white/5 text-slate-500'
                                                }`}>{p.complexityScore}/10</span>
                                            </div>
                                        </button>
                                    ))}
                                    {papers.length === 0 && (
                                        <div className="flex flex-col items-center justify-center h-40 text-center">
                                            <Library className="h-8 w-8 text-slate-700 mb-2" />
                                            <p className="text-xs text-slate-600">No papers yet.<br />Upload one to get started.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex-1 min-w-0" style={{ height: 'calc(100vh - 7rem)' }}>
                                <PaperViewer paper={activePaper} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'analytics' && <AnalyticsDashboard />}
                    {activeTab === 'compare' && (
                        <div className="max-w-4xl mx-auto">
                            <ComparePapers papers={papers} />
                        </div>
                    )}
                    {activeTab === 'admin' && role === 'ADMIN' && <AdminDashboard />}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
