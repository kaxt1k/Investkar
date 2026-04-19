import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, UserCircle, Briefcase, IndianRupee, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { cn } from '../lib/utils';

export const AuthModal: React.FC = () => {
  const { user, userProfile, signInWithGoogle, updateRole, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) return null;

  // We only show this if the user is NOT logged in OR hasn't picked a profile role yet
  if (user && userProfile) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-brand-bg flex items-center justify-center p-4 overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="bg-white w-full max-w-lg rounded-[40px] shadow-3xl overflow-hidden relative border border-brand-border"
      >
        <div className="p-12 text-center">
          <div className="logo flex items-center justify-center gap-3 mb-8">
            <div className="bg-brand-primary p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
               <IndianRupee className="text-white w-7 h-7" />
            </div>
            <span className="text-4xl font-black tracking-tighter text-brand-text-main">
              InvestKaro
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!user ? (
              <motion.div 
                key="signin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold text-brand-text-main mb-2">Welcome to the inner circle</h2>
                  <p className="text-brand-text-muted text-sm leading-relaxed">
                    Join India's most exclusive network for visionary founders and elite investors.
                  </p>
                </div>

                <button 
                  onClick={handleSignIn}
                  disabled={isSigningIn}
                  className="w-full py-5 bg-white border border-brand-border rounded-2xl shadow-sm hover:shadow-md hover:border-brand-primary/30 transition-all flex items-center justify-center gap-4 group disabled:opacity-50"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg" alt="Google" className="w-6 h-6" />
                  <span className="font-bold text-brand-text-main">{isSigningIn ? "Opening Google..." : "Continue with Google"}</span>
                  <ArrowRight className="w-4 h-4 text-brand-text-muted group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="flex items-center gap-4 py-4">
                   <div className="h-px bg-gray-100 flex-grow" />
                   <span className="text-[10px] uppercase font-black tracking-[0.2em] text-brand-text-muted">Verified Access Only</span>
                   <div className="h-px bg-gray-100 flex-grow" />
                </div>

                <p className="text-[10px] text-brand-text-muted max-w-xs mx-auto">
                  By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
              </motion.div>
            ) : (
              <motion.div 
                key="role"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold text-brand-text-main mb-2">Identify your path</h2>
                  <p className="text-brand-text-muted text-sm leading-relaxed">
                    How will you participate in the InvestKaro ecosystem today?
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => setSelectedRole('INVESTOR')}
                    className={cn(
                      "p-6 rounded-[32px] border-2 text-left transition-all relative overflow-hidden group",
                      selectedRole === 'INVESTOR' ? "border-brand-primary bg-emerald-50" : "border-brand-border hover:border-brand-primary/30 bg-gray-50/50"
                    )}
                  >
                    <div className="flex items-center gap-4 relative z-10">
                       <div className={cn("p-4 rounded-2xl transition-all", selectedRole === 'INVESTOR' ? "bg-brand-primary text-white" : "bg-white text-brand-text-muted group-hover:text-brand-primary")}>
                          <LogIn className="w-6 h-6" />
                       </div>
                       <div>
                          <p className={cn("font-bold text-lg", selectedRole === 'INVESTOR' ? "text-brand-text-main" : "text-brand-text-main")}>I am an Investor</p>
                          <p className="text-xs text-brand-text-muted mt-1">Deploy capital and track high-growth startups.</p>
                       </div>
                    </div>
                  </button>

                  <button 
                    onClick={() => setSelectedRole('FOUNDER')}
                    className={cn(
                      "p-6 rounded-[32px] border-2 text-left transition-all relative overflow-hidden group",
                      selectedRole === 'FOUNDER' ? "border-brand-primary bg-emerald-50" : "border-brand-border hover:border-brand-primary/30 bg-gray-50/50"
                    )}
                  >
                    <div className="flex items-center gap-4 relative z-10">
                       <div className={cn("p-4 rounded-2xl transition-all", selectedRole === 'FOUNDER' ? "bg-brand-primary text-white" : "bg-white text-brand-text-muted group-hover:text-brand-primary")}>
                          <Briefcase className="w-6 h-6" />
                       </div>
                       <div>
                          <p className={cn("font-bold text-lg", selectedRole === 'FOUNDER' ? "text-brand-text-main" : "text-brand-text-main")}>I am a Founder</p>
                          <p className="text-xs text-brand-text-muted mt-1">Scale your vision and connect with capital partners.</p>
                       </div>
                    </div>
                  </button>
                </div>

                <button 
                  disabled={!selectedRole}
                  onClick={() => selectedRole && updateRole(selectedRole)}
                  className="w-full py-5 bg-black text-white rounded-2xl font-bold shadow-2xl shadow-black/20 hover:bg-gray-900 transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  Enter Marketplace
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
