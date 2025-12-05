import React, { useMemo } from 'react';
import { CascadeNode, NodeType } from '../types';
import { ArrowRight, Circle, TrendingUp, TrendingDown, AlertTriangle, Activity } from 'lucide-react';

interface TreeProps {
  nodes: CascadeNode[];
  onNodeSelect: (node: CascadeNode) => void;
  selectedNodeId?: string;
}

interface TreeNodeProps {
  node: CascadeNode;
  children: CascadeNode[];
  allNodes: CascadeNode[];
  depth: number;
  onNodeSelect: (node: CascadeNode) => void;
  selectedNodeId?: string;
}

const getTypeColor = (type: NodeType) => {
  switch (type) {
    case NodeType.ROOT: return 'border-white text-white bg-zinc-800';
    case NodeType.IMPLICATION: return 'border-blue-500 text-blue-400 bg-blue-950/30';
    case NodeType.SCENARIO: return 'border-purple-500 text-purple-400 bg-purple-950/30';
    case NodeType.PREDICTION: return 'border-emerald-500 text-emerald-400 bg-emerald-950/30';
    default: return 'border-zinc-500 text-zinc-400';
  }
};

const getTypeIcon = (type: NodeType) => {
  switch (type) {
    case NodeType.ROOT: return <Circle size={14} />;
    case NodeType.IMPLICATION: return <ArrowRight size={14} />;
    case NodeType.SCENARIO: return <Activity size={14} />;
    case NodeType.PREDICTION: return <TrendingUp size={14} />;
    default: return <Circle size={14} />;
  }
};

const TreeNode: React.FC<TreeNodeProps> = ({ node, children, allNodes, depth, onNodeSelect, selectedNodeId }) => {
  const isSelected = selectedNodeId === node.id;
  
  // Stagger animation delay based on depth and index logic could be added here, 
  // but we'll stick to CSS classes for simplicity.

  return (
    <div className={`flex flex-col relative ${depth > 0 ? 'ml-8' : ''}`}>
      {/* Connector Line */}
      {depth > 0 && (
        <div className="absolute -left-8 top-5 w-8 h-[1px] bg-zinc-700"></div>
      )}
      {depth > 0 && (
         <div className="absolute -left-8 -top-0 h-[22px] w-[1px] bg-zinc-700"></div>
      )}
      
      {/* Node Content */}
      <div 
        onClick={() => onNodeSelect(node)}
        className={`
          relative group cursor-pointer mb-3 p-3 rounded-lg border 
          transition-all duration-200 animate-slide-in
          ${getTypeColor(node.type)}
          ${isSelected ? 'ring-2 ring-offset-2 ring-offset-zinc-900 ring-zinc-500 scale-[1.02]' : 'hover:border-opacity-100 border-opacity-60'}
        `}
        style={{ animationDelay: `${depth * 100}ms` }}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="opacity-70">{getTypeIcon(node.type)}</span>
          <span className="text-xs font-mono uppercase tracking-wider opacity-60">{node.type}</span>
          <span className="ml-auto text-xs font-mono opacity-50">{node.timeframe}</span>
        </div>
        
        <p className="text-sm font-medium leading-snug">
          {node.content}
        </p>

        {/* Mini stats */}
        <div className="flex items-center gap-3 mt-2 text-xs opacity-60 font-mono">
            <span className="flex items-center gap-1">
                Conf: {(node.confidence * 100).toFixed(0)}%
            </span>
            <span className={`flex items-center gap-1 ${node.impactScore > 0 ? 'text-green-400' : node.impactScore < 0 ? 'text-red-400' : 'text-zinc-400'}`}>
                Imp: {node.impactScore > 0 ? '+' : ''}{node.impactScore}
            </span>
            <span>{node.sector}</span>
        </div>
      </div>

      {/* Recursive Children */}
      <div className="flex flex-col relative border-l border-zinc-800 ml-4 pl-0">
          {children.map(child => (
            <TreeNode 
              key={child.id} 
              node={child} 
              allNodes={allNodes} 
              children={allNodes.filter(n => n.parentId === child.id)} 
              depth={depth + 1}
              onNodeSelect={onNodeSelect}
              selectedNodeId={selectedNodeId}
            />
          ))}
      </div>
    </div>
  );
};

export const AnalysisTree: React.FC<TreeProps> = ({ nodes, onNodeSelect, selectedNodeId }) => {
  const rootNode = useMemo(() => nodes.find(n => n.parentId === null), [nodes]);
  const otherNodes = useMemo(() => nodes, [nodes]); // Pass full list to children for filtering

  if (!rootNode) return <div className="text-zinc-500 text-center p-10 font-mono">Waiting for ignition...</div>;

  return (
    <div className="w-full overflow-x-auto pb-10">
      <div className="min-w-[300px]">
         <TreeNode 
            node={rootNode} 
            children={otherNodes.filter(n => n.parentId === rootNode.id)} 
            allNodes={otherNodes} 
            depth={0} 
            onNodeSelect={onNodeSelect}
            selectedNodeId={selectedNodeId}
         />
      </div>
    </div>
  );
};
