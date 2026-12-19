import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import api from '../services/api';

// Render **bold**, *italic*, \n newlines, and --- dividers from AI replies
const FormattedMessage = ({ text }) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|---|\n)/g);
    return (
        <span>
            {parts.map((part, i) => {
                if (part === '---') return <hr key={i} className="border-white/10 my-2" />;
                if (part === '\n')  return <br key={i} />;
                if (part.startsWith('**') && part.endsWith('**'))
                    return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
                if (part.startsWith('*') && part.endsWith('*'))
                    return <em key={i} className="text-slate-200 italic">{part.slice(1, -1)}</em>;
                return <span key={i}>{part}</span>;
            })}
        </span>
    );
};

const ChatPanel = ({ paperId }) => {
    const [messages, setMessages] = useState([
        { role: 'bot', text: "Hi! I'm your PaperMind Assistant. Ask me anything â€” about this paper, a concept, or any topic you're curious about." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const endRef = useRef(null);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;
        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setLoading(true);
        try {
            const res = await api.post('/papers/chat', { message: userMsg, paperId });
            setMessages(prev => [...prev, { role: 'bot', text: res.data.reply }]);
        } catch {
            setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I couldn't reach the AI service." }]);
        } finally {
            setLoading(false);
        }
    };

    // Suggested prompts
    const suggestions = [
        'What are the findings?',
        'Explain the methodology',
        'What dataset was used?',
        'What is this paper about?',
    ];

    const sendSuggestion = (s) => {
        if (loading) return;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: s }]);
        setLoading(true);
        api.post('/papers/chat', { message: s, paperId })
            .then(res => setMessages(prev => [...prev, { role: 'bot', text: res.data.reply }]))
            .catch(() => setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I couldn't reach the AI service." }]))
            .finally(() => setLoading(false));
    };

    return (
        <div className="flex flex-col h-full rounded-xl overflow-hidden border border-white/5" style={{ background: '#0F172A' }}>
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5 bg-indigo-600/10 flex-shrink-0">
                <div className="h-8 w-8 rounded-xl bg-indigo-600/30 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-indigo-300" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-white">PaperMind Assistant</p>
                    <p className="text-xs text-slate-500">Paper Â· Concepts Â· General knowledge</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-end gap-2.5 max-w-[88%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                                msg.role === 'user'
                                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                                    : 'bg-indigo-500/20 border border-indigo-500/20'
                            }`}>
                                {msg.role === 'user'
                                    ? <User className="h-4 w-4 text-white" />
                                    : <Bot className="h-4 w-4 text-indigo-400" />
                                }
                            </div>
                            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                msg.role === 'user'
                                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-sm'
                                    : 'bg-white/5 border border-white/5 text-slate-300 rounded-bl-sm'
                            }`}>
                                <FormattedMessage text={msg.text} />
                            </div>
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="flex items-end gap-2.5">
                            <div className="h-7 w-7 rounded-full bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                                <Bot className="h-4 w-4 text-indigo-400" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white/5 border border-white/5 flex items-center gap-2 text-slate-400 text-sm">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Thinking...
                            </div>
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            {/* Suggestion chips â€” only show if only the welcome message is there */}
            {messages.length === 1 && (
                <div className="px-4 pb-3 flex flex-wrap gap-2 flex-shrink-0">
                    {suggestions.map(s => (
                        <button
                            key={s}
                            onClick={() => sendSuggestion(s)}
                            className="text-xs px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                        >
                            {s}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-white/5 flex-shrink-0">
                <form onSubmit={handleSend} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything â€” paper, concepts, or general knowledge..."
                        className="input-dark flex-1 px-4 py-2.5 rounded-xl text-sm"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                    >
                        <Send className="h-4 w-4 text-white" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatPanel;

