import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, IndianRupee, BarChart3, ChevronRight, ChevronLeft, Check, Image as ImageIcon, Play, X, Calculator } from 'lucide-react';
import { ValuationCalculator } from './ValuationCalculator';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

const formSchema = z.object({
  companyName: z.string().min(2, "Company name must be at least 2 characters"),
  pitch: z.string().min(20, "Pitch should be at least 20 characters"),
  industry: z.string().min(2, "Please specify an industry"),
  fundingStage: z.enum(['PRE_SEED', 'SEED', 'SERIES_A', 'SERIES_B', 'LATE_STAGE']),
  valuation: z.number().min(0),
  ask: z.number().min(0),
  financials: z.string().min(10, "Provide some financial highlights"),
  mediaGallery: z.array(z.object({
    type: z.enum(['IMAGE', 'VIDEO']),
    url: z.string().url("Must be a valid URL"),
    title: z.string().optional(),
  })).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface PitchFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const PitchForm: React.FC<PitchFormProps> = ({ onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [mediaItems, setMediaItems] = useState<{type: 'IMAGE' | 'VIDEO', url: string, title: string}[]>([]);
  const [showValCalc, setShowValCalc] = useState(false);
  const totalSteps = 4;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
    trigger,
    getValues,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fundingStage: 'SEED',
      valuation: 0,
      ask: 0,
    }
  });

  const nextStep = async () => {
    let fieldsToValidate: (keyof FormData)[] = [];
    if (step === 1) fieldsToValidate = ['companyName', 'industry', 'pitch'];
    if (step === 2) fieldsToValidate = ['fundingStage', 'valuation', 'ask'];
    if (step === 3) fieldsToValidate = ['financials'];
    
    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) setStep(s => Math.min(s + 1, totalSteps));
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const onSubmit = async (data: FormData) => {
    try {
      const response = await fetch('/api/startups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          mediaGallery: mediaItems,
          founderId: user?.uid || 'anonymous',
        }),
      });

      if (response.ok) {
        onSuccess();
      }
    } catch (error) {
      console.error("Submission failed", error);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-[24px] border border-brand-border overflow-hidden shadow-2xl">
      <div className="bg-brand-primary p-8 text-white">
        <h2 className="text-2xl font-bold tracking-tight mb-2">Showcase your Startup</h2>
        <p className="text-emerald-100 text-sm">Fill in the details to pitch to our network of investors.</p>
        
        {/* Progress Bar */}
        <div className="flex gap-2 mt-6">
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={cn(
                "h-1 px-2 flex-grow rounded-full transition-all duration-500",
                step >= i ? "bg-white" : "bg-white/20"
              )}
            />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-2">Company Name</label>
                <input 
                  {...register('companyName')}
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  placeholder="e.g. Lumina Pay"
                />
                {errors.companyName && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.companyName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-2">Industry / Sector</label>
                <input 
                  {...register('industry')}
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  placeholder="e.g. Fintech"
                />
                {errors.industry && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.industry.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-2">Elevator Pitch</label>
                <textarea 
                  {...register('pitch')}
                  rows={4}
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  placeholder="Describe your product and the problem it solves..."
                />
                {errors.pitch && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.pitch.message}</p>}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-2">Funding Stage</label>
                <select 
                  {...register('fundingStage')}
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                >
                  <option value="PRE_SEED">Pre-Seed</option>
                  <option value="SEED">Seed</option>
                  <option value="SERIES_A">Series A</option>
                  <option value="SERIES_B">Series B</option>
                  <option value="LATE_STAGE">Late Stage</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted">Valuation (₹)</label>
                    <button 
                      type="button" 
                      onClick={() => setShowValCalc(true)}
                      className="text-[10px] text-brand-primary font-bold hover:underline flex items-center gap-1"
                    >
                      <Calculator className="w-3 h-3" /> Estimate
                    </button>
                  </div>
                  <input 
                    type="number"
                    {...register('valuation', { valueAsNumber: true })}
                    className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-1">Target Ask (₹)</label>
                  <input 
                    type="number"
                    {...register('ask', { valueAsNumber: true })}
                    className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-brand-text-muted mb-2">Financial Highlights</label>
                <textarea 
                  {...register('financials')}
                  rows={4}
                  className="w-full bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm"
                  placeholder="e.g. ARR: ₹10 Cr, MRR Growth: 20%, EBITDA positive..."
                />
                {errors.financials && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.financials.message}</p>}
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3">
                 <div className="bg-emerald-500 p-1 rounded-full shrink-0">
                    <Check className="text-white w-3 h-3" />
                 </div>
                 <p className="text-emerald-800 text-xs leading-relaxed">
                   By submitting, your pitch will be visible to our network of verified investors. You can update these details later from your dashboard.
                 </p>
              </div>
            </motion.div>
          )}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <h3 className="text-sm font-bold text-brand-text-main flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-brand-primary" /> Product Showcase
              </h3>
              
              <div className="space-y-4">
                {mediaItems.length === 0 && (
                   <div className="py-8 border-2 border-dashed border-brand-border rounded-2xl text-center">
                      <p className="text-xs text-brand-text-muted">No media added yet.</p>
                   </div>
                )}
                {mediaItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-brand-border">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {item.type === 'IMAGE' ? <ImageIcon className="w-4 h-4 text-blue-500" /> : <Play className="w-4 h-4 text-red-500" />}
                      <div className="truncate">
                        <p className="text-xs font-bold text-brand-text-main truncate w-40">{item.title || "Untitled"}</p>
                        <p className="text-[10px] text-brand-text-muted truncate w-40">{item.url}</p>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setMediaItems(prev => prev.filter((_, i) => i !== idx))}
                      className="p-1 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-gray-100/50 rounded-2xl space-y-3">
                <div className="flex gap-2">
                  <select 
                    id="mediaType"
                    className="bg-white border border-brand-border rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-none"
                    onChange={(e) => {}}
                  >
                    <option value="IMAGE">Image</option>
                    <option value="VIDEO">Video</option>
                  </select>
                  <input 
                    id="mediaUrl"
                    className="flex-grow bg-white border border-brand-border rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                    placeholder="URL (e.g. https://...)"
                  />
                </div>
                <input 
                  id="mediaTitle"
                  className="w-full bg-white border border-brand-border rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  placeholder="Link Title (e.g. Dashboard Screenshot)"
                />
                <button 
                  type="button"
                  onClick={() => {
                    const type = (document.getElementById('mediaType') as HTMLSelectElement).value as 'IMAGE' | 'VIDEO';
                    const url = (document.getElementById('mediaUrl') as HTMLInputElement).value;
                    const title = (document.getElementById('mediaTitle') as HTMLInputElement).value;
                    if (url) {
                      setMediaItems(prev => [...prev, { type, url, title }]);
                      (document.getElementById('mediaUrl') as HTMLInputElement).value = '';
                      (document.getElementById('mediaTitle') as HTMLInputElement).value = '';
                    }
                  }}
                  className="w-full py-2 bg-brand-text-main text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-black transition-colors"
                >
                  Add Media Link
                </button>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3">
                 <div className="bg-emerald-500 p-1 rounded-full shrink-0">
                    <Check className="text-white w-3 h-3" />
                 </div>
                 <p className="text-emerald-800 text-xs leading-relaxed">
                   Great! Your showcase will appear as a gallery on your profile, letting investors experience your product visually.
                 </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between items-center mt-10">
          <button 
            type="button" 
            onClick={step === 1 ? onCancel : prevStep}
            className="text-brand-text-muted text-sm font-medium hover:text-brand-text-main"
          >
            {step === 1 ? "Cancel" : "Back"}
          </button>
          
          <button 
            type="button"
            onClick={step === totalSteps ? handleSubmit(onSubmit) : nextStep}
            className="btn-primary flex items-center gap-2 group"
          >
            {step === totalSteps ? "Submit Pitch" : "Next Step"}
            {step !== totalSteps && <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
          </button>
        </div>
      </form>

      <AnimatePresence>
        {showValCalc && (
          <ValuationCalculator 
            onClose={() => setShowValCalc(false)} 
            onApply={(val) => {
              setValue('valuation', val);
              setShowValCalc(false);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
