'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
  AreaChart,
  Area,
} from 'recharts';
import { GrowthData, LMSParameters } from '@/lib/who-data';

interface GrowthChartProps {
  data: GrowthData;
  childPoint: {
    age: number;
    value: number;
  };
  title: string;
  yAxisLabel: string;
  xAxisLabel?: string;
}

export default function GrowthChart({ data, childPoint, title, yAxisLabel, xAxisLabel = "Age (Months)" }: GrowthChartProps) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Generate curve data points
  const chartData = Object.keys(data)
    .map(Number)
    .sort((a, b) => a - b)
    .map((month) => {
      const lms = data[month];
      const calculateValue = (z: number) => {
        const { L, M, S } = lms;
        if (L === 0) return M * Math.exp(S * z);
        return M * Math.pow(1 + L * S * z, 1 / L);
      };

      return {
        month,
        m3: calculateValue(-3),
        m2: calculateValue(-2),
        median: calculateValue(0),
        p2: calculateValue(2),
        p3: calculateValue(3),
      };
    });

  if (!isMounted) {
    return (
      <div className="bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-800 flex flex-col h-[500px] animate-pulse">
        <div className="h-6 w-48 bg-slate-800 rounded mb-6"></div>
        <div className="flex-1 bg-slate-800/50 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-800 flex flex-col h-full min-h-[500px]">
      <h3 className="text-lg font-display font-semibold text-slate-100 mb-6">{title}</h3>
      <div className="w-full h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
            <XAxis
              dataKey="month"
              type="number"
              domain={[0, 'auto']}
              label={{ value: xAxisLabel, position: 'insideBottomRight', offset: -5, fontSize: 12, fill: '#ffffff' }}
              tick={{ fontSize: 11, fill: '#ffffff' }}
              stroke="#475569"
            />
            <YAxis
              label={{ value: yAxisLabel, angle: -90, position: 'insideLeft', fontSize: 12, fill: '#ffffff' }}
              tick={{ fontSize: 11, fill: '#ffffff' }}
              stroke="#475569"
              domain={['auto', 'auto']}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)', color: '#f1f5f9' }}
              itemStyle={{ fontSize: '12px' }}
              labelFormatter={(val) => `Age: ${val} months`}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />

            <Line type="monotone" dataKey="m3" stroke="#b91c1c" strokeWidth={1.5} dot={false} name="-3 SD" strokeDasharray="5 5" />
            <Line type="monotone" dataKey="m2" stroke="#c2410c" strokeWidth={1.5} dot={false} name="-2 SD" />
            <Line type="monotone" dataKey="median" stroke="#2dd4bf" strokeWidth={2.5} dot={false} name="Median" />
            <Line type="monotone" dataKey="p2" stroke="#c2410c" strokeWidth={1.5} dot={false} name="+2 SD" />
            <Line type="monotone" dataKey="p3" stroke="#b91c1c" strokeWidth={1.5} dot={false} name="+3 SD" strokeDasharray="5 5" />

            <ReferenceDot
              x={childPoint.age}
              y={childPoint.value}
              r={12}
              fill="#22d3ee"
              stroke="#ffffff"
              strokeWidth={5}
              className="animate-pulse"
              ifOverflow="visible"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
