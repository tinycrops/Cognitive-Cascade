import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell 
} from 'recharts';
import { CascadeNode } from '../types';

interface MarketVisualsProps {
  nodes: CascadeNode[];
}

export const MarketVisuals: React.FC<MarketVisualsProps> = ({ nodes }) => {
  
  // Aggregate data by sector
  const sectorData = React.useMemo(() => {
    const sectors: Record<string, { impact: number, count: number, confidenceSum: number }> = {};
    
    nodes.forEach(node => {
      if (!node.sector || node.sector === 'General') return;
      
      if (!sectors[node.sector]) {
        sectors[node.sector] = { impact: 0, count: 0, confidenceSum: 0 };
      }
      
      // Weight impact by confidence
      sectors[node.sector].impact += node.impactScore * node.confidence;
      sectors[node.sector].count += 1;
      sectors[node.sector].confidenceSum += node.confidence;
    });

    return Object.keys(sectors).map(sector => ({
      name: sector,
      impact: parseFloat((sectors[sector].impact / sectors[sector].count).toFixed(2)),
      confidence: parseFloat((sectors[sector].confidenceSum / sectors[sector].count).toFixed(2))
    })).sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact)); // Sort by magnitude of impact
  }, [nodes]);

  if (sectorData.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-600 font-mono text-sm">
        NO QUANTITATIVE DATA EXTRACTED
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div className="h-64 w-full">
        <h3 className="text-xs font-mono uppercase text-zinc-500 mb-4 tracking-wider">Sector Impact Analysis (Weighted)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={sectorData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <XAxis type="number" domain={[-10, 10]} hide />
            <YAxis 
                type="category" 
                dataKey="name" 
                tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'JetBrains Mono' }} 
                width={80}
                interval={0}
            />
            <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#e4e4e7' }}
                itemStyle={{ color: '#e4e4e7' }}
            />
            <ReferenceLine x={0} stroke="#3f3f46" />
            <Bar dataKey="impact" radius={[0, 4, 4, 0]} barSize={20}>
              {sectorData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.impact >= 0 ? '#34d399' : '#f87171'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {sectorData.slice(0, 4).map((data, idx) => (
            <div key={idx} className="bg-zinc-900/50 p-3 rounded border border-zinc-800">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-zinc-400 font-mono">{data.name}</span>
                    <span className={`text-xs font-bold font-mono ${data.impact > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {data.impact > 0 ? '+' : ''}{data.impact}
                    </span>
                </div>
                <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                    <div 
                        className={`h-full ${data.impact > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(Math.abs(data.impact) * 10, 100)}%` }}
                    />
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
