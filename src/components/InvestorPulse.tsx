import React from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export const InvestorPulse: React.FC = () => {
  const activities = [
    { name: 'Sequoia India', action: 'viewed', target: 'EcoFlow', time: '2m ago' },
    { name: 'Y-Combinator', action: 'shortlisted', target: 'SafeChain', time: '15m ago' },
    { name: 'Kalaari Capital', action: 'initiated DD on', target: 'LunaLabs', time: '1h ago' },
    { name: 'Sterling Ventures', action: 'committed to', target: 'OrbitLogistics', time: '3h ago' },
  ];

  return (
    <div className="bg-brand-sidebar border border-brand-border rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-black text-brand-text-main uppercase tracking-widest flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-primary" /> Top Tier Activity
        </h3>
        <p className="text-[10px] text-brand-text-muted font-bold px-2 py-1 bg-white rounded-md border border-brand-border animate-pulse">LIVE</p>
      </div>

      <div className="space-y-4">
        {activities.map((act, idx) => (
          <div key={idx} className="flex items-start gap-3">
             <div className="w-8 h-8 rounded-full bg-white border border-brand-border flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5 text-brand-text-muted" />
             </div>
             <div className="min-w-0">
                <p className="text-[11px] leading-tight text-brand-text-main">
                   <span className="font-bold">{act.name}</span> {act.action} <span className="font-bold text-brand-primary italic">{act.target}</span>
                </p>
                <p className="text-[9px] text-brand-text-muted mt-1 font-medium">{act.time}</p>
             </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-brand-border">
         <button className="w-full py-2.5 bg-white border border-brand-border rounded-xl text-[10px] font-bold text-brand-text-main hover:bg-gray-50 transition-all flex items-center justify-center gap-2 shadow-sm">
           <TrendingUp className="w-3 h-3 text-brand-primary" /> Upgrade to Pro for full feed
         </button>
      </div>
    </div>
  );
};
