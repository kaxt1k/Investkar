import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, Play, Pause, DollarSign, MessageSquare, TrendingUp, Info } from 'lucide-react';
import { Startup } from '../types';
import { formatCurrency, cn } from '../lib/utils';

interface PitchPulseProps {
  startups: Startup[];
  onNegotiate: (startup: Startup) => void;
  onViewDetails: (startup: Startup) => void;
}

export const PitchPulse: React.FC<PitchPulseProps> = ({ startups, onNegotiate, onViewDetails }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const currentStartup = startups[currentIndex];

  useEffect(() => {
    setVideoError(false);
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play().catch(() => setIsPlaying(false));
      else videoRef.current.pause();
    }
  }, [isPlaying, currentIndex, currentStartup?.id]);

  if (!currentStartup) {
    return (
      <div className="relative w-full h-[calc(100vh-180px)] bg-black/5 rounded-[32px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-brand-text-muted">
           <div className="w-12 h-12 border-2 border-brand-border border-t-brand-primary rounded-full animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest">Warming up the feed...</p>
        </div>
      </div>
    );
  }

  // Logic to find a video from gallery if videoUrl is missing
  const galleryVideo = currentStartup.mediaGallery?.find(m => m.type === 'VIDEO')?.url;
  const videoUrl = currentStartup.videoUrl || galleryVideo || "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % startups.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + startups.length) % startups.length);
  };

  return (
    <div className="relative w-full h-[calc(100vh-180px)] bg-black rounded-[32px] overflow-hidden shadow-2xl">
      {/* Video Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-gray-900"
        >
          {!videoError ? (
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-cover"
              loop
              muted
              playsInline
              onError={() => setVideoError(true)}
              onClick={() => setIsPlaying(!isPlaying)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/40 p-10 text-center">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                 <Info className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-white">Preview unavailable</h3>
              <p className="text-sm">The founder has not uploaded a vertical pitch yet.</p>
            </div>
          )}
          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />
        </motion.div>
      </AnimatePresence>

      {/* Startup Info Overlay */}
      <div className="absolute bottom-10 left-10 right-28 text-white">
        <motion.div
          key={`info-${currentIndex}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-xl border border-white/30">
              {currentStartup.companyName.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{currentStartup.companyName}</h2>
              <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest">{currentStartup.industry}</p>
            </div>
          </div>
          <p className="text-white/80 line-clamp-2 text-sm leading-relaxed max-w-lg">
            {currentStartup.pitch}
          </p>
          <div className="flex gap-4 pt-2">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest">Ask</span>
              <span className="font-bold">{formatCurrency(currentStartup.ask)}</span>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest">Valuation</span>
              <span className="font-bold">{formatCurrency(currentStartup.valuation)}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Side Actions */}
      <div className="absolute right-6 bottom-10 flex flex-col gap-6 items-center">
        <button 
          onClick={() => onNegotiate(currentStartup)}
          className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg transition-transform active:scale-90"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
        <button 
          onClick={() => onViewDetails(currentStartup)}
          className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 text-white flex items-center justify-center border border-white/20 shadow-lg transition-transform active:scale-90"
        >
          <Info className="w-6 h-6" />
        </button>
        
        <div className="flex flex-col gap-2 mt-4">
          <button 
            onClick={handlePrev}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors"
          >
            <ChevronUp className="w-6 h-6" />
          </button>
          <button 
            onClick={handleNext}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors"
          >
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Play/Pause Indicator (Hidden when playing) */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-20 h-20 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-sm animate-pulse">
            <Play className="w-10 h-10 text-white fill-current" />
          </div>
        </div>
      )}

      {/* Scroll Progress */}
      <div className="absolute right-0 top-0 bottom-0 w-1 flex flex-col">
        {startups.map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "flex-grow transition-all duration-300",
              i === currentIndex ? "bg-emerald-500" : "bg-white/10"
            )}
          />
        ))}
      </div>
    </div>
  );
};
