import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, Activity, ChevronRight, Zap, Copy, Check } from 'lucide-react';
import { generateCascadeAnalysis } from './services/geminiService';
import { AnalysisTree } from './components/AnalysisTree';
import { MarketVisuals } from './components/MarketVisuals';
import { CascadeNode, CascadeResponse, NodeType } from './types';

function App() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<CascadeResponse | null>(null);
  const [selectedNode, setSelectedNode] = useState<CascadeNode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const handleIgnite = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setData(null);
    setSelectedNode(null);

    try {
      const result = await generateCascadeAnalysis(input);
      setData(result);
      if (result.nodes.length > 0) {
        setSelectedNode(result.nodes[0]);
      }
    } catch (err) {
      setError("Failed to generate cascade. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyReport = async () => {
    if (!data) return;

    const lines: string[] = [];
    lines.push(`COGNITIVE CASCADE REPORT`);
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push(`Input Stimulus: "${input}"`);
    lines.push(``);
    
    lines.push(`=== EXECUTIVE SUMMARY ===`);
    lines.push(data.summary);
    lines.push(``);
    
    lines.push(`=== CAUSAL CHAIN ===`);
    
    // Recursive helper to print tree
    const printNode = (parentId: string | null, depth: number) => {
        const children = data.nodes.filter(n => n.parentId === parentId);
        children.forEach(node => {
            const indent = "  ".repeat(depth);
            const prefix = depth === 0 ? "●" : "↳";
            lines.push(`${indent}${prefix} [${node.type}] ${node.content}`);
            lines.push(`${indent}  Details: Conf ${(node.confidence * 100).toFixed(0)}% | Impact ${node.impactScore} | ${node.timeframe} | Sector: ${node.sector}`);
            lines.push(``); // Spacer
            printNode(node.id, depth + 1);
        });
    };
    
    // Find root (usually parentId is null)
    const root = data.nodes.find(n => n.parentId === null);
    if(root) {
        lines.push(`● [ROOT] ${root.content}`);
        lines.push(`  Details: Conf ${(root.confidence * 100).toFixed(0)}% | Impact ${root.impactScore} | ${root.timeframe} | Sector: ${root.sector}`);
        lines.push(``);
        printNode(root.id, 1);
    } else {
        // Fallback if no explicit root found with null parent, just print all top level found
        printNode(null, 0);
    }
    lines.push(``);

    lines.push(`=== SECTOR IMPACT ANALYSIS ===`);
    const sectors: Record<string, { impact: number, count: number }> = {};
    data.nodes.forEach(node => {
      if (!node.sector || node.sector === 'General') return;
      if (!sectors[node.sector]) sectors[node.sector] = { impact: 0, count: 0 };
      sectors[node.sector].impact += node.impactScore * node.confidence;
      sectors[node.sector].count += 1;
    });
    
    const sectorStats = Object.keys(sectors).map(sector => ({
      name: sector,
      score: (sectors[sector].impact / sectors[sector].count).toFixed(2)
    })).sort((a, b) => Math.abs(parseFloat(b.score)) - Math.abs(parseFloat(a.score)));

    if (sectorStats.length === 0) {
        lines.push("No specific sector data extracted.");
    } else {
        sectorStats.forEach(stat => {
            const numScore = parseFloat(stat.score);
            lines.push(`- ${stat.name}: ${numScore > 0 ? '+' : ''}${stat.score}`);
        });
    }

    const reportText = lines.join('\n');
    
    try {
        await navigator.clipboard.writeText(reportText);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
        console.error('Failed to copy', err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 flex flex-col font-sans selection:bg-purple-500/30">
      
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(147,51,234,0.5)]">
              <BrainCircuit className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Cognitive Cascade
            </h1>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
              Autonomous
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
             <span>Gemini 2.5 Flash</span>
             <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
             <span>System Online</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid lg:grid-cols-12 gap-6">
        
        {/* Left Column: Input and Tree */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Input Section */}
          <section className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-1 shadow-lg backdrop-blur-sm">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste news, rumor, or stimuli here to ignite the cascade..."
                className="w-full h-32 bg-zinc-950/50 text-zinc-100 placeholder-zinc-600 p-4 rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-purple-500/50 border-none text-sm transition-all"
              />
              <button
                onClick={handleIgnite}
                disabled={isLoading || !input.trim()}
                className={`absolute bottom-3 right-3 flex items-center gap-2 px-4 py-2 rounded-md font-mono text-xs font-bold transition-all
                  ${isLoading || !input.trim() 
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] active:scale-95'}
                `}
              >
                {isLoading ? (
                  <>Processing <Activity className="w-3 h-3 animate-spin" /></>
                ) : (
                  <>IGNITE <Zap className="w-3 h-3 fill-current" /></>
                )}
              </button>
            </div>
          </section>

          {/* Analysis Tree */}
          <section className="flex-1 bg-zinc-900/20 border border-zinc-800/50 rounded-xl p-6 min-h-[500px] overflow-hidden">
            <h2 className="text-xs font-mono uppercase text-zinc-500 mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-zinc-700"></span>
              Causal Chain Logic
            </h2>
            {error && (
              <div className="p-4 bg-red-950/20 border border-red-900/50 text-red-400 text-sm rounded-lg font-mono">
                {error}
              </div>
            )}
            {data ? (
              <AnalysisTree 
                nodes={data.nodes} 
                onNodeSelect={setSelectedNode}
                selectedNodeId={selectedNode?.id}
              />
            ) : (
              !isLoading && (
                <div className="h-full flex flex-col items-center justify-center text-zinc-700 gap-4">
                   <div className="w-16 h-16 rounded-full border border-zinc-800 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 opacity-20" />
                   </div>
                   <p className="font-mono text-sm opacity-50">Waiting for stimuli...</p>
                </div>
              )
            )}
             {isLoading && (
               <div className="h-full flex flex-col items-center justify-center gap-4">
                  <div className="flex gap-2">
                    <div className="w-2 h-16 bg-purple-600/20 rounded-full animate-[pulse_1s_ease-in-out_infinite]"></div>
                    <div className="w-2 h-16 bg-purple-600/40 rounded-full animate-[pulse_1s_ease-in-out_0.2s_infinite]"></div>
                    <div className="w-2 h-16 bg-purple-600/60 rounded-full animate-[pulse_1s_ease-in-out_0.4s_infinite]"></div>
                    <div className="w-2 h-16 bg-purple-600/80 rounded-full animate-[pulse_1s_ease-in-out_0.6s_infinite]"></div>
                  </div>
                  <p className="font-mono text-xs text-purple-400 animate-pulse">Growing assertions...</p>
               </div>
             )}
          </section>
        </div>

        {/* Right Column: Detail & Stats */}
        <div className="lg:col-span-5 flex flex-col gap-6 h-full">
            
            {/* Executive Summary */}
            {data && (
                <div className="bg-zinc-900/30 border border-zinc-800 p-5 rounded-xl animate-slide-in">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xs font-mono uppercase text-zinc-500">Executive Summary</h3>
                        <button 
                            onClick={handleCopyReport}
                            className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-zinc-500 hover:text-purple-400 transition-colors group"
                            title="Copy full report to clipboard"
                        >
                            {isCopied ? <Check size={12} className="text-green-400" /> : <Copy size={12} className="group-hover:text-purple-400" />}
                            <span className={isCopied ? 'text-green-400' : ''}>
                                {isCopied ? 'Copied' : 'Copy Report'}
                            </span>
                        </button>
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed font-light">
                        {data.summary}
                    </p>
                </div>
            )}

            {/* Selected Node Details */}
            <div className="flex-1 bg-zinc-900/20 border border-zinc-800/50 rounded-xl p-6 flex flex-col">
              <h2 className="text-xs font-mono uppercase text-zinc-500 mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-zinc-700"></span>
                Node Inspection
              </h2>
              
              {selectedNode ? (
                <div className="flex flex-col gap-6 animate-slide-in">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded border ${
                            selectedNode.type === NodeType.PREDICTION ? 'bg-emerald-950 border-emerald-800 text-emerald-400' :
                            selectedNode.type === NodeType.SCENARIO ? 'bg-purple-950 border-purple-800 text-purple-400' :
                            'bg-zinc-800 border-zinc-700 text-zinc-400'
                        }`}>
                            {selectedNode.type}
                        </span>
                        <span className="text-xs text-zinc-500 font-mono">{selectedNode.timeframe}</span>
                    </div>
                    <p className="text-lg font-medium text-zinc-200 leading-relaxed">
                        {selectedNode.content}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                        <span className="block text-[10px] text-zinc-500 font-mono uppercase mb-1">Confidence</span>
                        <div className="flex items-end gap-2">
                            <span className="text-2xl font-light text-white">{(selectedNode.confidence * 100).toFixed(0)}%</span>
                            <div className="flex-1 h-1.5 bg-zinc-800 rounded-full mb-2">
                                <div className="h-full bg-white rounded-full" style={{ width: `${selectedNode.confidence * 100}%` }}></div>
                            </div>
                        </div>
                     </div>
                     <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                        <span className="block text-[10px] text-zinc-500 font-mono uppercase mb-1">Impact Score</span>
                        <div className="flex items-end gap-2">
                            <span className={`text-2xl font-light ${selectedNode.impactScore > 0 ? 'text-emerald-400' : selectedNode.impactScore < 0 ? 'text-red-400' : 'text-zinc-400'}`}>
                                {selectedNode.impactScore}
                            </span>
                            <span className="text-[10px] text-zinc-600 mb-1.5 font-mono">/ 10</span>
                        </div>
                     </div>
                  </div>

                  <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800/50">
                     <span className="block text-[10px] text-zinc-500 font-mono uppercase mb-2">Affected Sector</span>
                     <div className="flex items-center gap-2 text-sm text-zinc-300">
                        <Activity size={14} />
                        {selectedNode.sector}
                     </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-zinc-700 font-mono text-xs">
                    SELECT A NODE TO INSPECT
                </div>
              )}
            </div>

            {/* Quantitative Visuals */}
            <div className="h-80 bg-zinc-900/20 border border-zinc-800/50 rounded-xl p-6">
                {data ? (
                    <MarketVisuals nodes={data.nodes} />
                ) : (
                    <div className="flex items-center justify-center h-full text-zinc-700 font-mono text-xs">
                        AWAITING CASCADE DATA
                    </div>
                )}
            </div>

        </div>
      </main>
    </div>
  );
}

export default App;