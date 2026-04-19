import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, X, TrendingUp, Info, ArrowRight, IndianRupee, Percent } from 'lucide-react';
import { cn } from '../lib/utils';

interface ValuationCalculatorProps {
  onClose: () => void;
  onApply?: (valuation: number) => void;
}

export const ValuationCalculator: React.FC<ValuationCalculatorProps> = ({ onClose, onApply }) => {
  const [revenue, setRevenue] = useState<number>(0);
  const [growth, setGrowth] = useState<number>(20);
  const [industryMultiplier, setIndustryMultiplier] = useState<number>(8);
  const [valuation, setValuation] = useState<number>(0);

  const industries = [
    { name: 'SaaS / Software', multiplier: 12 },
    { name: 'Fintech', multiplier: 10 },
    { name: 'HealthTech', multiplier: 8 },
    { name: 'E-commerce', multiplier: 4 },
    { name: 'Hardware / D2C', multiplier: 3 },
  ];

  useEffect(() => {
    // Simple Valuation Logic: Revenue * Multiplier * (Growth Factor)
    const growthFactor = 1 + (growth / 100);
    const calculated = revenue * industryMultiplier * growthFactor;
    setValuation(calculated);
  }, [revenue, growth, industryMultiplier]);

  return (
    <div className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600"><X /></button>
        
        <div className="bg-brand-primary p-10 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Calculator className="w-6 h-6 text-emerald-200" />
            <h2 className="text-2xl font-bold tracking-tight">Valuation Calculator</h2>
          </div>
          <p className="text-emerald-100 text-sm opacity-80">Industry-standard revenue multiple estimation</p>
        </div>

        <div className="p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-brand-text-muted uppercase tracking-widest mb-3">Annual Revenue (ARR)</label>
                <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <IndianRupee className="w-4 h-4 text-brand-text-muted" />
                   </div>
                   <input 
                    type="number"
                    value={revenue || ''}
                    onChange={(e) => setRevenue(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-brand-border rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm font-bold"
                    placeholder="0"
                   />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-text-muted uppercase tracking-widest mb-3">Industry Sector</label>
                <select 
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm font-bold appearance-none cursor-pointer"
                  onChange={(e) => setIndustryMultiplier(Number(e.target.value))}
                >
                  {industries.map(ind => (
                    <option key={ind.name} value={ind.multiplier}>{ind.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-xs font-bold text-brand-text-muted uppercase tracking-widest">Growth Rate (YoY)</label>
                  <span className="text-xs font-bold text-brand-primary">{growth}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="300" 
                  step="5"
                  value={growth}
                  onChange={(e) => setGrowth(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
              </div>
            </div>

            <div className="p-8 rounded-[24px] bg-emerald-50 border border-emerald-100 flex flex-col items-center justify-center text-center">
               <TrendingUp className="w-12 h-12 text-brand-primary mb-4 opacity-20" />
               <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.2em] mb-2">Estimated Post-Money Valuation</p>
               <h3 className="text-4xl font-black text-brand-text-main mb-6 tracking-tighter">
                 ₹{(valuation / 10000000).toFixed(1)} Cr
               </h3>
               
               <div className="w-full space-y-3 pt-6 border-t border-brand-primary/10">
                  <div className="flex justify-between text-[11px] font-medium text-brand-text-muted">
                    <span>Revenue Multiple</span>
                    <span className="font-bold text-brand-text-main">{(industryMultiplier * (1 + growth/100)).toFixed(1)}x</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-medium text-brand-text-muted">
                    <span>Growth Premium</span>
                    <span className="font-bold text-emerald-600">+{growth}%</span>
                  </div>
               </div>

               <button 
                onClick={() => onApply?.(valuation)}
                className="w-full mt-10 py-4 bg-brand-text-main text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-3 group"
               >
                 Apply to Pitch <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
               </button>
            </div>
          </div>
          
          <div className="mt-8 flex items-start gap-3 bg-gray-50 p-4 rounded-xl border border-brand-border">
            <Info className="w-4 h-4 text-brand-text-muted mt-0.5" />
            <p className="text-[10px] text-brand-text-muted leading-relaxed">
              This calculator provides a non-binding baseline estimate based on common venture capital multiples. Final valuations may vary significantly based on team expertise, intellectual property, and market conditions.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
