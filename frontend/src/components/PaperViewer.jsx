import React, { useState } from 'react';
import { BookOpen, BrainCircuit, BarChart, Layers, MessageSquare, GraduationCap, Tag } from 'lucide-react';
import ChatPanel from './ChatPanel';
import Flashcards from './Flashcards';

const TABS = [
    { id: 'analysis', label: 'Analysis', icon: BarChart },
    { id: 'chat',     label: 'Chat with AI', icon: MessageSquare },
    { id: 'flashcards', label: 'Flashcards', icon: GraduationCap },
];

const difficultyColor = {
    Advanced:     'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Intermediate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Beginner:     'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const PaperViewer = ({ paper }) => {
    const [activeTab, setActiveTab] = useState('analysis');

    if (!paper) {
        return (
            <div className="flex flex-col items-center justify-center h-full card-dark rounded-2xl border-2 border-dashed border-white/10 p-12 text-center">
                <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4">
                    <BookOpen className="h-8 w-8 text-indigo-500/50" />
                </div>
                <h3 className="text-base font-semibold text-slate-400">No Paper Selected</h3>
                <p className="text-sm text-slate-600 mt-2 max-w-xs">Upload a paper or select one from your library to view its AI analysis.</p>
            </div>
        );
    }

    return (
        <div className="card-dark rounded-2xl overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-white/5" style={{ background: 'linear-gradient(135deg, #1a1f3a 0%, #0f1729 100%)' }}>
                <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-bold text-white leading-tight line-clamp-2">{paper.title}</h2>
                        <p className="mt-1.5 text-slate-400 text-xs">{paper.authors} · {paper.publicationYear}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${difficultyColor[paper.readingDifficulty] || 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                            {paper.readingDifficulty}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <BrainCircuit className="h-3.5 w-3.5" />
                            <span>Complexity {paper.complexityScore}/10</span>
                        </div>
                    </div>
                </div>

                {/* Tab bar */}
                <div className="flex mt-5 gap-1 p-1 bg-black/30 rounded-xl w-fit">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
                                activeTab === id
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                            }`}
                        >
                            <Icon className="h-3.5 w-3.5" />
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6" style={{ background: '#0B1120' }}>
                {activeTab === 'analysis' && (
                    <div className="space-y-6">
                        {/* Short summary */}
                        <div className="card-dark rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="h-6 w-6 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                                    <BarChart className="h-3.5 w-3.5 text-indigo-400" />
                                </div>
                                <h3 className="text-sm font-semibold text-white">Short Summary</h3>
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed">{paper.shortSummary}</p>
                        </div>

                        {/* Topics */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="h-6 w-6 rounded-lg bg-purple-500/15 flex items-center justify-center">
                                    <Tag className="h-3.5 w-3.5 text-purple-400" />
                                </div>
                                <h3 className="text-sm font-semibold text-white">Key Topics</h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {paper.topics.split(',').map((topic, i) => (
                                    <span key={i} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                                        {topic.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Detailed summary */}
                        <div className="card-dark rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="h-6 w-6 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                                    <Layers className="h-3.5 w-3.5 text-emerald-400" />
                                </div>
                                <h3 className="text-sm font-semibold text-white">Detailed Analysis</h3>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed">{paper.detailedSummary}</p>
                        </div>

                        {/* Abstract */}
                        {paper.abstract && (
                            <div className="rounded-xl p-5 bg-gradient-to-br from-indigo-600/10 to-purple-600/5 border border-indigo-500/15">
                                <h3 className="text-sm font-semibold text-indigo-300 mb-2">Abstract</h3>
                                <p className="text-slate-400 text-sm leading-relaxed line-clamp-6">{paper.abstract}</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'chat' && <ChatPanel paperId={paper.id} />}
                {activeTab === 'flashcards' && <Flashcards paperId={paper.id} />}
            </div>
        </div>
    );
};

export default PaperViewer;
