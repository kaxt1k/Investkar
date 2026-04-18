import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Lightbulb } from 'lucide-react';
import { Idea, UserRole } from '../types';
import { cn } from '../lib/utils';

interface StoryBarProps {
  userId: string;
  userName: string;
  userRole: UserRole;
}

export const StoryBar: React.FC<StoryBarProps> = ({ userId, userName, userRole }) => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newIdea, setNewIdea] = useState('');
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);

  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    const res = await fetch('/api/ideas');
    const data = await res.json();
    setIdeas(data);
  };

  const handlePostIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdea.trim()) return;

    await fetch('/api/ideas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorId: userId,
        authorName: userName,
        content: newIdea,
        role: userRole
      }),
    });

    setNewIdea('');
    setShowModal(false);
    fetchIdeas();
  };

  return (
    <div className="mb-10">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-lg font-bold text-brand-text-main flex items-center gap-2">
           <Lightbulb className="w-5 h-5 text-amber-500" />
           Idea Stories
        </h2>
        <span className="text-xs text-brand-text-muted bg-gray-100 px-2 py-0.5 rounded-full font-medium">Recent thoughts</span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {/* Post Idea Button */}
        <button 
          onClick={() => setShowModal(true)}
          className="flex-shrink-0 flex flex-col items-center gap-2 group"
        >
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-brand-border flex items-center justify-center group-hover:border-brand-primary group-hover:bg-brand-primary/5 transition-all">
            <Plus className="w-6 h-6 text-brand-text-muted group-hover:text-brand-primary" />
          </div>
          <span className="text-[10px] font-bold text-brand-text-muted uppercase tracking-wider">Post Idea</span>
        </button>

        {/* Idea Stories */}
        {ideas.map((idea) => (
          <button 
            key={idea.id}
            onClick={() => setSelectedIdea(idea)}
            className="flex-shrink-0 flex flex-col items-center gap-2"
          >
            <div className={cn(
              "w-16 h-16 rounded-full border-2 p-0.5 flex items-center justify-center transition-all hover:scale-105 active:scale-95",
              idea.role === 'INVESTOR' ? "border-brand-primary" : "border-amber-500"
            )}>
              <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-brand-text-main font-bold text-lg border border-white">
                {idea.authorName.charAt(0)}
              </div>
            </div>
            <span className="text-[10px] font-bold text-brand-text-main truncate w-16 text-center">{idea.authorName}</span>
          </button>
        ))}
      </div>

      {/* Post Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] w-full max-w-md p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-brand-text-main">Post a New Idea</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X /></button>
              </div>
              <form onSubmit={handlePostIdea}>
                <textarea 
                  value={newIdea}
                  onChange={(e) => setNewIdea(e.target.value)}
                  placeholder="Share a vision, a question, or a new product direction..."
                  className="w-full h-32 bg-gray-50 border border-brand-border rounded-2xl p-4 text-sm focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 mb-6 resize-none"
                  autoFocus
                />
                <button 
                  type="submit"
                  disabled={!newIdea.trim()}
                  className="w-full py-4 bg-brand-text-main text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  Share to Stories
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* View Modal */}
        {selectedIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedIdea(null)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn(
                "w-full max-w-md rounded-[32px] p-10 text-center relative",
                selectedIdea.role === 'INVESTOR' ? "bg-brand-primary text-white" : "bg-amber-500 text-white"
              )}
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedIdea(null)} 
                className="absolute top-6 right-6 text-white/60 hover:text-white"
              ><X /></button>
              
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold mx-auto mb-6 border-2 border-white/30 shadow-lg">
                {selectedIdea.authorName.charAt(0)}
              </div>
              
              <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-2">{selectedIdea.authorName} shared:</p>
              <h3 className="text-2xl font-bold leading-tight mb-8">"{selectedIdea.content}"</h3>
              
              <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-white/50 uppercase tracking-widest">
                <Lightbulb className="w-3 h-3" />
                Posted {new Date(selectedIdea.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
