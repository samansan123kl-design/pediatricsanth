'use client';

import React, { useState } from 'react';
import { Baby, User, Scale, Ruler, CircleDot } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AssessmentFormProps {
  onCalculate: (data: AssessmentData) => void;
}

export interface AssessmentData {
  gender: 'male' | 'female';
  ageMonths: number;
  weightKg: number;
  heightCm: number;
  headCircumferenceCm?: number;
  muacCm?: number;
}

interface AssessmentFormProps {
  onCalculate: (data: AssessmentData) => void;
}

export default function AssessmentForm({ onCalculate }: AssessmentFormProps) {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [years, setYears] = useState<number>(0);
  const [months, setMonths] = useState<number>(0);
  const [weight, setWeight] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [hc, setHc] = useState<string>('');
  const [muac, setMuac] = useState<string>('');

  const totalMonths = (years * 12) + months;
  const isUnder5 = totalMonths < 60;
  const isMUACAge = totalMonths >= 6 && totalMonths < 60;
  const isOlder = totalMonths >= 60;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate({
      gender,
      ageMonths: totalMonths,
      weightKg: parseFloat(weight),
      heightCm: parseFloat(height),
      headCircumferenceCm: isUnder5 && hc ? parseFloat(hc) : undefined,
      muacCm: isMUACAge && muac ? parseFloat(muac) : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 rounded-2xl shadow-2xl p-8 border border-slate-800">
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-6 flex items-center gap-2">
        <Baby className="text-primary w-6 h-6" />
        Child Details
      </h2>

      <div className="space-y-6">
        {/* Gender Selection */}
        <div>
          <label className="text-sm font-medium text-slate-400 mb-2 block">Gender</label>
          <div className="flex p-1 bg-slate-950 rounded-lg gap-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                gender === 'male' ? "bg-slate-800 text-primary shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <User className="w-4 h-4" />
              Male
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                gender === 'female' ? "bg-slate-800 text-secondary shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <User className="w-4 h-4" />
              Female
            </button>
          </div>
        </div>

        {/* Age Input */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">Years</label>
            <input
              type="number"
              min="0"
              max="19"
              value={years}
              onChange={(e) => setYears(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="0"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">Months</label>
            <input
              type="number"
              min="0"
              max="11"
              value={months}
              onChange={(e) => setMonths(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="0"
            />
          </div>
        </div>

        {/* Weight & Height */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative">
            <label className="text-sm font-medium text-slate-400 mb-2 block flex items-center gap-2">
              <Scale className="w-4 h-4" /> Weight (kg)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="e.g. 10.5"
            />
          </div>
          <div className="relative">
            <label className="text-sm font-medium text-slate-400 mb-2 block flex items-center gap-2">
              <Ruler className="w-4 h-4" /> Height / Length (cm)
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="e.g. 85.0"
            />
          </div>
        </div>

        {/* Conditional Metric: Head Circumference (< 5 years) */}
        {isUnder5 && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300">
            <label className="text-sm font-medium text-slate-400 mb-2 block flex items-center gap-2">
              <CircleDot className="w-4 h-4" /> Head Circumference (cm)
            </label>
            <input
              type="number"
              step="0.1"
              value={hc}
              onChange={(e) => setHc(e.target.value)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="e.g. 45.0"
            />
          </div>
        )}

        {/* Conditional Metric: MUAC (6 months - 5 years) */}
        {isMUACAge && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300">
            <label className="text-sm font-medium text-slate-400 mb-2 block flex items-center gap-2">
              <CircleDot className="w-4 h-4" /> MUAC (cm)
            </label>
            <input
              type="number"
              step="0.1"
              value={muac}
              onChange={(e) => setMuac(e.target.value)}
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all outline-none"
              placeholder="e.g. 13.5"
            />
          </div>
        )}

        <button
          type="submit"
          className="w-full teal-gradient text-slate-950 py-3 px-6 rounded-xl font-bold shadow-lg shadow-cyan-900/20 hover:shadow-cyan-400/20 transform transition-all active:scale-[0.98] mt-4"
        >
          Generate Assessment
        </button>

        {/* Clinical Guidance Sidebar equivalent */}
        <div className="pt-6 border-t border-slate-800 mt-6">
          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800/50">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Active Clinical Protocol</h4>
            <ul className="space-y-2">
              {totalMonths >= 0 && totalMonths < 60 && (
                <>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Length/Height-for-Age
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Weight-for-Age
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Weight-for-Length/Height
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> BMI-for-Age (Optional)
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Head Circumference-for-Age
                  </li>
                </>
              )}
              {totalMonths >= 60 && totalMonths <= 120 && (
                <>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Weight-for-Age
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Height-for-Age
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> BMI-for-Age
                  </li>
                </>
              )}
              {totalMonths > 120 && (
                <>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> Height-for-Age
                  </li>
                  <li className="text-xs text-cyan-400/80 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-500" /> BMI-for-Age
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </form>
  );
}
