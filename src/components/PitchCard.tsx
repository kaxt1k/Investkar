import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, IndianRupee, BarChart3, Rocket, MessageSquare, User, Bookmark, Eye, ThumbsUp, Users } from 'lucide-react';
import { Startup } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency, cn } from '../lib/utils';

interface PitchCardProps {
  startup: Startup;
  className?: string;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onViewProfile?: () => void;
  isVentureOfMonth?: boolean;
}

export const PitchCard: React.FC<PitchCardProps> = ({ startup, className, isSaved, onToggleSave, onViewProfile, isVentureOfMonth }) => {
  const { user } = useAuth();
  const handleUpvote = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/startups/${startup.id}/upvote`, { method: 'POST' });
    } catch (err) {
      console.error("Upvote failed", err);
    }
  };

  const handleMessageFounder = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/deal-rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startupId: startup.id,
          investorId: user?.uid || 'anonymous',
          founderId: startup.founderId,
        }),
      });
      if (res.ok) {
        window.dispatchEvent(new CustomEvent('navigate-to-deals'));
      }
    } catch (err) {
      console.error("Failed to start deal", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "clean-card group flex flex-col relative overflow-hidden",
        className
      )}
      id={`pitch-card-${startup.id}`}
    >
      <div className="p-8 flex-grow">
        <div className="absolute top-6 right-8 flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleSave?.(); }}
            className={cn(
              "p-2 rounded-lg border transition-all",
              isSaved 
                ? "bg-emerald-500 border-emerald-500 text-white" 
                : "bg-white border-brand-border text-brand-text-muted hover:border-brand-primary hover:text-brand-primary"
            )}
          >
            <Bookmark className={cn("w-3.5 h-3.5", isSaved && "fill-current")} />
          </button>
          
          {isVentureOfMonth && (
            <div className="bg-amber-100/80 backdrop-blur-sm text-amber-900 text-[9px] font-black px-3 py-1.5 rounded-full border border-amber-200 flex items-center gap-1.5 shadow-sm">
               <TrendingUp className="w-3 h-3 text-amber-600" /> VENTURE OF THE MONTH
            </div>
          )}

          <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-bold px-3 py-1.5 rounded-full border border-brand-primary/20">
            94% Match
          </span>
        </div>

        <div className="flex gap-5 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-brand-border flex items-center justify-center text-brand-primary font-bold text-xl shadow-sm group-hover:bg-white transition-colors relative">
            {startup.companyName.charAt(0)}
            
            {/* Shark Meter Interest Badge */}
            <div className="absolute -bottom-2 -right-2 bg-amber-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border-2 border-white shadow-sm flex items-center gap-1">
              <TrendingUp className="w-2 h-2" /> {startup.upvotes}
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-brand-text-main leading-tight group-hover:text-brand-primary transition-colors">
              {startup.companyName}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-xs font-bold text-brand-primary uppercase tracking-widest leading-none">
                {startup.industry}
              </p>
              <div className="flex items-center gap-2 border-l border-brand-border pl-3">
                <div className="flex items-center gap-1 text-[10px] text-brand-text-muted font-bold">
                  <Eye className="w-3 h-3" /> {startup.viewCount}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-brand-text-muted font-bold">
                  <Users className="w-3 h-3" /> {startup.shortlistCount}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-brand-text-muted text-sm leading-relaxed line-clamp-3 mb-8">
          {startup.pitch}
        </p>

        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-brand-border">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand-text-muted mb-1.5">Ask</span>
            <span className="text-sm font-bold text-brand-text-main">{formatCurrency(startup.ask)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand-text-muted mb-1.5">Stage</span>
            <span className="text-sm font-bold text-brand-text-main">{startup.fundingStage.replace('_', ' ')}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand-text-muted mb-1.5">Valuation</span>
            <span className="text-sm font-bold text-brand-text-main">{formatCurrency(startup.valuation)}</span>
          </div>
        </div>
      </div>

      <div className="px-8 pb-8 pt-2 flex gap-3">
        <button 
          onClick={handleMessageFounder}
          className="btn-primary flex-grow text-xs font-bold py-3.5 flex items-center justify-center gap-2 group/btn"
        >
          <MessageSquare className="w-4 h-4 transition-transform group-hover/btn:scale-110" /> 
          Open Negotiations
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onViewProfile?.(); }}
          className="bg-white border border-brand-border text-brand-text-main px-6 py-3.5 rounded-xl hover:bg-gray-50 transition-all text-xs font-bold flex items-center gap-2"
        >
           <User className="w-4 h-4" />
           View Profile
        </button>
      </div>
    </motion.div>
  );
};
