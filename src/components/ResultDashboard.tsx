'use client';

import React from 'react';
import { AssessmentResult } from '@/lib/calculations';
import { TrendingUp, AlertCircle, CheckCircle2, Info, CircleDot } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ResultDashboardProps {
  results: {
    wfa: AssessmentResult;
    hfa: AssessmentResult;
    bmi: AssessmentResult;
    wfh?: AssessmentResult;
    hc?: AssessmentResult;
    muac?: AssessmentResult;
  };
  ageMonths: number;
}

export default function ResultDashboard({ results, ageMonths }: ResultDashboardProps) {
  const isOlder = ageMonths >= 60;
  const isUnder5 = ageMonths < 60;
  const isUnder10 = ageMonths <= 120;

  const categories: any[] = [];

  // 1. Height-for-Age (Birth - 19 years)
  const hfaTitle = ageMonths < 24 ? 'Length-for-Age' : 'Height-for-Age';
  categories.push({ title: hfaTitle, data: results.hfa, icon: TrendingUp });

  // 2. Weight-for-Age (Birth - 10 years)
  if (isUnder10) {
    categories.push({ title: 'Weight-for-Age', data: results.wfa, icon: TrendingUp });
  }

  // 3. BMI-for-Age (Birth - 19 years, focus > 5)
  categories.push({ title: 'BMI-for-Age', data: results.bmi, icon: CheckCircle2, priority: isOlder });

  // 4. Weight-for-Height (Birth - 5 years)
  if (isUnder5 && results.wfh) {
    const wfhTitle = ageMonths < 24 ? 'Weight-for-Length' : 'Weight-for-Height';
    categories.push({ title: wfhTitle, data: results.wfh, icon: TrendingUp });
  }

  // 5. Head Circumference (Birth - 5 years)
  if (isUnder5 && results.hc) {
    categories.push({ title: 'Head Circumference', data: results.hc, icon: CircleDot });
  }

  // 6. MUAC (2 - 5 years) - requested to keep
  if (results.muac) {
    categories.push({ title: 'MUAC', data: results.muac, icon: CircleDot });
  }

  const getStatusColor = (z: number, status?: string) => {
    if (status?.includes('SAM') || status?.includes('Red')) return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    if (status?.includes('MAM') || status?.includes('Yellow')) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    if (z < -3 || z > 3) return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    if (z < -2 || z > 2) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
  };

  const getGeneralInterpretation = () => {
    let text = "";
    let protocols: string[] = [];

    if (ageMonths < 60) {
      text = `For this child (under 5 years), WHO protocol dictates a comprehensive screening of growth and nutritional status.`;
      protocols = ["Length/Height-for-Age", "Weight-for-Age", "Weight-for-Length/Height", "BMI-for-Age (Optional)", "Head Circumference-for-Age"];
      if (ageMonths >= 6) {
        protocols.push("MUAC (Mid-Upper Arm Circumference)");
      }
    } else if (ageMonths <= 120) {
      text = `For this school-aged child (5–10 years), clinical monitoring focuses on metabolic and physical growth indicators.`;
      protocols = ["Weight-for-Age", "Height-for-Age", "BMI-for-Age"];
    } else {
      text = `For this adolescent (over 10 years), diagnostic focus transitions to long-term height tracking and BMI monitoring.`;
      protocols = ["Height-for-Age", "BMI-for-Age"];
    }
    return { text, protocols };
  };

  const { text: summaryText, protocols: activeProtocols } = getGeneralInterpretation();

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat, idx) => (
          <div key={`${cat.title}-${idx}`} className={cn(
            "bg-slate-900 rounded-2xl p-6 shadow-xl border flex flex-col items-center text-center transition-all",
            cat.priority ? "border-cyan-500/50 ring-1 ring-cyan-500/20" : "border-slate-800"
          )}>
            {cat.priority && (
              <span className="bg-cyan-500 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter mb-4">
                Diagnostic Priority
              </span>
            )}
            <div className={cn("inline-flex items-center justify-center p-3 rounded-xl mb-4 border", getStatusColor(cat.data.zScore, cat.data.status))}>
              <cat.icon className="w-6 h-6" />
            </div>
            <h3 className="text-slate-400 text-sm font-medium mb-1">{cat.title}</h3>
            <div className="text-3xl font-display font-bold text-slate-100 mb-2">
              {cat.data.zScore === 0 && cat.title === 'MUAC' ? '-' : cat.data.zScore.toFixed(2)} 
              <span className="text-sm font-normal text-slate-500 ml-1">{cat.title === 'MUAC' ? 'cm' : 'SD'}</span>
            </div>
            <div className={cn("px-3 py-1 rounded-full text-xs font-semibold mb-3 border", getStatusColor(cat.data.zScore, cat.data.status))}>
              {cat.data.status}
            </div>
            <p className="text-slate-400 text-xs leading-relaxed italic">
              {cat.data.interpretation}
            </p>
          </div>
        ))}
      </div>

      {/* General Interpretation Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Info className="w-24 h-24 text-cyan-500" />
        </div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20">
            <Info className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="flex-1">
            <h4 className="text-slate-100 font-bold mb-2 flex items-center gap-2">
              Clinical Summary
              <span className="text-[10px] text-cyan-400/60 font-medium border border-cyan-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Analysis</span>
            </h4>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              {summaryText}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeProtocols.map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-[11px] text-cyan-400/70 py-1 px-3 bg-cyan-500/5 rounded-md border border-cyan-500/10">
                  <div className="w-1 h-1 rounded-full bg-cyan-500" /> {p}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Z-Score Education Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex gap-4 items-start shadow-inner">
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
          <AlertCircle className="w-5 h-5 text-slate-500" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-slate-200">Understanding Standards</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Z-scores represent the standard deviations from the WHO median. A Z-score of 0 represents the median. 
            Most children fall between -2 and +2. Values outside this range may require nutritional or clinical consultation.
          </p>
        </div>
      </div>
    </div>
  );
}
