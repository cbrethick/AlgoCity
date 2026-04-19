'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlgorithmType, GridNode, GridState, AlgorithmStep, AlgorithmResult } from '@/types';
import { ALGORITHM_INFO } from '@/lib/algorithmInfo';
import {
  initGridState,
  addRandomWalls,
  addRandomWeights,
  resetGridVisualization,
  generateMazeDFS,
} from '@/lib/gridUtils';
import { dijkstra, bellmanFord, aStar, divideAndConquer } from '@/lib/algorithms';
import Grid from '@/components/Grid';
import ControlBar from '@/components/ControlBar';
import AlgorithmPanel from '@/components/AlgorithmPanel';
import Legend from '@/components/Legend';
import CompareModal from '@/components/CompareModal';
import { BarChart2, Info, ChevronRight } from 'lucide-react';

const ROWS = 22;
const COLS = 42;

interface CompareResult {
  algoId: string;
  nodesVisited: number;
  pathLength: number;
  totalDistance: number;
  time: number;
}

export default function Home() {
  const [dimensions, setDimensions] = useState({ rows: 20, cols: 40 });
  const [gridState, setGridState] = useState<GridState>(() => initGridState(20, 40));
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmType>('dijkstra');
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(40);
  const [drawMode, setDrawMode] = useState<'wall' | 'weight' | 'erase'>('wall');
  const [currentStep, setCurrentStep] = useState<AlgorithmStep | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [stats, setStats] = useState<{ nodesVisited: number; pathLength: number; totalDistance: number } | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [compareResults, setCompareResults] = useState<CompareResult[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [draggingNode, setDraggingNode] = useState<'start' | 'end' | null>(null);
  const [cellSize, setCellSize] = useState(20);

  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPausedRef = useRef(false);
  const stepsRef = useRef<AlgorithmStep[]>([]);
  const stepIndexRef = useRef(0);
  const currentGridRef = useRef<GridState>(gridState);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle dynamic grid sizing with ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        
        // Use a consistent cellSize for "pro" look, but adapt if needed
        const size = Math.max(16, Math.min(24, Math.floor(width / 50)));
        const cols = Math.floor(width / size);
        const rows = Math.floor(height / size);
        
        setCellSize(size);
        setDimensions({ rows, cols });
        setGridState(initGridState(rows, cols));
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  currentGridRef.current = gridState;
  const algoInfo = ALGORITHM_INFO.find(a => a.id === selectedAlgorithm)!;

  function runAlgorithm(state: GridState, algo: AlgorithmType): AlgorithmResult | null {
    if (!state.startNode || !state.endNode) return null;
    const startId = `${state.startNode.row}-${state.startNode.col}`;
    const endId = `${state.endNode.row}-${state.endNode.col}`;
    const grid = state.nodes;

    switch (algo) {
      case 'dijkstra': return dijkstra(grid, startId, endId);
      case 'bellman-ford': return bellmanFord(grid, startId, endId);
      case 'astar': return aStar(grid, startId, endId);
      case 'divide-conquer': return divideAndConquer(grid, startId, endId);
      default: return dijkstra(grid, startId, endId);
    }
  }

  const applyStep = useCallback((step: AlgorithmStep, prevState: GridState): GridState => {
    const newNodes = prevState.nodes.map(row =>
      row.map(node => {
        if (node.id !== step.nodeId) return node;
        if (node.type === 'start' || node.type === 'end') return node;
        switch (step.type) {
          case 'visit': return { ...node, type: 'visited' as const };
          case 'frontier': return { ...node, type: 'frontier' as const };
          case 'current': return { ...node, type: 'current' as const };
          case 'path': return { ...node, type: 'path' as const };
          default: return node;
        }
      })
    );
    return { ...prevState, nodes: newNodes };
  }, []);

  const playAnimation = useCallback((steps: AlgorithmStep[], result: AlgorithmResult) => {
    isPausedRef.current = false;
    setIsPaused(false);

    function animate(idx: number) {
      if (isPausedRef.current) return;
      if (idx >= steps.length) {
        setIsRunning(false);
        setStats({
          nodesVisited: result.nodesVisited,
          pathLength: result.path.length,
          totalDistance: result.totalDistance,
        });
        return;
      }

      const step = steps[idx];
      setCurrentStep(step);
      setStepIndex(idx + 1);

      setGridState(prev => applyStep(step, prev));

      stepIndexRef.current = idx + 1;
      animationRef.current = setTimeout(() => animate(idx + 1), speed);
    }

    animate(stepIndexRef.current);
  }, [speed, applyStep]);

  const handlePlay = useCallback(() => {
    if (isPaused && stepsRef.current.length > 0) {
      isPausedRef.current = false;
      setIsPaused(false);
      const result = runAlgorithm(currentGridRef.current, selectedAlgorithm);
      if (result) playAnimation(stepsRef.current, result);
      return;
    }

    const cleanState = resetGridVisualization(currentGridRef.current);
    setGridState(cleanState);
    setStats(null);
    setCurrentStep(null);
    stepIndexRef.current = 0;

    const result = runAlgorithm(cleanState, selectedAlgorithm);
    if (!result) return;

    stepsRef.current = result.steps;
    setTotalSteps(result.steps.length);
    setIsRunning(true);
    setIsPaused(false);

    playAnimation(result.steps, result);

    setCompareResults(prev => {
      const filtered = prev.filter(r => r.algoId !== selectedAlgorithm);
      return [...filtered, {
        algoId: selectedAlgorithm,
        nodesVisited: result.nodesVisited,
        pathLength: result.path.length,
        totalDistance: result.totalDistance,
        time: result.steps.length * speed,
      }];
    });
  }, [isPaused, selectedAlgorithm, playAnimation, speed]);

  const handlePause = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
    if (animationRef.current) clearTimeout(animationRef.current);
  }, []);

  const handleReset = useCallback(() => {
    isPausedRef.current = true;
    if (animationRef.current) clearTimeout(animationRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setCurrentStep(null);
    setStepIndex(0);
    setStats(null);
    stepsRef.current = [];
    stepIndexRef.current = 0;
    setGridState(prev => resetGridVisualization(prev));
  }, []);

  const handleNodeInteract = useCallback((row: number, col: number, _isDown: boolean) => {
    setGridState(prev => {
      if (row < 0 || row >= prev.nodes.length || col < 0 || col >= prev.nodes[0].length) return prev;
      const node = prev.nodes[row][col];
      if (node.type === 'start' || node.type === 'end') return prev;

      const newNodes = prev.nodes.map(r =>
        r.map(n => {
          if (n.row !== row || n.col !== col) return n;
          if (drawMode === 'erase') return { ...n, type: 'empty' as const, weight: 1 };
          if (drawMode === 'wall') return { ...n, type: n.type === 'wall' ? 'empty' as const : 'wall' as const };
          if (drawMode === 'weight') return { ...n, type: 'empty' as const, weight: n.weight >= 5 ? 1 : n.weight + 1 };
          return n;
        })
      );
      return { ...prev, nodes: newNodes };
    });
  }, [drawMode]);

  const handleRandomWalls = useCallback(() => {
    handleReset();
    setGridState(prev => addRandomWalls(resetGridVisualization(prev)));
  }, [handleReset]);

  const handleRandomWeights = useCallback(() => {
    handleReset();
    setGridState(prev => addRandomWeights(resetGridVisualization(prev)));
  }, [handleReset]);

  const handleGenerateMaze = useCallback(() => {
    handleReset();
    setGridState(prev => generateMazeDFS(resetGridVisualization(prev)));
  }, [handleReset]);
  
  // Update the return statement with the new styling
  return (
    <div className="h-screen bg-dark-base text-slate-200 flex flex-col font-sans selection:bg-neon-cyan/30 overflow-hidden relative">
      {/* Dynamic scanlines */}
      <div className="fixed inset-0 pointer-events-none z-50 subtle-scanline opacity-20" />
      
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-20 border-b border-white/5 glass-panel"
      >
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="w-10 h-10 border border-neon-cyan/50 rounded-xl flex items-center justify-center bg-neon-cyan/5 transition-all group-hover:shadow-[0_0_20px_rgba(0,209,255,0.3)]">
                  <span className="text-neon-cyan font-serif font-bold text-lg">A</span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-neon-green rounded-full border-2 border-dark-base animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-serif font-bold text-white tracking-tight leading-none mb-1">
                  AlgoCity <span className="text-neon-cyan/80">Pro</span>
                </h1>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">
                  Advanced Pathfinding Visualization Engine
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowInfo(v => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/5 hover:border-neon-cyan/30 text-slate-400 hover:text-neon-cyan transition-all text-xs font-medium"
            >
              <Info size={14} /> SYSTEM INFO
            </button>
            <button
              onClick={() => setShowCompare(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/5 hover:border-neon-amber/30 text-slate-400 hover:text-neon-amber transition-all text-xs font-medium"
            >
              <BarChart2 size={14} /> COMPARISON ({compareResults.length})
            </button>
          </div>
        </div>
      </motion.header>

      {/* Info banner */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-white/5 bg-dark-panel/40 backdrop-blur-xl overflow-hidden z-20 relative"
          >
            <div className="px-6 py-6 grid grid-cols-4 gap-6">
              {[
                { color: 'var(--neon-amber)', paradigm: 'Greedy', algo: "Dijkstra's", desc: 'Strategic node selection based on cumulative weight. Guaranteed shortest path.' },
                { color: 'var(--neon-cyan)', paradigm: 'DP', algo: 'Bellman-Ford', desc: 'Systematic edge relaxation across multiple passes. Handles dynamic edge weights.' },
                { color: 'var(--neon-green)', paradigm: 'Divide & Conquer', algo: 'Bidirectional BFS', desc: 'Parallel frontiers meeting at the intersection. Optimized for rapid convergence.' },
                { color: 'var(--neon-purple)', paradigm: 'Heuristic', algo: 'A* Search', desc: 'Informed traversal using Euclidean distance heuristics. Peak operational efficiency.' },
              ].map(item => (
                <div key={item.algo} className="rounded-xl border border-white/5 p-4 bg-white/[0.02]">
                  <div className="font-mono tracking-widest text-[9px] uppercase mb-2 opacity-60" style={{ color: item.color }}>{item.paradigm}</div>
                  <h3 className="font-serif font-bold text-lg text-white mb-2">{item.algo}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Control bar */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative z-20"
      >
        <ControlBar
          selectedAlgorithm={selectedAlgorithm}
          onAlgorithmChange={(a) => { handleReset(); setSelectedAlgorithm(a); }}
          isRunning={isRunning}
          isPaused={isPaused}
          onPlay={handlePlay}
          onPause={handlePause}
          onReset={handleReset}
          onRandomWalls={handleRandomWalls}
          onRandomWeights={handleRandomWeights}
          onGenerateMaze={handleGenerateMaze}
          speed={speed}
          onSpeedChange={setSpeed}
          drawMode={drawMode}
          onDrawModeChange={setDrawMode}
        />
      </motion.div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden relative z-10 bg-dark-base">
        {/* Decorative background */}
        <div className="absolute inset-0 city-grid-bg opacity-30 pointer-events-none" />

        {/* Grid area */}
        <motion.div 
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex-1 flex items-center justify-center overflow-hidden"
        >
          <div className="flex flex-col w-full h-full max-w-[100%] max-h-[100%]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(0,209,255,0.8)]" />
                <h2 className="text-[10px] font-mono text-slate-500 tracking-[0.3em] uppercase">
                  Spatial Network Topology — {dimensions.rows}×{dimensions.cols}
                </h2>
              </div>
              {isRunning && (
                <div className="flex items-center gap-3 text-[10px] font-mono text-neon-cyan">
                  <span className="animate-pulse">● EXECUTION IN PROGRESS</span>
                  <span className="text-slate-600">STEP {stepIndex}/{totalSteps}</span>
                </div>
              )}
            </div>

            <div 
              ref={containerRef}
              className="flex-1 flex items-center justify-center overflow-hidden"
            >
              <Grid
                nodes={gridState.nodes}
                onNodeInteract={handleNodeInteract}
                cellSize={cellSize}
                selectedAlgorithm={selectedAlgorithm}
              />
            </div>
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-80 flex-shrink-0 glass-panel border-l border-white/5 overflow-y-auto p-6"
        >
          <AlgorithmPanel
            info={algoInfo}
            currentStep={currentStep}
            stepIndex={stepIndex}
            totalSteps={totalSteps}
            stats={stats}
          />
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-dark-panel/80 px-6 py-3 flex items-center justify-between z-20 relative">
        <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">
          Engine Build v2.4.0 • Distributed Pathfinding Neural Core
        </div>
        <Legend />
        <div className="flex items-center gap-4 text-[9px] font-mono text-slate-600">
          <span className="hover:text-neon-cyan transition-colors cursor-default">SYSTEM READY</span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="hover:text-neon-green transition-colors cursor-default">LATENCY: 4ms</span>
        </div>
      </footer>

      {/* Compare Modal */}
      <CompareModal
        isOpen={showCompare}
        onClose={() => setShowCompare(false)}
        results={compareResults}
      />
    </div>
  );
}
