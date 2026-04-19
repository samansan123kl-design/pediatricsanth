'use client';

import React, { useState } from 'react';
import { Stethoscope, Download, Printer, Baby, RefreshCw, BarChart3, TrendingUp, CheckCircle2, Info, CircleDot } from 'lucide-react';
import AssessmentForm, { AssessmentData } from '@/components/AssessmentForm';
import ResultDashboard from '@/components/ResultDashboard';
import GrowthChart from '@/components/GrowthChart';
import { 
  interpolateLMS, 
  calculateZScore, 
  getWeightForAgeStatus, 
  getHeightForAgeStatus, 
  getBMIStatus,
  getMUACStatus,
  getHCStatus,
  getWeightForHeightStatus,
  AssessmentResult 
} from '@/lib/calculations';
import { 
  boys_wfa_monthly, girls_wfa_monthly,
  boys_hfa_monthly, girls_hfa_monthly,
  boys_bfa_monthly, girls_bfa_monthly,
  boys_wfh, girls_wfh,
  boys_hcfa_monthly, girls_hcfa_monthly
} from '@/lib/who-data';

export default function Home() {
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [results, setResults] = useState<{
    wfa: AssessmentResult;
    hfa: AssessmentResult;
    bmi: AssessmentResult;
    wfh?: AssessmentResult;
    hc?: AssessmentResult;
    muac?: AssessmentResult;
  } | null>(null);

  const handleCalculate = (data: AssessmentData) => {
    // Determine data source based on gender
    // For the demo, we use boys_wfa_monthly etc. 
    // In production, we'd have full sets for both genders.
    const isMale = data.gender === 'male';
    const wfaData = isMale ? boys_wfa_monthly : girls_wfa_monthly;
    const hfaData = isMale ? boys_hfa_monthly : girls_hfa_monthly; 
    const bfaData = isMale ? boys_bfa_monthly : girls_bfa_monthly;
    const wfhData = isMale ? boys_wfh : girls_wfh;
    const hcData = isMale ? boys_hcfa_monthly : girls_hcfa_monthly;

    const lmsWfa = interpolateLMS(data.ageMonths, wfaData);
    const lmsHfa = interpolateLMS(data.ageMonths, hfaData);
    const lmsBfa = interpolateLMS(data.ageMonths, bfaData);
    
    const zWfa = calculateZScore(data.weightKg, lmsWfa);
    const zHfa = calculateZScore(data.heightCm, lmsHfa);
    const zBfa = calculateZScore(data.weightKg / Math.pow(data.heightCm/100, 2), lmsBfa);
    
    // WFH Logic (0-5y)
    let wfhResult = undefined;
    if (data.ageMonths < 60) {
      const lmsWfh = interpolateLMS(data.heightCm, wfhData);
      const zWfh = calculateZScore(data.weightKg, lmsWfh);
      wfhResult = { zScore: zWfh, ...getWeightForHeightStatus(zWfh), percentile: 0 };
    }

    // HCFA Logic (0-5y)
    let hcResult = undefined;
    if (data.ageMonths < 60 && data.headCircumferenceCm) {
      const lmsHc = interpolateLMS(data.ageMonths, hcData);
      const zHc = calculateZScore(data.headCircumferenceCm, lmsHc);
      hcResult = { zScore: zHc, ...getHCStatus(zHc), percentile: 0 };
    }

    setAssessment(data);
    setResults({
      wfa: { zScore: zWfa, ...getWeightForAgeStatus(zWfa), percentile: 0 },
      hfa: { zScore: zHfa, ...getHeightForAgeStatus(zHfa), percentile: 0 },
      bmi: { zScore: zBfa, ...getBMIStatus(zBfa), percentile: 0 },
      wfh: wfhResult,
      hc: hcResult,
      muac: data.muacCm ? { zScore: 0, ...getMUACStatus(data.muacCm), percentile: 0 } : undefined,
    });
  };

  const handleReset = () => {
    setAssessment(null);
    setResults(null);
  };

  const handleExportPDF = async () => {
    const { generatePDF } = await import('@/lib/pdf');
    await generatePDF('assessment-report', `PediaAssess_Report_${new Date().getTime()}`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="flex-1 overflow-auto bg-slate-950">
      {/* Header */}
      <header className="medical-gradient py-8 px-6 text-white shadow-2xl border-b border-slate-800 print:hidden">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-cyan-500/20 p-3 rounded-2xl border border-cyan-500/30 backdrop-blur-sm">
              <Stethoscope className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold tracking-tight text-slate-100">PediaAssess Pro</h1>
              <p className="text-cyan-400/80 text-sm font-medium">Advanced Growth Assessment Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-semibold transition-all border border-slate-700"
            >
              <Download className="w-4 h-4" /> Export PDF
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 teal-gradient text-slate-950 rounded-lg text-sm font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40 transition-all"
            >
              <Printer className="w-4 h-4" /> Print Report
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {!results ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-12 xl:col-span-5">
              <AssessmentForm onCalculate={handleCalculate} />
            </div>
            <div className="lg:col-span-12 xl:col-span-7 space-y-8">
              <div className="bg-slate-900 rounded-3xl p-10 border border-slate-800 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <BarChart3 className="w-48 h-48 text-cyan-500" />
                </div>
                <div className="bg-cyan-500/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border border-cyan-500/20">
                  <BarChart3 className="text-cyan-400 w-7 h-7" />
                </div>
                <h2 className="text-3xl font-display font-bold text-slate-100 mb-6 group-hover:text-cyan-400 transition-colors">Medically Accurate Growth Tracking</h2>
                <p className="text-slate-400 text-lg leading-relaxed mb-8">
                  Experience professional-grade diagnostics using the official World Health Organization (WHO) Child Growth Standards. 
                  Our advanced calculation engine handles high-precision Z-score mapping for clinical assessment.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {['Weight-for-Age', 'Height-for-Age', 'Weight-for-Height', 'BMI-for-Age'].map(item => (
                    <div key={item} className="flex items-center gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]" /> 
                      <span className="text-slate-300 font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div id="assessment-report" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-4 -m-4">
            <div className="flex justify-between items-center bg-slate-900 p-6 rounded-2xl shadow-2xl border border-slate-800 print:shadow-none print:border-slate-200 print:bg-white print:text-slate-950">
              <div className="flex gap-4">
                <div className="flex flex-col">
                    <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Patient Profile</span>
                    <span className="px-3 py-1 bg-slate-950 rounded border border-slate-800 text-cyan-400 text-xs font-bold print:text-slate-900 print:bg-slate-100">
                      {assessment?.gender === 'male' ? 'MALE CHILD' : 'FEMALE CHILD'} • {assessment?.ageMonths} MONTHS
                    </span>
                </div>
              </div>
              <button 
                onClick={handleReset}
                className="bg-slate-800 p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-700 transition-all border border-slate-700 print:hidden"
                title="New Assessment"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>

            <ResultDashboard results={results} ageMonths={assessment?.ageMonths || 0} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-2 mt-8">
              {assessment && (
                <>
                  {/* 1. Height/Length-for-Age (Birth - 19 years) */}
                  <GrowthChart 
                    data={assessment.gender === 'male' ? boys_hfa_monthly : girls_hfa_monthly} 
                    childPoint={{ age: assessment.ageMonths, value: assessment.heightCm }}
                    title={`${assessment.ageMonths < 24 ? 'Length' : 'Height'}-for-Age Growth Curve`}
                    yAxisLabel={`${assessment.ageMonths < 24 ? 'Length' : 'Height'} (cm)`}
                  />

                  {/* 2. Weight-for-Age (Birth - 10 years ONLY) */}
                  {assessment.ageMonths <= 120 && (
                    <GrowthChart 
                      data={assessment.gender === 'male' ? boys_wfa_monthly : girls_wfa_monthly} 
                      childPoint={{ age: assessment.ageMonths, value: assessment.weightKg }}
                      title="Weight-for-Age Growth Curve"
                      yAxisLabel="Weight (kg)"
                    />
                  )}

                  {/* 3. BMI-for-Age (Birth - 19 years) */}
                  <GrowthChart 
                    data={assessment.gender === 'male' ? boys_bfa_monthly : girls_bfa_monthly} 
                    childPoint={{ 
                      age: assessment.ageMonths, 
                      value: assessment.weightKg / Math.pow(assessment.heightCm/100, 2) 
                    }}
                    title="BMI-for-Age Growth Curve"
                    yAxisLabel="BMI (kg/m²)"
                  />

                  {/* 4. Weight-for-Height/Length (Birth - 5 years ONLY) */}
                  {assessment.ageMonths < 60 && (
                    <GrowthChart 
                      data={assessment.gender === 'male' ? boys_wfh : girls_wfh} 
                      childPoint={{ age: assessment.heightCm, value: assessment.weightKg }}
                      title={`Weight-for-${assessment.ageMonths < 24 ? 'Length' : 'Height'} Growth Curve`}
                      yAxisLabel="Weight (kg)"
                      xAxisLabel={`${assessment.ageMonths < 24 ? 'Length' : 'Height'} (cm)`}
                    />
                  )}

                  {/* 5. Head Circumference (Birth - 5 years ONLY) */}
                  {assessment.ageMonths < 60 && assessment.headCircumferenceCm && (
                    <GrowthChart 
                      data={assessment.gender === 'male' ? boys_hcfa_monthly : girls_hcfa_monthly} 
                      childPoint={{ age: assessment.ageMonths, value: assessment.headCircumferenceCm }}
                      title="Head Circumference Growth Curve"
                      yAxisLabel="Circumference (cm)"
                    />
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <footer className="mt-auto py-12 border-t border-slate-800 bg-slate-950 print:hidden">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-slate-500 text-xs flex items-center gap-2">
            <span className="font-bold text-slate-400">PediaAssess Pro</span>
            <span className="h-4 w-px bg-slate-800" />
            <span>© 2026 Comprehensive Pediatric Growth Mapping</span>
          </div>
          <div className="flex gap-8">
            <a href="#" className="text-slate-600 hover:text-cyan-400 text-xs font-medium transition-colors">WHO Standards</a>
            <a href="#" className="text-slate-600 hover:text-cyan-400 text-xs font-medium transition-colors">Clinical Reference</a>
            <a href="#" className="text-slate-600 hover:text-cyan-400 text-xs font-medium transition-colors">Diagnostic Tools</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
