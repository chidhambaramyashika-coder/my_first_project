
import React from 'react';
import { LoveNote } from '../types';

interface NotificationToastProps {
  message: string;
  category: LoveNote['category'];
  onClose: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ message, category, onClose }) => {
  const theme = {
    romantic: {
      gradient: 'from-rose-500 via-pink-500 to-rose-600',
      heartColor: 'text-rose-200/30',
      badge: 'bg-white/20',
    },
    friendly: {
      gradient: 'from-amber-400 via-orange-400 to-amber-500',
      heartColor: 'text-amber-100/30',
      badge: 'bg-white/20',
    },
    supportive: {
      gradient: 'from-sky-400 via-indigo-400 to-blue-500',
      heartColor: 'text-sky-100/30',
      badge: 'bg-white/20',
    },
    motivation: {
      gradient: 'from-emerald-400 via-teal-400 to-emerald-600',
      heartColor: 'text-emerald-100/30',
      badge: 'bg-white/20',
    },
    affection: {
      gradient: 'from-pink-400 via-rose-400 to-pink-500',
      heartColor: 'text-pink-100/30',
      badge: 'bg-white/20',
    }
  }[category];

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-md animate-toast-in">
      <div className={`relative overflow-hidden bg-gradient-to-r ${theme.gradient} shadow-[0_20px_60px_rgba(244,63,94,0.3)] rounded-[2rem] p-5 flex items-center space-x-4 border-2 border-white/40`}>
        
        {/* Heart Pattern Overlay */}
        <div className={`absolute inset-0 opacity-20 pointer-events-none flex flex-wrap gap-4 p-2 ${theme.heartColor}`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <svg key={i} className="w-6 h-6 transform rotate-12" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ))}
        </div>

        {/* Heart Icon with Pulsing Effect */}
        <div className="relative flex-shrink-0 w-16 h-16 flex items-center justify-center">
          <svg className="absolute inset-0 text-white/40 animate-heartbeat scale-125" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <div className="z-10 text-3xl drop-shadow-lg">
            {category === 'romantic' ? '❤️' : category === 'friendly' ? '😊' : category === 'supportive' ? '🫂' : category === 'motivation' ? '✨' : '💝'}
          </div>
        </div>
        
        <div className="flex-1 z-10">
          <div className="flex items-center space-x-2 mb-1">
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] text-white ${theme.badge} px-2.5 py-1 rounded-full border border-white/30 backdrop-blur-sm`}>
              {category}
            </span>
          </div>
          <p className="text-white font-cursive text-2xl leading-tight drop-shadow-md">
            "{message}"
          </p>
        </div>

        <button 
          onClick={onClose} 
          className="z-10 flex-shrink-0 bg-white/10 hover:bg-white/30 text-white p-2.5 rounded-full transition-all active:scale-90 border border-white/20 shadow-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;
