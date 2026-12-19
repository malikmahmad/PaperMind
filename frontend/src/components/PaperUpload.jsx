import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import api from '../services/api';

const PaperUpload = ({ onUploadSuccess }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true);
        else if (e.type === 'dragleave') setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) validateAndSetFile(e.dataTransfer.files[0]);
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) validateAndSetFile(e.target.files[0]);
    };

    const validateAndSetFile = (selectedFile) => {
        setError('');
        if (selectedFile.type !== 'application/pdf') { setError('Only PDF files are supported.'); return; }
        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setError('');
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await api.post('/papers/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            onUploadSuccess(response.data);
            setFile(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h3 className="text-2xl font-bold text-white">Upload Research Paper</h3>
                <p className="text-slate-400 mt-1 text-sm">Our local AI will extract topics, generate summaries, and build flashcards automatically.</p>
            </div>

            {/* Drop zone */}
            <div
                onClick={() => document.getElementById('fileUpload').click()}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative w-full h-56 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                    isDragging
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : file
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-white/10 bg-white/3 hover:border-indigo-500/50 hover:bg-indigo-500/5'
                }`}
            >
                {/* Glow on drag */}
                {isDragging && (
                    <div className="absolute inset-0 rounded-2xl bg-indigo-500/5 backdrop-blur-sm" />
                )}

                {file ? (
                    <div className="flex flex-col items-center text-center px-6 relative z-10">
                        <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 flex items-center justify-center mb-3">
                            <FileText className="h-7 w-7 text-emerald-400" />
                        </div>
                        <p className="font-semibold text-white text-sm">{file.name}</p>
                        <p className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF</p>
                        <span className="mt-3 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">Ready to analyze</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center px-6 relative z-10">
                        <div className="h-14 w-14 rounded-2xl bg-indigo-500/15 flex items-center justify-center mb-3">
                            <UploadCloud className={`h-7 w-7 ${isDragging ? 'text-indigo-400' : 'text-slate-500'}`} />
                        </div>
                        <p className="text-sm font-semibold text-slate-300">Drop your PDF here</p>
                        <p className="text-xs text-slate-500 mt-1">or <span className="text-indigo-400 font-medium">click to browse</span></p>
                        <p className="text-xs text-slate-600 mt-3">PDF files only · Max 50 MB</p>
                    </div>
                )}
                <input type="file" id="fileUpload" className="hidden" accept="application/pdf" onChange={handleChange} />
            </div>

            {error && (
                <div className="flex items-center space-x-3 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
                    <span className="flex-shrink-0 h-5 w-5 rounded-full bg-red-500/20 flex items-center justify-center text-xs font-bold">!</span>
                    <span>{error}</span>
                </div>
            )}

            <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-500/20"
            >
                {uploading ? (
                    <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Analyzing with AI...
                    </>
                ) : (
                    <>
                        <Sparkles className="h-5 w-5" />
                        Upload &amp; Analyze
                    </>
                )}
            </button>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 justify-center">
                {['AI Summary', 'Topic Extraction', 'Flashcards', 'Chat Interface'].map((f) => (
                    <span key={f} className="text-xs text-slate-500 bg-white/4 border border-white/6 px-3 py-1.5 rounded-full">
                        ✦ {f}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default PaperUpload;
