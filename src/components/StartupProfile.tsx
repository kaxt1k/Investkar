import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Image as ImageIcon, Briefcase, TrendingUp, IndianRupee, Calendar, MapPin, ExternalLink, Info } from 'lucide-react';
import { Startup, StartupMedia } from '../types';
import { formatCurrency, cn } from '../lib/utils';

interface StartupProfileProps {
  startup: Startup;
  onClose: () => void;
  isOwner?: boolean;
}

export const StartupProfile: React.FC<StartupProfileProps> = ({ startup, onClose, isOwner }) => {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [mediaError, setMediaError] = useState<Record<number, boolean>>({});

  const handleMediaError = (index: number) => {
    setMediaError(prev => ({ ...prev, [index]: true }));
  };

  if (!startup) return null;

  const media = startup.mediaGallery || [];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: 20, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.95 }}
        className="bg-brand-bg w-full max-w-6xl max-h-full overflow-y-auto rounded-[32px] shadow-2xl relative flex flex-col md:flex-row"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-10 p-2 bg-white/80 backdrop-blur rounded-full border border-brand-border text-brand-text-muted hover:text-brand-text-main transition-colors shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Media Section */}
        <div className="md:w-3/5 bg-black flex flex-col">
          <div className="flex-grow flex items-center justify-center p-4 min-h-[400px]">
            {media.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeMediaIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  {media[activeMediaIndex].type === 'IMAGE' ? (
                    <img 
                      src={media[activeMediaIndex].url} 
                      alt={media[activeMediaIndex].title} 
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-[600px] object-contain rounded-xl shadow-lg"
                      onError={() => handleMediaError(activeMediaIndex)}
                    />
                  ) : (
                    !mediaError[activeMediaIndex] ? (
                      <video 
                        src={media[activeMediaIndex].url}
                        controls
                        autoPlay
                        muted
                        playsInline
                        className="max-w-full max-h-[600px] rounded-xl shadow-lg"
                        onError={() => handleMediaError(activeMediaIndex)}
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-white/50">
                        <Info className="w-12 h-12" />
                        <p className="text-sm font-bold uppercase tracking-widest">Unable to load media</p>
                      </div>
                    )
                  )}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="text-white/20 flex flex-col items-center gap-4">
                <ImageIcon className="w-20 h-20" />
                <p className="text-sm font-bold uppercase tracking-widest">No Media Uploaded</p>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {media.length > 1 && (
            <div className="p-4 bg-black/20 backdrop-blur-sm border-t border-white/5 flex gap-2 overflow-x-auto">
              {media.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveMediaIndex(idx)}
                  className={cn(
                    "w-16 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer",
                    activeMediaIndex === idx ? "border-brand-primary scale-105" : "border-transparent opacity-50 hover:opacity-100"
                  )}
                >
                  {item.type === 'IMAGE' ? (
                    <img src={item.url} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center text-white">
                      <Play className="w-4 h-4" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="md:w-2/5 p-8 md:p-12 overflow-y-auto bg-white">
          <div className="mb-10">
            <div className="flex items-center gap-2 text-brand-primary font-bold text-[10px] uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
              {startup.industry}
            </div>
            <h1 className="text-4xl font-bold text-brand-text-main mb-4 tracking-tight">{startup.companyName}</h1>
            <p className="text-brand-text-muted leading-relaxed text-lg">
              {startup.pitch}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-12">
            <div className="p-4 rounded-2xl bg-gray-50 border border-brand-border">
              <p className="text-[10px] font-bold text-brand-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <IndianRupee className="w-3 h-3" /> Funding Ask
              </p>
              <p className="text-2xl font-bold text-brand-text-main">{formatCurrency(startup.ask)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-brand-border">
              <p className="text-[10px] font-bold text-brand-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <TrendingUp className="w-3 h-3" /> Valuation
              </p>
              <p className="text-2xl font-bold text-brand-text-main">{formatCurrency(startup.valuation)}</p>
            </div>
          </div>

          <div className="space-y-8 mb-12">
            <div>
              <h3 className="text-xs font-bold text-brand-text-main uppercase tracking-widest mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-primary" /> Key Financials
              </h3>
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100">
                <p className="text-emerald-700 font-medium leading-relaxed">
                  {startup.financials}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-xs font-bold text-brand-text-main uppercase tracking-widest mb-2 flex items-center gap-2">
                   Stage
                </h3>
                <p className="text-brand-text-muted font-bold">{startup.fundingStage.replace('_', ' ')}</p>
              </div>
              <div>
                <h3 className="text-xs font-bold text-brand-text-main uppercase tracking-widest mb-2 flex items-center gap-2">
                   Joined
                </h3>
                <p className="text-brand-text-muted font-bold">{new Date(startup.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
             <button 
                onClick={() => window.dispatchEvent(new CustomEvent('navigate-to-deals'))}
                className="btn-primary flex-grow py-4 text-sm font-bold shadow-lg shadow-emerald-700/20"
             >
                Connect with {startup.companyName}
             </button>
             {isOwner && (
               <button className="p-4 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors">
                  <ExternalLink className="w-5 h-5" />
               </button>
             )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
