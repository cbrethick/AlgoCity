import { GridNode, GridState } from '@/types';

export function createGrid(rows: number, cols: number): GridNode[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => createNode(row, col))
  );
}

export function createNode(row: number, col: number): GridNode {
  return {
    id: `${row}-${col}`,
    row,
    col,
    type: 'empty',
    weight: 1,
    gCost: Infinity,
    fCost: Infinity,
    parent: null,
    isVisited: false,
    isInPath: false,
  };
}

export function initGridState(rows: number, cols: number): GridState {
  const nodes = createGrid(rows, cols);
  const startRow = Math.floor(rows / 2);
  const startCol = Math.floor(cols * 0.2);
  const endRow = Math.floor(rows / 2);
  const endCol = Math.floor(cols * 0.8);

  nodes[startRow][startCol].type = 'start';
  nodes[endRow][endCol].type = 'end';

  return {
    nodes,
    rows,
    cols,
    startNode: { row: startRow, col: startCol },
    endNode: { row: endRow, col: endCol },
  };
}

export function addRandomWalls(state: GridState, density = 0.28): GridState {
  const nodes = state.nodes.map(row =>
    row.map(node => {
      if (node.type === 'start' || node.type === 'end') return node;
      if (Math.random() < density) return { ...node, type: 'wall' as const };
      return node;
    })
  );
  return { ...state, nodes };
}

export function addRandomWeights(state: GridState): GridState {
  const nodes = state.nodes.map(row =>
    row.map(node => {
      if (node.type === 'wall' || node.type === 'start' || node.type === 'end') return node;
      const w = Math.random() < 0.3 ? Math.floor(Math.random() * 5) + 2 : 1;
      return { ...node, weight: w };
    })
  );
  return { ...state, nodes };
}

export function resetGridVisualization(state: GridState): GridState {
  const nodes = state.nodes.map(row =>
    row.map(node => {
      if (node.type === 'visited' || node.type === 'path' || node.type === 'frontier' || node.type === 'current') {
        return { ...node, type: 'empty' as const, isVisited: false, isInPath: false, parent: null };
      }
      return { ...node, isVisited: false, isInPath: false, parent: null };
    })
  );
  return { ...state, nodes };
}

export function flattenGrid(grid: GridNode[][]): GridNode[] {
  return grid.flat();
}

export function getNodeColor(node: GridNode): string {
  switch (node.type) {
    case 'wall': return '#1a2540';
    case 'start': return '#39ff14';
    case 'end': return '#ff3131';
    case 'visited': return '#0a4a7a';
    case 'frontier': return '#ffaa00';
    case 'path': return '#ffaa00';
    case 'current': return '#bf5fff';
    default:
      if (node.weight > 3) return '#0d2040';
      if (node.weight > 1) return '#0a1830';
      return '#0a0f1e';
  }
}

export function generateMazeDFS(state: GridState): GridState {
  const { rows, cols } = state;
  const nodes = state.nodes.map(row =>
    row.map(node => {
      if (node.type === 'start' || node.type === 'end') return node;
      return { ...node, type: 'wall' as const };
    })
  );

  const visited = new Set<string>();
  
  function carve(r: number, c: number) {
    visited.add(`${r}-${c}`);
    if (nodes[r][c].type !== 'start' && nodes[r][c].type !== 'end') {
      nodes[r][c] = { ...nodes[r][c], type: 'empty' };
    }

    const dirs = [[-2,0],[2,0],[0,-2],[0,2]].sort(() => Math.random() - 0.5);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      const mid_r = r + dr / 2;
      const mid_c = c + dc / 2;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(`${nr}-${nc}`)) {
        visited.add(`${mid_r}-${mid_c}`);
        if (nodes[mid_r][mid_c].type !== 'start' && nodes[mid_r][mid_c].type !== 'end') {
          nodes[mid_r][mid_c] = { ...nodes[mid_r][mid_c], type: 'empty' };
        }
        carve(nr, nc);
      }
    }
  }

  const startR = state.startNode ? state.startNode.row : 1;
  const startC = state.startNode ? state.startNode.col : 1;
  carve(startR % 2 === 0 ? startR + 1 : startR, startC % 2 === 0 ? startC + 1 : startC);

  return { ...state, nodes };
}
