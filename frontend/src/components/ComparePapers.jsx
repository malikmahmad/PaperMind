import React, { useState } from 'react';
import { Scale, Loader2, ArrowLeftRight } from 'lucide-react';
import api from '../services/api';

const ComparePapers = ({ papers }) => {
    const [paper1Id, setPaper1Id] = useState('');
    const [paper2Id, setPaper2Id] = useState('');
    const [comparison, setComparison] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleCompare = async () => {
        if (!paper1Id || !paper2Id || paper1Id === paper2Id) return;
        setLoading(true);
        const p1 = papers.find(p => p.id === parseInt(paper1Id));
        const p2 = papers.find(p => p.id === parseInt(paper2Id));
        try {
            const res = await api.post('/papers/compare', {
                paper1_title: p1.title,
                paper2_title: p2.title,
            });
            setComparison(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (papers.length < 2) {
        return (
            <div className="flex flex-col items-center justify-center h-64 card-dark rounded-2xl border-2 border-dashed border-white/8 text-center p-12">
                <Scale className="h-12 w-12 text-slate-700 mb-3" />
                <h3 className="text-base font-semibold text-slate-500">Not Enough Papers</h3>
                <p className="text-sm text-slate-600 mt-1">Upload at least 2 papers to use the comparison feature.</p>
            </div>
        );
    }

    const selectClass = "w-full px-4 py-3 rounded-xl text-sm bg-slate-900 border border-white/8 text-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all";

    return (
        <div className="card-dark rounded-2xl p-7 space-y-7">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                    <Scale className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                    <h2 className="text-base font-bold text-white">Compare Papers</h2>
                    <p className="text-xs text-slate-500">AI-powered side-by-side analysis</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">First Paper</label>
                    <select className={selectClass} value={paper1Id} onChange={(e) => setPaper1Id(e.target.value)}>
                        <option value="">Select a paper…</option>
                        {papers.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Second Paper</label>
                    <select className={selectClass} value={paper2Id} onChange={(e) => setPaper2Id(e.target.value)}>
                        <option value="">Select a paper…</option>
                        {papers.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                </div>
            </div>

            <button
                onClick={handleCompare}
                disabled={!paper1Id || !paper2Id || paper1Id === paper2Id || loading}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
            >
                {loading
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Comparing…</>
                    : <><ArrowLeftRight className="h-4 w-4" /> Compare with AI</>
                }
            </button>

            {comparison && (
                <div className="space-y-5 pt-2">
                    {/* Similarity score */}
                    <div className="flex items-center justify-between p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">AI Similarity Score</p>
                            <p className="text-xs text-slate-500 mt-1">How closely related these papers are</p>
                        </div>
                        <div className="h-16 w-16 rounded-full bg-indigo-600/20 border-2 border-indigo-500/40 flex items-center justify-center">
                            <span className="text-xl font-bold text-indigo-300">{comparison.similarityScore}%</span>
                        </div>
                    </div>

                    {/* Detail cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="card-dark rounded-xl p-5 border border-white/5">
                            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Methodology Differences</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">{comparison.methodologyDifferences}</p>
                        </div>
                        <div className="card-dark rounded-xl p-5 border border-white/5">
                            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Results Comparison</h3>
                            <p className="text-slate-300 text-sm leading-relaxed">{comparison.resultsComparison}</p>
                        </div>
                    </div>

                    {/* Conclusion */}
                    <div className="rounded-xl p-5" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.1) 100%)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        <h3 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">AI Conclusion</h3>
                        <p className="text-slate-300 text-sm leading-relaxed">{comparison.conclusion}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComparePapers;
