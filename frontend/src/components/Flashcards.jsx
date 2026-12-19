import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, GraduationCap } from 'lucide-react';
import api from '../services/api';

const Flashcards = ({ paperId }) => {
    const [flashcards, setFlashcards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    useEffect(() => {
        const fetchFlashcards = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/papers/${paperId}/flashcards`);
                setFlashcards(res.data);
            } catch (error) {
                console.error('Error fetching flashcards', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFlashcards();
    }, [paperId]);

    const handleNext = () => {
        setIsFlipped(false);
        setTimeout(() => setCurrentIndex((prev) => (prev + 1) % flashcards.length), 150);
    };

    const handlePrev = () => {
        setIsFlipped(false);
        setTimeout(() => setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length), 150);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-3" />
                <p className="text-sm text-slate-400">Generating flashcards with AI…</p>
            </div>
        );
    }

    if (flashcards.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <GraduationCap className="h-10 w-10 text-slate-700 mb-3" />
                <p className="text-sm text-slate-500">No flashcards could be generated for this paper.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center py-6 max-w-xl mx-auto select-none">
            <div className="mb-6 text-center">
                <h3 className="text-base font-bold text-white">Study Flashcards</h3>
                <p className="text-xs text-slate-500 mt-1">Click the card to reveal the answer</p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-1.5 mb-6">
                {flashcards.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all duration-200 ${i === currentIndex ? 'w-6 bg-indigo-500' : 'w-1.5 bg-white/10'}`} />
                ))}
            </div>

            {/* Card */}
            <div
                className="relative w-full h-72 cursor-pointer perspective-1000"
                onClick={() => setIsFlipped(!isFlipped)}
            >
                <div className={`w-full h-full transition-transform duration-500 preserve-3d relative ${isFlipped ? 'rotate-y-180' : ''}`}>
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden card-dark rounded-2xl p-8 flex flex-col items-center justify-center border border-indigo-500/10">
                        <span className="absolute top-4 left-4 text-xs font-bold text-indigo-400 bg-indigo-500/15 px-2.5 py-1 rounded-lg">Question</span>
                        <span className="absolute top-4 right-4 text-xs text-slate-600">{currentIndex + 1}/{flashcards.length}</span>
                        <p className="text-white text-base font-medium text-center leading-relaxed mt-2">{flashcards[currentIndex].front}</p>
                        <span className="absolute bottom-4 text-xs text-slate-600 flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" /> Click to flip
                        </span>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl p-8 flex flex-col items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }}
                    >
                        <span className="absolute top-4 left-4 text-xs font-bold text-indigo-200 bg-white/10 px-2.5 py-1 rounded-lg">Answer</span>
                        <p className="text-white text-sm font-medium text-center leading-relaxed mt-2">{flashcards[currentIndex].back}</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6 mt-8">
                <button
                    onClick={handlePrev}
                    className="h-11 w-11 rounded-full bg-white/5 border border-white/8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-medium text-slate-500">
                    {currentIndex + 1} <span className="text-slate-700">/</span> {flashcards.length}
                </span>
                <button
                    onClick={handleNext}
                    className="h-11 w-11 rounded-full bg-white/5 border border-white/8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                    <ChevronRight className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

export default Flashcards;
