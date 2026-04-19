export type NodeType = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path' | 'current' | 'frontier';

export interface GridNode {
  id: string;
  row: number;
  col: number;
  type: NodeType;
  weight: number;
  gCost: number;   // cost from start
  fCost: number;   // gCost + heuristic
  parent: string | null;
  isVisited: boolean;
  isInPath: boolean;
  distanceLabel?: number;
}

export type AlgorithmType = 'dijkstra' | 'bellman-ford' | 'divide-conquer' | 'astar';

export interface AlgorithmStep {
  nodeId: string;
  type: 'visit' | 'frontier' | 'path' | 'current';
  distance?: number;
  description: string;
  phase?: string;
}

export interface AlgorithmResult {
  steps: AlgorithmStep[];
  path: string[];
  totalDistance: number;
  nodesVisited: number;
  timeComplexity: string;
  spaceComplexity: string;
  paradigm: string;
}

export interface AlgorithmInfo {
  id: AlgorithmType;
  name: string;
  paradigm: string;
  paradigmColor: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  realWorldUse: string;
  prosCons: { pros: string[]; cons: string[] };
  pseudocode: string[];
}

export interface GridState {
  nodes: GridNode[][];
  rows: number;
  cols: number;
  startNode: { row: number; col: number } | null;
  endNode: { row: number; col: number } | null;
}
