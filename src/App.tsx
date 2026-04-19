import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  LayoutDashboard,
  Search,
  MessageSquare,
  Briefcase,
  Settings,
  Bell,
  IndianRupee,
  Bookmark,
  Shield,
  PlusCircle,
  LogIn
} from 'lucide-react';
import { Startup, UserRole } from './types';
import { useAuth } from './contexts/AuthContext';
import { AuthModal } from './components/AuthModal';
import { PitchCard } from './components/PitchCard';
import { SearchBar } from './components/SearchBar';
import { PitchForm } from './components/PitchForm';
import { DealRoomSection } from './components/DealRoom';
import { StoryBar } from './components/StoryBar';
import { StartupProfile } from './components/StartupProfile';
import { PitchPulse } from './components/PitchPulse';
import { InvestorPulse } from './components/InvestorPulse';
import { cn } from './lib/utils';

export default function App() {
  const { user, userProfile, signOut, updateRole, loading: authLoading } = useAuth();
  const [startups, setStartups] = useState<Startup[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'DISCOVER' | 'DASHBOARD' | 'FOUNDER_DASHBOARD' | 'DEAL_ROOM' | 'PITCH_PULSE'>('DISCOVER');
  const [showPitchForm, setShowPitchForm] = useState(false);
  const [selectedStartupId, setSelectedStartupId] = useState<string | null>(null);

  const userRole = userProfile?.role as UserRole | undefined;

  useEffect(() => {
    if (userProfile) {
      // Re-route to correct dashboard based on role if just logged in
      if (userRole === 'FOUNDER') setView('FOUNDER_DASHBOARD');
      else setView('DISCOVER');
    }
  }, [userProfile]);

  useEffect(() => {
    if (!userProfile) return;
    fetchStartups();
    fetchFavorites();
    
    const handleNavigateToDeals = () => setView('DEAL_ROOM');
    window.addEventListener('navigate-to-deals', handleNavigateToDeals);
    return () => window.removeEventListener('navigate-to-deals', handleNavigateToDeals);
  }, [searchQuery, userProfile]);

  const fetchStartups = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/startups?search=${searchQuery}`);
      const data = await res.json();
      setStartups(data);
    } catch (err) {
      console.error("Failed to fetch startups", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      setFavorites(data);
    } catch (err) {
      console.error("Failed to fetch favorites", err);
    }
  };

  const handleToggleFavorite = async (startupId: string) => {
    try {
      const res = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId }),
      });
      const data = await res.json();
      if (data.saved) {
        setFavorites(prev => [...prev, startupId]);
      } else {
        setFavorites(prev => prev.filter(id => id !== startupId));
      }
    } catch (err) {
      console.error("Failed to toggle favorite", err);
    }
  };

  const handleFormSuccess = () => {
    setShowPitchForm(false);
    setView('DISCOVER');
    fetchStartups();
  };

  const ventureOfTheMonthId = [...startups].sort((a, b) => b.upvotes - a.upvotes)[0]?.id;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-[260px] bg-brand-sidebar border-right border-brand-border p-8 flex flex-col shrink-0">
        <div className="logo flex items-center gap-2 mb-10">
          <div className="bg-brand-primary p-2 rounded-lg">
             <IndianRupee className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-brand-text-main">
            InvestKaro
          </span>
        </div>

        {/* Global Role Switcher */}
        {userProfile && (
          <div className="mb-8 p-3 bg-white/50 backdrop-blur-sm rounded-2xl border border-brand-border shadow-sm">
            <p className="text-[10px] uppercase font-black tracking-widest text-brand-text-muted mb-2 px-1">Active Persona</p>
            <div className="grid grid-cols-2 gap-1 bg-gray-100/50 p-1 rounded-xl border border-brand-border/10">
               <button 
                  onClick={() => updateRole('INVESTOR')}
                  className={cn(
                    "text-[10px] font-bold py-2 rounded-lg transition-all", 
                    userRole === 'INVESTOR' 
                      ? "bg-brand-primary text-white shadow-lg shadow-emerald-500/20" 
                      : "text-brand-text-muted hover:text-brand-text-main"
                  )}
               >
                 INVESTOR
               </button>
               <button 
                  onClick={() => updateRole('FOUNDER')}
                  className={cn(
                    "text-[10px] font-bold py-2 rounded-lg transition-all", 
                    userRole === 'FOUNDER' 
                      ? "bg-brand-primary text-white shadow-lg shadow-emerald-500/20" 
                      : "text-brand-text-muted hover:text-brand-text-main"
                  )}
               >
                 FOUNDER
               </button>
            </div>
          </div>
        )}

        <nav className="flex-grow space-y-2">
          {userRole === 'INVESTOR' ? (
            <>
              <div 
                onClick={() => setView('DASHBOARD')}
                className={cn("nav-item", view === 'DASHBOARD' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </div>
              <div 
                onClick={() => setView('DISCOVER')}
                className={cn("nav-item", view === 'DISCOVER' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <Search className="w-4 h-4" /> Discover
              </div>
              <div 
                onClick={() => setView('PITCH_PULSE')}
                className={cn("nav-item", view === 'PITCH_PULSE' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <TrendingUp className="w-4 h-4" /> Pitch Pulse
              </div>
            </>
          ) : (
            <>
              <div 
                onClick={() => setView('FOUNDER_DASHBOARD')}
                className={cn("nav-item", view === 'FOUNDER_DASHBOARD' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <Briefcase className="w-4 h-4" /> My Startup
              </div>
              <div 
                onClick={() => setView('DISCOVER')}
                className={cn("nav-item", view === 'DISCOVER' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <Search className="w-4 h-4" /> Marketplace
              </div>
              <div 
                onClick={() => setView('PITCH_PULSE')}
                className={cn("nav-item", view === 'PITCH_PULSE' ? 'nav-item-active' : 'nav-item-inactive')}
              >
                <TrendingUp className="w-4 h-4" /> Pitch Pulse
              </div>
            </>
          )}
          <div 
            onClick={() => setView('DEAL_ROOM')}
            className={cn("nav-item", view === 'DEAL_ROOM' ? 'nav-item-active' : 'nav-item-inactive')}
          >
            <MessageSquare className="w-4 h-4" /> Deal Room
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-brand-border space-y-2">
          <div className="nav-item nav-item-inactive">
            <Settings className="w-4 h-4" /> Settings
          </div>
          <div 
            onClick={() => { signOut(); setView('DISCOVER'); }}
            className="nav-item nav-item-inactive hover:text-red-500 hover:border-red-500/10 cursor-pointer"
          >
            <LogIn className="w-4 h-4 rotate-180" /> Sign Out
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col overflow-y-auto relative">
        <header className="px-10 py-6 border-b border-brand-border flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex-grow max-w-md">
            <SearchBar onSearch={setSearchQuery} />
          </div>
          <div className="flex items-center gap-5">
            {userRole === 'FOUNDER' && (
               <button 
                  onClick={() => setShowPitchForm(true)}
                  className="btn-primary text-xs flex items-center gap-2"
               >
                 <TrendingUp className="w-3.5 h-3.5" /> New Pitch
               </button>
            )}
            <button className="text-brand-text-muted hover:text-brand-text-main relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-5 border-l border-brand-border">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-brand-text-main leading-none">
                  {user?.displayName || "InvestKaro User"}
                </p>
                <p className="text-[10px] uppercase font-bold text-brand-text-muted tracking-wider mt-1">{userRole}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gray-100 border border-brand-border overflow-hidden">
                 <img 
                    src={user?.photoURL || (userRole === 'FOUNDER' ? "https://picsum.photos/seed/founder/100" : "https://picsum.photos/seed/investor/100")} 
                    alt="profile" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                 />
              </div>
            </div>
          </div>
        </header>

        <div className="px-10 py-10 max-w-7xl mx-auto w-full flex-grow">
          <AnimatePresence mode="wait">
            {!userProfile && !authLoading ? (
              <AuthModal />
            ) : userProfile ? (
              <>
                {view === 'DISCOVER' && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <StoryBar 
                   userId={user?.uid || ''} 
                   userName={user?.displayName || 'User'}
                   userRole={userRole} 
                />

                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-brand-text-main mb-2">Marketplace</h1>
                  <p className="text-brand-text-muted text-sm">Discover the most innovative startups in the ecosystem.</p>
                </div>

                <div className="flex gap-2">
                  <div className="filter-pill filter-pill-active">All Sectors</div>
                  <div className="filter-pill">Fintech</div>
                  <div className="filter-pill">HealthTech</div>
                  <div className="filter-pill">Stage: Seed</div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="flex-grow">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
                      {loading ? (
                        Array(6).fill(0).map((_, i) => (
                          <div key={i} className="h-[280px] w-full bg-white border border-brand-border animate-pulse rounded-[20px]" />
                        ))
                      ) : startups.length > 0 ? (
                        startups.map((startup) => (
                          <PitchCard 
                            key={startup.id} 
                            startup={startup} 
                            isSaved={favorites.includes(startup.id)}
                            onToggleSave={() => handleToggleFavorite(startup.id)}
                            onViewProfile={() => setSelectedStartupId(startup.id)}
                            isVentureOfMonth={startup.id === ventureOfTheMonthId}
                          />
                        ))
                      ) : (
                        <div className="col-span-full py-20 text-center bg-white rounded-[20px] border border-brand-border">
                          <p className="text-brand-text-muted">No startups found matching your query.</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="lg:w-[320px] shrink-0 space-y-6">
                     <InvestorPulse />
                     
                     <div className="p-6 bg-brand-primary rounded-[24px] text-white shadow-xl shadow-emerald-700/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                           <IndianRupee className="w-20 h-20" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-emerald-200">Featured Venture</p>
                        <h4 className="text-xl font-bold mb-2">{startups.find(s => s.id === ventureOfTheMonthId)?.companyName}</h4>
                        <p className="text-xs text-emerald-50/70 leading-relaxed mb-6">
                           {startups.find(s => s.id === ventureOfTheMonthId)?.pitch}
                        </p>
                        <button 
                          onClick={() => setSelectedStartupId(ventureOfTheMonthId || null)}
                          className="w-full py-3 bg-white text-brand-primary text-xs font-bold rounded-xl hover:bg-emerald-50 transition-all"
                        >
                           Check out the Spotlight
                        </button>
                     </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'DASHBOARD' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-brand-text-main mb-2">Investor Dashboard</h1>
                  <p className="text-brand-text-muted text-sm">Monitor your deal flow and active investments.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="clean-card p-6 cursor-pointer hover:border-brand-primary/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                       <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider">Bookmarked</p>
                       <Bookmark className="w-3.5 h-3.5 text-brand-primary" />
                    </div>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">{favorites.length}</p>
                  </div>
                  <div className="clean-card p-6 border-l-4 border-l-brand-primary">
                    <div className="flex justify-between items-start mb-2">
                       <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider">Active Deals</p>
                       <MessageSquare className="w-3.5 h-3.5 text-brand-primary" />
                    </div>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">3</p>
                  </div>
                  <div className="clean-card p-6">
                    <div className="flex justify-between items-start mb-2">
                       <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider">Committed Capital</p>
                       <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">₹1.24 Cr</p>
                  </div>
                  <div className="clean-card p-6">
                    <div className="flex justify-between items-start mb-2">
                       <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider">Diligence Score</p>
                       <Shield className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">88%</p>
                  </div>
                </div>

                {favorites.length > 0 && (
                  <div className="space-y-6">
                     <h2 className="text-xl font-bold text-brand-text-main">Saved Startups</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {startups.filter(s => favorites.includes(s.id)).map(startup => (
                           <PitchCard 
                             key={startup.id} 
                             startup={startup} 
                             isSaved={true}
                             onToggleSave={() => handleToggleFavorite(startup.id)}
                             onViewProfile={() => setSelectedStartupId(startup.id)}
                           />
                        ))}
                     </div>
                  </div>
                )}
              </motion.div>
            )}

            {view === 'FOUNDER_DASHBOARD' && (
              <motion.div
                key="founder"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-brand-text-main mb-2">My Startup</h1>
                    <p className="text-brand-text-muted text-sm">Manage your pitch, financials, and investor outreach.</p>
                  </div>
                  <button 
                    onClick={() => setShowPitchForm(true)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4" /> Create New Pitch
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="clean-card p-6">
                    <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider mb-2">Views</p>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">1.2k</p>
                  </div>
                  <div className="clean-card p-6 border-l-4 border-l-blue-500">
                    <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider mb-2">Meetings Requested</p>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">4</p>
                  </div>
                  <div className="clean-card p-6">
                    <p className="text-brand-text-muted text-[10px] font-bold uppercase tracking-wider mb-2">Investor Score</p>
                    <p className="text-3xl font-bold tracking-tight text-brand-text-main">A+</p>
                  </div>
                </div>

                <div className="p-12 border-2 border-dashed border-brand-border rounded-[24px] text-center bg-white/50">
                   <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                   <h3 className="text-lg font-bold text-brand-text-main mb-1">Welcome to InvestKaro</h3>
                   <p className="text-brand-text-muted text-sm mb-6 max-w-sm mx-auto">
                     Ready to showcase your product to some of the world's most active angel investors?
                   </p>
                   <button 
                      onClick={() => setShowPitchForm(true)}
                      className="btn-primary"
                   >
                     Get Started with your Pitch
                   </button>
                </div>
              </motion.div>
            )}

            {view === 'DEAL_ROOM' && (
              <motion.div
                key="dealroom"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <DealRoomSection 
                  userId={user?.uid || ''} 
                  userRole={userRole as 'INVESTOR' | 'FOUNDER'} 
                />
              </motion.div>
            )}

            {view === 'PITCH_PULSE' && (
              <motion.div
                key="pitchpulse"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <PitchPulse 
                  startups={startups} 
                  onNegotiate={(s) => {
                    // Logic to start negotiation (similar to Message Founder)
                    setView('DEAL_ROOM');
                  }}
                  onViewDetails={(s) => setSelectedStartupId(s.id)}
                />
              </motion.div>
            )}
          </>
        ) : null}
      </AnimatePresence>
    </div>
  </main>

      {/* Auth State Fallback */}
      <AnimatePresence>
        {!userProfile && authLoading && (
          <div className="fixed inset-0 z-[120] bg-white flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
               <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
               <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Verifying Identity</p>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Pitch Form Modal Overlay */}
      <AnimatePresence>
        {showPitchForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-brand-text-main/40 backdrop-blur-sm shadow-2xl overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-xl my-auto"
            >
              <PitchForm 
                onSuccess={handleFormSuccess} 
                onCancel={() => setShowPitchForm(false)} 
              />
            </motion.div>
          </motion.div>
        )}

        {selectedStartupId && (
          <StartupProfile 
            startup={startups.find(s => s.id === selectedStartupId)!}
            onClose={() => setSelectedStartupId(null)}
            isOwner={startups.find(s => s.id === selectedStartupId)?.founderId === user?.uid}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Re-using constants from previous file but ensuring they are defined
