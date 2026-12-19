import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { BookOpen, FlaskConical, ShieldAlert, LogIn, Sparkles, Brain, FileSearch, MessageSquare } from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Summarization', desc: 'Get instant short and detailed summaries powered by local NLP.' },
  { icon: FileSearch, title: 'Topic Extraction', desc: 'Automatically discover key research topics from any PDF.' },
  { icon: MessageSquare, title: 'Chat with Papers', desc: 'Ask questions and get answers directly from your documents.' },
  { icon: BookOpen, title: 'Smart Flashcards', desc: 'Auto-generate study cards from key concepts in your papers.' },
];

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('STUDENT');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/auth/login', { username, password, role });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);
            localStorage.setItem('username', res.data.username);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen auth-bg flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
                {/* Decorative blobs */}
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600 rounded-full opacity-10 blur-3xl floating" />
                <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-purple-600 rounded-full opacity-10 blur-3xl floating-delay-2" />
                <div className="absolute top-2/3 left-1/3 w-32 h-32 bg-emerald-500 rounded-full opacity-10 blur-3xl floating-delay-1" />

                <div className="relative z-10">
                    <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white tracking-tight">PaperMind</span>
                    </div>
                </div>

                <div className="relative z-10 space-y-4">
                    <h1 className="text-5xl font-bold text-white leading-tight">
                        Your AI-powered<br />
                        <span className="gradient-text">Research Assistant</span>
                    </h1>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                        Upload any research paper and instantly get summaries, flashcards, topic maps, and AI chat — all running locally, no subscriptions needed.
                    </p>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-4">
                    {features.map(({ icon: Icon, title, desc }) => (
                        <div key={title} className="glass rounded-2xl p-4 space-y-2">
                            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                                <Icon className="h-4 w-4 text-indigo-400" />
                            </div>
                            <p className="text-sm font-semibold text-white">{title}</p>
                            <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-16">
                <div className="w-full max-w-md space-y-8">
                    {/* Mobile logo */}
                    <div className="flex lg:hidden items-center space-x-3 mb-2">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white">PaperMind</span>
                    </div>

                    <div>
                        <h2 className="text-3xl font-bold text-white">Welcome back</h2>
                        <p className="mt-2 text-slate-400">Sign in to your research workspace</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        {error && (
                            <div className="flex items-center space-x-3 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
                                <span className="flex-shrink-0 h-5 w-5 rounded-full bg-red-500/20 flex items-center justify-center text-xs font-bold">!</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-300">Username</label>
                            <input
                                type="text"
                                required
                                placeholder="Enter your username"
                                className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-300">Password</label>
                            <input
                                type="password"
                                required
                                placeholder="Enter your password"
                                className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-slate-300">Sign in as</label>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { key: 'STUDENT', label: 'Student', icon: BookOpen, color: 'indigo' },
                                    { key: 'RESEARCHER', label: 'Researcher', icon: FlaskConical, color: 'purple' },
                                    { key: 'ADMIN', label: 'Admin', icon: ShieldAlert, color: 'rose' },
                                ].map(({ key, label, icon: Icon, color }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setRole(key)}
                                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
                                            role === key
                                                ? color === 'indigo'
                                                    ? 'bg-indigo-500/15 border-indigo-500 text-indigo-300 shadow-lg shadow-indigo-500/10'
                                                    : color === 'purple'
                                                    ? 'bg-purple-500/15 border-purple-500 text-purple-300 shadow-lg shadow-purple-500/10'
                                                    : 'bg-rose-500/15 border-rose-500 text-rose-300 shadow-lg shadow-rose-500/10'
                                                : 'border-white/5 text-slate-500 hover:border-white/15 hover:text-slate-400'
                                        }`}
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span className="text-xs font-semibold">{label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-500/20 glow-primary"
                        >
                            {loading ? (
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                </svg>
                            ) : (
                                <LogIn className="h-5 w-5" />
                            )}
                            {loading ? 'Signing in...' : `Sign in as ${role.charAt(0) + role.slice(1).toLowerCase()}`}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-500">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                            Create one free
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
