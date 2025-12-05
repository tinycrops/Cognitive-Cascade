export enum NodeType {
  ROOT = 'ROOT',
  IMPLICATION = 'IMPLICATION',
  SCENARIO = 'SCENARIO',
  PREDICTION = 'PREDICTION',
}

export interface CascadeNode {
  id: string;
  parentId: string | null;
  type: NodeType;
  content: string;
  confidence: number; // 0 to 1
  impactScore: number; // -10 to 10 (Negative to Positive impact)
  timeframe: string;
  sector: string;
}

export interface CascadeResponse {
  nodes: CascadeNode[];
  summary: string;
}

export interface ChartDataPoint {
  sector: string;
  bullish: number;
  bearish: number;
  uncertainty: number;
}
