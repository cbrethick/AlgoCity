import { GridNode, AlgorithmResult, AlgorithmStep } from '@/types';

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function getNeighbors(node: GridNode, grid: GridNode[][]): GridNode[] {
  const neighbors: GridNode[] = [];
  const { row, col } = node;
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of dirs) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].type !== 'wall') {
      neighbors.push(grid[nr][nc]);
    }
  }
  return neighbors;
}

function reconstructPath(
  endNode: GridNode,
  nodeMap: Map<string, GridNode>
): string[] {
  const path: string[] = [];
  let current: GridNode | undefined = endNode;
  while (current) {
    path.unshift(current.id);
    current = current.parent ? nodeMap.get(current.parent) : undefined;
  }
  return path;
}

function heuristic(a: GridNode, b: GridNode): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

// ─────────────────────────────────────────────
// 1. DIJKSTRA'S — Greedy / Priority Queue
// ─────────────────────────────────────────────
export function dijkstra(
  grid: GridNode[][],
  startId: string,
  endId: string
): AlgorithmResult {
  const steps: AlgorithmStep[] = [];
  const nodeMap = new Map<string, GridNode>();
  const dist = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const visited = new Set<string>();

  for (const row of grid) {
    for (const node of row) {
      const clone = { ...node, parent: null };
      nodeMap.set(node.id, clone);
      dist.set(node.id, Infinity);
      parent.set(node.id, null);
    }
  }

  dist.set(startId, 0);

  // Simple min-priority queue (array-based for clarity)
  const pq: { id: string; dist: number }[] = [{ id: startId, dist: 0 }];

  while (pq.length > 0) {
    pq.sort((a, b) => a.dist - b.dist);
    const { id: currId } = pq.shift()!;
    if (visited.has(currId)) continue;
    visited.add(currId);

    const curr = nodeMap.get(currId)!;

    steps.push({
      nodeId: currId,
      type: 'visit',
      distance: dist.get(currId),
      description: `Visiting node (${curr.row},${curr.col}) with dist=${dist.get(currId)?.toFixed(1)}`,
      phase: 'Greedy Selection',
    });

    if (currId === endId) break;

    for (const neighbor of getNeighbors(curr, grid)) {
      if (visited.has(neighbor.id)) continue;
      const newDist = dist.get(currId)! + neighbor.weight;
      if (newDist < dist.get(neighbor.id)!) {
        dist.set(neighbor.id, newDist);
        parent.set(neighbor.id, currId);
        const nb = nodeMap.get(neighbor.id)!;
        nodeMap.set(neighbor.id, { ...nb, parent: currId });
        pq.push({ id: neighbor.id, dist: newDist });
        steps.push({
          nodeId: neighbor.id,
          type: 'frontier',
          distance: newDist,
          description: `Adding (${neighbor.row},${neighbor.col}) to frontier with dist=${newDist.toFixed(1)}`,
          phase: 'Relaxation',
        });
      }
    }
  }

  const endNode = nodeMap.get(endId)!;
  const path = dist.get(endId) !== Infinity ? reconstructPath(endNode, nodeMap) : [];
  path.forEach(id => {
    if (id !== startId && id !== endId) {
      steps.push({ nodeId: id, type: 'path', description: 'Shortest path node', phase: 'Path' });
    }
  });

  return {
    steps,
    path,
    totalDistance: dist.get(endId) ?? Infinity,
    nodesVisited: visited.size,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    paradigm: 'Greedy',
  };
}

// ─────────────────────────────────────────────
// 2. BELLMAN-FORD — Dynamic Programming
// ─────────────────────────────────────────────
export function bellmanFord(
  grid: GridNode[][],
  startId: string,
  endId: string
): AlgorithmResult {
  const steps: AlgorithmStep[] = [];
  const nodeMap = new Map<string, GridNode>();
  const dist = new Map<string, number>();
  const parent = new Map<string, string | null>();

  // Build edge list
  const edges: { u: string; v: string; w: number }[] = [];
  const allNodes: GridNode[] = [];

  for (const row of grid) {
    for (const node of row) {
      const clone = { ...node };
      nodeMap.set(node.id, clone);
      dist.set(node.id, Infinity);
      parent.set(node.id, null);
      allNodes.push(clone);

      if (node.type !== 'wall') {
        for (const neighbor of getNeighbors(node, grid)) {
          edges.push({ u: node.id, v: neighbor.id, w: neighbor.weight });
        }
      }
    }
  }

  dist.set(startId, 0);
  const V = allNodes.filter(n => n.type !== 'wall').length;

  // Relax V-1 times
  for (let iteration = 0; iteration < Math.min(V - 1, 8); iteration++) {
    let updated = false;
    for (const { u, v, w } of edges) {
      const distU = dist.get(u)!;
      if (distU === Infinity) continue;
      const newDist = distU + w;
      if (newDist < dist.get(v)!) {
        dist.set(v, newDist);
        parent.set(v, u);
        const vNode = nodeMap.get(v)!;
        nodeMap.set(v, { ...vNode, parent: u });
        updated = true;

        const node = nodeMap.get(v)!;
        steps.push({
          nodeId: v,
          type: iteration % 2 === 0 ? 'visit' : 'frontier',
          distance: newDist,
          description: `Iter ${iteration + 1}: Relaxing edge to (${node.row},${node.col}), dist=${newDist.toFixed(1)}`,
          phase: `DP Iteration ${iteration + 1}`,
        });
      }
    }
    if (!updated) break;
  }

  const endNode = nodeMap.get(endId)!;
  const path = dist.get(endId) !== Infinity ? reconstructPath(endNode, nodeMap) : [];
  path.forEach(id => {
    if (id !== startId && id !== endId) {
      steps.push({ nodeId: id, type: 'path', description: 'Shortest path node', phase: 'Path' });
    }
  });

  return {
    steps,
    path,
    totalDistance: dist.get(endId) ?? Infinity,
    nodesVisited: steps.filter(s => s.type === 'visit').length,
    timeComplexity: 'O(V × E)',
    spaceComplexity: 'O(V)',
    paradigm: 'Dynamic Programming',
  };
}

// ─────────────────────────────────────────────
// 3. A* — Informed Search (Divide & Conquer + Heuristic)
// ─────────────────────────────────────────────
export function aStar(
  grid: GridNode[][],
  startId: string,
  endId: string
): AlgorithmResult {
  const steps: AlgorithmStep[] = [];
  const nodeMap = new Map<string, GridNode>();
  const gCost = new Map<string, number>();
  const fCost = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const visited = new Set<string>();

  let endNode: GridNode | null = null;

  for (const row of grid) {
    for (const node of row) {
      const clone = { ...node, parent: null };
      nodeMap.set(node.id, clone);
      gCost.set(node.id, Infinity);
      fCost.set(node.id, Infinity);
      parent.set(node.id, null);
      if (node.id === endId) endNode = clone;
    }
  }

  gCost.set(startId, 0);
  const startNode = nodeMap.get(startId)!;
  fCost.set(startId, heuristic(startNode, endNode!));

  const openSet: string[] = [startId];

  while (openSet.length > 0) {
    openSet.sort((a, b) => fCost.get(a)! - fCost.get(b)!);
    const currId = openSet.shift()!;
    if (visited.has(currId)) continue;
    visited.add(currId);

    const curr = nodeMap.get(currId)!;

    steps.push({
      nodeId: currId,
      type: 'current',
      distance: gCost.get(currId),
      description: `A* visiting (${curr.row},${curr.col}), g=${gCost.get(currId)?.toFixed(1)}, f=${fCost.get(currId)?.toFixed(1)}`,
      phase: 'Heuristic Guided',
    });

    if (currId === endId) break;

    for (const neighbor of getNeighbors(curr, grid)) {
      if (visited.has(neighbor.id)) continue;
      const tentativeG = gCost.get(currId)! + neighbor.weight;
      if (tentativeG < gCost.get(neighbor.id)!) {
        gCost.set(neighbor.id, tentativeG);
        const h = heuristic(neighbor, endNode!);
        fCost.set(neighbor.id, tentativeG + h);
        parent.set(neighbor.id, currId);
        nodeMap.set(neighbor.id, { ...neighbor, parent: currId });
        openSet.push(neighbor.id);
        steps.push({
          nodeId: neighbor.id,
          type: 'frontier',
          distance: tentativeG,
          description: `Frontier: (${neighbor.row},${neighbor.col}), h=${h.toFixed(1)}`,
          phase: 'Open Set',
        });
      }
    }
  }

  const end = nodeMap.get(endId)!;
  const path = gCost.get(endId) !== Infinity ? reconstructPath(end, nodeMap) : [];
  path.forEach(id => {
    if (id !== startId && id !== endId) {
      steps.push({ nodeId: id, type: 'path', description: 'Optimal path node', phase: 'Path' });
    }
  });

  return {
    steps,
    path,
    totalDistance: gCost.get(endId) ?? Infinity,
    nodesVisited: visited.size,
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V)',
    paradigm: 'Informed Search (Divide & Conquer)',
  };
}

// ─────────────────────────────────────────────
// 4. DIVIDE & CONQUER — BFS Bidirectional
// ─────────────────────────────────────────────
export function divideAndConquer(
  grid: GridNode[][],
  startId: string,
  endId: string
): AlgorithmResult {
  const steps: AlgorithmStep[] = [];
  const nodeMap = new Map<string, GridNode>();

  for (const row of grid) {
    for (const node of row) {
      nodeMap.set(node.id, { ...node, parent: null });
    }
  }

  // Two frontiers: from start and from end
  const frontierA = new Set<string>([startId]);
  const frontierB = new Set<string>([endId]);
  const visitedA = new Map<string, string | null>([[startId, null]]);
  const visitedB = new Map<string, string | null>([[endId, null]]);

  let meetingPoint: string | null = null;
  let phase = 0;

  while (frontierA.size > 0 && frontierB.size > 0 && !meetingPoint) {
    phase++;
    // Expand from A
    const nextA = new Set<string>();
    for (const currId of Array.from(frontierA)) {
      const curr = nodeMap.get(currId)!;
      steps.push({
        nodeId: currId,
        type: 'visit',
        description: `[Forward] Expanding (${curr.row},${curr.col})`,
        phase: `Divide Phase ${phase} — Forward`,
      });
      for (const nb of getNeighbors(curr, grid)) {
        if (!visitedA.has(nb.id)) {
          visitedA.set(nb.id, currId);
          nextA.add(nb.id);
          steps.push({
            nodeId: nb.id,
            type: 'frontier',
            description: `[Forward] Frontier (${nb.row},${nb.col})`,
            phase: `Divide Phase ${phase} — Forward`,
          });
          if (visitedB.has(nb.id)) {
            meetingPoint = nb.id;
            break;
          }
        }
      }
      if (meetingPoint) break;
    }
    frontierA.clear();
    nextA.forEach(id => frontierA.add(id));
    if (meetingPoint) break;

    // Expand from B
    const nextB = new Set<string>();
    for (const currId of Array.from(frontierB)) {
      const curr = nodeMap.get(currId)!;
      steps.push({
        nodeId: currId,
        type: 'current',
        description: `[Backward] Expanding (${curr.row},${curr.col})`,
        phase: `Conquer Phase ${phase} — Backward`,
      });
      for (const nb of getNeighbors(curr, grid)) {
        if (!visitedB.has(nb.id)) {
          visitedB.set(nb.id, currId);
          nextB.add(nb.id);
          steps.push({
            nodeId: nb.id,
            type: 'frontier',
            description: `[Backward] Frontier (${nb.row},${nb.col})`,
            phase: `Conquer Phase ${phase} — Backward`,
          });
          if (visitedA.has(nb.id)) {
            meetingPoint = nb.id;
            break;
          }
        }
      }
      if (meetingPoint) break;
    }
    frontierB.clear();
    nextB.forEach(id => frontierB.add(id));
  }

  // Reconstruct path from both sides
  const path: string[] = [];
  if (meetingPoint) {
    const halfA: string[] = [];
    let curr: string | null = meetingPoint;
    while (curr) {
      halfA.unshift(curr);
      curr = visitedA.get(curr) ?? null;
    }
    const halfB: string[] = [];
    curr = visitedB.get(meetingPoint) ?? null;
    while (curr) {
      halfB.push(curr);
      curr = visitedB.get(curr) ?? null;
    }
    path.push(...halfA, ...halfB);
  }

  path.forEach(id => {
    if (id !== startId && id !== endId) {
      steps.push({ nodeId: id, type: 'path', description: 'Meeting path', phase: 'Merge' });
    }
  });

  return {
    steps,
    path,
    totalDistance: path.length - 1,
    nodesVisited: visitedA.size + visitedB.size,
    timeComplexity: 'O(b^(d/2))',
    spaceComplexity: 'O(b^(d/2))',
    paradigm: 'Divide & Conquer',
  };
}
