import React, { useState, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SUBJECTS } from './constants';
import type { Subject, HistoryItem, ResponseMode, AspectRatio } from './types';
import { getHomeworkHelp, generateArtImage } from './services/geminiService';
import { SparklesIcon, SendIcon, ClockIcon, TrashIcon, LightningIcon, BrainIcon } from './components/Icons';

const SubjectSelector: React.FC<{ selectedSubject: Subject; onSelect: (subject: Subject) => void }> = ({ selectedSubject, onSelect }) => {
    const colorClasses: { [key: string]: string } = {
        blue: 'border-blue-500 bg-blue-500 text-white',
        green: 'border-green-500 bg-green-500 text-white',
        amber: 'border-amber-500 bg-amber-500 text-white',
        red: 'border-red-500 bg-red-500 text-white',
        purple: 'border-purple-500 bg-purple-500 text-white',
        pink: 'border-pink-500 bg-pink-500 text-white',
    };

    return (
        <div>
            <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Select a Subject</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3">
                {SUBJECTS.map((subject) => (
                    <button
                        key={subject.name}
                        onClick={() => onSelect(subject)}
                        className={`p-3 rounded-lg border-2 flex flex-col items-center justify-center space-y-2 transition-all duration-200 shadow-sm hover:shadow-md
                        ${selectedSubject.name === subject.name
                                ? colorClasses[subject.color]
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                    >
                        <subject.icon className={`w-7 h-7 ${selectedSubject.name !== subject.name ? 'text-slate-500 dark:text-slate-400' : ''}`} />
                        <span className={`text-sm font-medium ${selectedSubject.name !== subject.name ? 'text-slate-700 dark:text-slate-200' : ''}`}>{subject.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const AnswerDisplay: React.FC<{ answer: string; isLoading: boolean; error: string | null; isImage: boolean; }> = ({ answer, isLoading, error, isImage }) => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <p className="mt-4 text-slate-500 dark:text-slate-400">Generating a professional answer for you...</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">This may take a moment.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full p-4">
                <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg" role="alert">
                    <strong className="font-bold">Oops! </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            </div>
        );
    }

    if (!answer) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <SparklesIcon className="w-16 h-16 text-slate-300 dark:text-slate-600" />
                <h3 className="mt-4 text-lg font-medium text-slate-800 dark:text-slate-200">Your AI-powered answer will appear here.</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Select a subject, type your question, and let our AI tutor help you out!</p>
            </div>
        );
    }

    if (isImage) {
        return (
            <div className="flex items-center justify-center h-full p-4 bg-slate-100 dark:bg-slate-900/50">
                <img src={answer} alt="Generated artwork" className="max-w-full max-h-full object-contain rounded-lg shadow-md" />
            </div>
        );
    }

    return (
        <div className="prose prose-slate dark:prose-invert max-w-none h-full overflow-y-auto p-4 sm:p-6">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
        </div>
    );
};


const HistoryList: React.FC<{
    history: HistoryItem[];
    onSelect: (item: HistoryItem) => void;
    onClear: () => void;
}> = ({ history, onSelect, onClear }) => {

    const iconColorClasses: { [key: string]: string } = {
        blue: 'text-blue-500',
        green: 'text-green-500',
        amber: 'text-amber-500',
        red: 'text-red-500',
        purple: 'text-purple-500',
        pink: 'text-pink-500',
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center">
                    <ClockIcon className="w-5 h-5 mr-2" />
                    History
                </h2>
                {history.length > 0 && (
                     <button
                        onClick={onClear}
                        className="text-xs font-medium text-red-500 hover:text-red-700 dark:hover:text-red-400 flex items-center transition-colors"
                        aria-label="Clear history"
                    >
                        <TrashIcon className="w-4 h-4 mr-1" />
                        Clear All
                    </button>
                )}
            </div>
             {history.length === 0 ? (
                <div className="text-center text-sm text-slate-400 dark:text-slate-500 p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                    Your past questions will appear here.
                </div>
            ) : (
                <div className="space-y-2 max-h-[calc(100vh-800px)] min-h-[100px] overflow-y-auto pr-2 -mr-2">
                    {history.map(item => (
                        <button
                            key={item.id}
                            onClick={() => onSelect(item)}
                            className="w-full text-left p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <div className="flex items-start space-x-3">
                               <div className="flex-shrink-0 pt-0.5">
                                 <item.subject.icon className={`w-5 h-5 ${iconColorClasses[item.subject.color]}`} />
                               </div>
                               <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{item.question}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{new Date(item.timestamp).toLocaleDateString()}</p>
                               </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};


export default function App() {
    const [selectedSubject, setSelectedSubject] = useState<Subject>(SUBJECTS[0]);
    const [question, setQuestion] = useState<string>('');
    const [answer, setAnswer] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    
    const [isAnswerImage, setIsAnswerImage] = useState(false);
    const [responseMode, setResponseMode] = useState<ResponseMode>('deep');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('homeworkHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (e) {
            console.error("Failed to parse history from localStorage", e);
            localStorage.removeItem('homeworkHistory');
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('homeworkHistory', JSON.stringify(history));
    }, [history]);

    const handleClearHistory = useCallback(() => {
        if (window.confirm("Are you sure you want to clear all history? This action cannot be undone.")) {
            setHistory([]);
        }
    }, []);

    useEffect(() => {
        const handleGlobalKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c') {
                if (history.length > 0) {
                    e.preventDefault();
                    handleClearHistory();
                }
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [history.length, handleClearHistory]);

    const handleSubmit = useCallback(async () => {
        if (!question.trim()) {
            setError("Please enter a question before submitting.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setAnswer('');
        
        const isArt = selectedSubject.name === 'Art';
        setIsAnswerImage(isArt);

        const result = isArt
            ? await generateArtImage(question, aspectRatio)
            : await getHomeworkHelp(question, selectedSubject.name, responseMode);
        
        if (result.startsWith('An error occurred')) {
            setError(result);
            setAnswer('');
        } else {
            setAnswer(result);
            setError(null);
            const newHistoryItem: HistoryItem = {
                id: Date.now().toString(),
                question,
                answer: result,
                subject: selectedSubject,
                timestamp: Date.now(),
                isImage: isArt,
                ...(isArt ? { aspectRatio } : { mode: responseMode })
            };
            setHistory(prevHistory => [newHistoryItem, ...prevHistory]);
        }

        setIsLoading(false);

    }, [question, selectedSubject, responseMode, aspectRatio]);

    const handleSelectHistoryItem = (item: HistoryItem) => {
        setSelectedSubject(item.subject);
        setQuestion(item.question);
        setAnswer(item.answer);
        setError(null);
        setIsAnswerImage(item.isImage);
        if (item.isImage && item.aspectRatio) {
            setAspectRatio(item.aspectRatio);
        }
        if (!item.isImage && item.mode) {
            setResponseMode(item.mode);
        }
    };

    const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            if (!isLoading && question.trim()) {
                handleSubmit();
            }
        }
    };

    const isArtMode = selectedSubject.name === 'Art';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans">
            <header className="bg-white dark:bg-slate-800/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700/50 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-2">
                           <SparklesIcon className="h-8 w-8 text-blue-500"/>
                           <h1 className="text-xl font-bold tracking-tight">AI Homework Helper</h1>
                        </div>
                    </div>
                </div>
            </header>
            
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <SubjectSelector selectedSubject={selectedSubject} onSelect={setSelectedSubject} />
                        
                        {isArtMode ? (
                            <div>
                                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Aspect Ratio</h2>
                                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                                    {(['1:1', '16:9', '9:16'] as AspectRatio[]).map(ratio => (
                                        <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${aspectRatio === ratio ? 'bg-blue-600 text-white shadow' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                                            {ratio}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Response Mode</h2>
                                <div className="flex space-x-2 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                                    <button onClick={() => setResponseMode('quick')} className={`w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${responseMode === 'quick' ? 'bg-blue-600 text-white shadow' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                                        <LightningIcon className="w-4 h-4" /> <span>Quick</span>
                                    </button>
                                    <button onClick={() => setResponseMode('deep')} className={`w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${responseMode === 'deep' ? 'bg-blue-600 text-white shadow' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                                        <BrainIcon className="w-4 h-4" /> <span>Deep Thinking</span>
                                    </button>
                                </div>
                            </div>
                        )}
                        
                        <div>
                             <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">{isArtMode ? 'Enter your art prompt' : 'Enter your question'}</h2>
                             <div className="relative">
                                <textarea
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    onKeyDown={handleTextareaKeyDown}
                                    placeholder={isArtMode ? `e.g., "A surrealist painting of a cat playing a piano on the moon"` : `e.g., "What is the Pythagorean theorem?" for ${selectedSubject.name}...`}
                                    className="w-full h-40 p-4 border-2 border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 resize-none"
                                    disabled={isLoading}
                                />
                                <button
                                    onClick={handleSubmit}
                                    disabled={isLoading || !question.trim()}
                                    className="absolute bottom-3 right-3 flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full transition-all duration-200 shadow-md hover:bg-blue-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
                                    aria-label="Get Answer"
                                >
                                    <SendIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        <HistoryList history={history} onSelect={handleSelectHistoryItem} onClear={handleClearHistory} />
                    </div>

                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 h-[80vh]">
                           <AnswerDisplay answer={answer} isLoading={isLoading} error={error} isImage={isAnswerImage}/>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
