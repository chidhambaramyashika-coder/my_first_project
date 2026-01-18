
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LoveNote } from './types';
import HeartBackground from './components/HeartBackground';
import NotificationToast from './components/NotificationToast';
import { generateLoveNote } from './services/geminiService';

const App: React.FC = () => {
  const [notes, setNotes] = useState<LoveNote[]>([]);
  const [currentNote, setCurrentNote] = useState<LoveNote | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'history'>('home');
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Subtle, heartwarming chime sound using Web Audio API
  const playHeartfeltChime = useCallback(() => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Soft sine wave for a gentle feel
      oscillator.type = 'sine';
      // Harmonic frequencies for a "magical" chime effect
      oscillator.frequency.setValueAtTime(659.25, now); // E5
      oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1); // Slide up to A5

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05); // Gentle attack
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5); // Long, soft decay

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(now);
      oscillator.stop(now + 1.5);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }, []);

  const fetchNewNote = useCallback(async (category: LoveNote['category']) => {
    if (isGenerating) return;
    setIsGenerating(true);
    const text = await generateLoveNote(category);
    const newNote: LoveNote = {
      id: Date.now().toString(),
      text,
      category,
      timestamp: new Date(),
    };
    
    setNotes(prev => [newNote, ...prev]);
    setCurrentNote(newNote);
    setShowNotification(true);
    setIsGenerating(false);
    
    // Trigger the heartwarming chime sound
    playHeartfeltChime();
    
    // Auto-hide notification after some time
    setTimeout(() => setShowNotification(false), 8000);
  }, [isGenerating, playHeartfeltChime]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNewNote('friendly');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const categories: { id: LoveNote['category']; label: string; icon: string; color: string }[] = [
    { id: 'romantic', label: 'Romantic', icon: '❤️', color: 'from-rose-500 to-pink-600' },
    { id: 'friendly', label: 'Friendly', icon: '😊', color: 'from-amber-400 to-yellow-500' },
    { id: 'supportive', label: 'Supportive', icon: '🛡️', color: 'from-sky-400 to-blue-500' },
    { id: 'motivation', label: 'Motivation', icon: '🚀', color: 'from-emerald-400 to-teal-500' },
  ];

  const getCategoryColor = (cat: LoveNote['category']) => {
    switch(cat) {
      case 'romantic': return 'text-rose-600 bg-rose-50';
      case 'friendly': return 'text-amber-600 bg-amber-50';
      case 'supportive': return 'text-sky-600 bg-sky-50';
      case 'motivation': return 'text-emerald-600 bg-emerald-50';
      case 'affection': return 'text-pink-600 bg-pink-50';
      default: return 'text-rose-600 bg-rose-50';
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center p-4 md:p-8">
      <HeartBackground />

      {showNotification && currentNote && (
        <NotificationToast 
          message={currentNote.text} 
          category={currentNote.category}
          onClose={() => setShowNotification(false)} 
        />
      )}

      {/* Persistent Quick Affection Button */}
      <div className="fixed top-4 right-4 z-30">
        <button
          onClick={() => fetchNewNote('affection')}
          disabled={isGenerating}
          className="group relative flex items-center justify-center w-12 h-12 bg-white/60 backdrop-blur-md rounded-full shadow-lg border border-white/80 transition-all hover:scale-110 active:scale-95 disabled:opacity-50"
          title="Send Affection"
        >
          <span className="text-xl group-hover:animate-heartbeat">💖</span>
          <span className="absolute -bottom-6 right-0 whitespace-nowrap text-[8px] font-black uppercase tracking-widest text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Send Affection
          </span>
        </button>
      </div>

      <header className="z-10 text-center mt-8 mb-6">
        <h1 className="text-4xl md:text-5xl font-cursive text-rose-600 mb-1">
          Heartfelt
        </h1>
        <p className="text-rose-400 font-medium text-sm">A whisper of love, whenever you need it.</p>
      </header>

      <main className="z-10 w-full max-w-lg bg-white/40 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-2xl border border-white/60 flex-1 flex flex-col mb-24">
        
        <div className="flex space-x-2 mb-8 bg-white/40 p-1.5 rounded-2xl border border-white/20">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'home' ? 'bg-rose-500 text-white shadow-lg' : 'text-rose-400 hover:bg-white/50'}`}
          >
            Today's Vibe
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-rose-500 text-white shadow-lg' : 'text-rose-400 hover:bg-white/50'}`}
          >
            Memories ({notes.length})
          </button>
        </div>

        {activeTab === 'home' ? (
          <div className="flex-1 flex flex-col space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* Display Current Note Card */}
            <div className="relative group w-full text-center px-6 py-10 bg-white/80 rounded-[2rem] shadow-xl border border-rose-50 flex flex-col items-center justify-center min-h-[200px]">
              {isGenerating ? (
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-10 h-10 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin"></div>
                  <p className="text-rose-400 animate-pulse font-medium text-xs tracking-wide uppercase">Picking the perfect words...</p>
                </div>
              ) : currentNote ? (
                <div className="space-y-4">
                  <span className={`inline-block px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${getCategoryColor(currentNote.category)}`}>
                    {currentNote.category}
                  </span>
                  <p className="text-2xl md:text-3xl font-cursive text-gray-800 leading-snug px-2">
                    "{currentNote.text}"
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center opacity-60">
                  <div className="text-5xl mb-4">✨</div>
                  <p className="text-rose-400 italic">Select a vibe below to begin...</p>
                </div>
              )}
            </div>

            {/* Special "Hug" Trigger */}
            <button
              onClick={() => fetchNewNote('affection')}
              disabled={isGenerating}
              className="w-full flex items-center justify-center space-x-3 py-5 bg-gradient-to-r from-pink-400 via-rose-400 to-pink-500 rounded-[2rem] text-white shadow-lg hover:shadow-rose-200 hover:-translate-y-1 transition-all active:scale-95 disabled:opacity-50 group border border-white/30"
            >
              <span className="text-3xl group-hover:scale-125 transition-transform animate-heartbeat">🫂</span>
              <div className="text-left">
                <p className="font-black text-lg leading-none">Virtual Hug</p>
                <p className="text-[10px] opacity-80 uppercase tracking-widest font-bold">Immediate Warmth</p>
              </div>
            </button>

            {/* Vibe Selection Grid */}
            <div className="space-y-3">
              <h3 className="text-center text-[10px] font-black text-rose-300 uppercase tracking-[0.2em]">Choose your mood</h3>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => fetchNewNote(cat.id)}
                    disabled={isGenerating}
                    className={`flex items-center space-x-3 p-4 bg-gradient-to-br ${cat.color} rounded-2xl text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all active:scale-95 disabled:opacity-50 group`}
                  >
                    <span className="text-2xl group-hover:scale-125 transition-transform">{cat.icon}</span>
                    <span className="font-bold text-sm">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar animate-in slide-in-from-right duration-300">
            {notes.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-rose-300 py-20">
                <div className="text-6xl mb-4 opacity-20 text-rose-500">📥</div>
                <p className="font-medium">No saved whispers yet.</p>
              </div>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="bg-white/80 p-5 rounded-2xl shadow-sm border border-rose-50 hover:shadow-md transition-all">
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded shadow-sm ${getCategoryColor(note.category)}`}>
                      {note.category}
                    </span>
                    <span className="text-10px text-gray-400 font-medium">
                      {note.timestamp.toLocaleDateString()} at {note.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-gray-700 font-medium leading-relaxed italic">"{note.text}"</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Heart-Themed Status Bar */}
      <footer className="z-20 fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-sm px-4">
         <div className="bg-gradient-to-r from-rose-50 to-pink-50 backdrop-blur-xl rounded-full px-8 py-4 shadow-[0_10px_40px_rgba(244,63,94,0.15)] border border-white/60 flex items-center justify-center space-x-4 ring-1 ring-rose-100">
           <svg className="w-5 h-5 text-rose-500 animate-heartbeat filter drop-shadow-[0_0_5px_rgba(244,63,94,0.4)]" fill="currentColor" viewBox="0 0 24 24">
             <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
           </svg>
           <span className="text-[11px] font-black text-rose-600 uppercase tracking-[0.3em] text-center">Connected Heart to Heart</span>
           <svg className="w-5 h-5 text-rose-500 animate-heartbeat delay-700 filter drop-shadow-[0_0_5px_rgba(244,63,94,0.4)]" fill="currentColor" viewBox="0 0 24 24">
             <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
           </svg>
         </div>
      </footer>
    </div>
  );
};

export default App;
