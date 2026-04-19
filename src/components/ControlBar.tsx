'use client';

import { AlgorithmType } from '@/types';
import { ALGORITHM_INFO } from '@/lib/algorithmInfo';
import { Play, Pause, RotateCcw, Shuffle, Layers, Zap, Grid } from 'lucide-react';
import { motion } from 'framer-motion';

interface ControlBarProps {
  selectedAlgorithm: AlgorithmType;
  onAlgorithmChange: (algo: AlgorithmType) => void;
  isRunning: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onRandomWalls: () => void;
  onRandomWeights: () => void;
  onGenerateMaze: () => void;
  speed: number;
  onSpeedChange: (s: number) => void;
  drawMode: 'wall' | 'weight' | 'erase';
  onDrawModeChange: (m: 'wall' | 'weight' | 'erase') => void;
}

export default function ControlBar({
  selectedAlgorithm,
  onAlgorithmChange,
  isRunning,
  isPaused,
  onPlay,
  onPause,
  onReset,
  onRandomWalls,
  onRandomWeights,
  onGenerateMaze,
  speed,
  onSpeedChange,
  drawMode,
  onDrawModeChange,
}: ControlBarProps) {
  const paradigmColors: Record<string, string> = {
    'Greedy': 'var(--neon-amber)',
    'Dynamic Programming': 'var(--neon-cyan)',
    'Divide & Conquer': 'var(--neon-green)',
    'Informed Heuristic': 'var(--neon-purple)',
  };

  return (
    <div className="border-b border-white/5 bg-dark-panel/40 backdrop-blur-xl px-6 py-4 shadow-xl relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/4 w-1/2 h-full bg-neon-cyan/5 blur-[80px] pointer-events-none" />
      
      <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">

        {/* Algorithm selector */}
        <div className="flex items-center gap-2 flex-wrap">
          {ALGORITHM_INFO.map((algo) => {
            const color = paradigmColors[algo.paradigm] || 'var(--neon-cyan)';
            const isSelected = selectedAlgorithm === algo.id;
            return (
              <motion.button
                key={algo.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onAlgorithmChange(algo.id)}
                className={`relative px-4 py-2 rounded-xl text-left transition-all border ${
                  isSelected ? 'border-neon-cyan/30' : 'border-white/5 hover:border-white/10'
                }`}
                style={{
                  background: isSelected ? 'rgba(0, 209, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                  boxShadow: isSelected ? '0 4px 15px rgba(0, 209, 255, 0.15)' : 'none',
                }}
              >
                <div className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-40 mb-1" style={{ color: isSelected ? color : '#94a3b8' }}>
                  {algo.paradigm}
                </div>
                <div className={`text-sm font-serif font-bold ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                  {algo.name}
                </div>
                {isSelected && (
                  <motion.div
                    layoutId="activeGlow"
                    className="absolute -bottom-[1px] left-4 right-4 h-[2px] bg-neon-cyan shadow-[0_0_8px_rgba(0,209,255,1)]"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center gap-6">
          {/* Play/Pause/Reset */}
          <div className="flex items-center gap-2 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 shadow-inner">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isRunning && !isPaused ? onPause : onPlay}
              className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-mono text-xs font-bold tracking-widest transition-all ${
                isRunning && !isPaused 
                  ? 'bg-neon-amber/20 text-neon-amber border border-neon-amber/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
                  : 'bg-neon-green/20 text-neon-green border border-neon-green/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
              }`}
            >
              {isRunning && !isPaused ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
              {isRunning && !isPaused ? 'PAUSE' : 'INITIALIZE'}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="flex items-center justify-center w-11 h-11 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 transition-all"
              title="Reset System"
            >
              <RotateCcw size={16} />
            </motion.button>
          </div>

          {/* Separation line */}
          <div className="h-10 w-px bg-white/5" />

          {/* Draw & Map controls */}
          <div className="flex items-center gap-4">
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
              {(['wall', 'weight', 'erase'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onDrawModeChange(mode)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-wider transition-all ${
                    drawMode === mode 
                      ? 'bg-neon-cyan/20 text-neon-cyan shadow-sm border border-neon-cyan/10' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {mode.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={onGenerateMaze}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all"
                title="Generate Maze"
              >
                <Grid size={14} />
              </button>
              <button
                onClick={onRandomWalls}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all"
                title="Random Walls"
              >
                <Shuffle size={14} />
              </button>
            </div>
          </div>

          <div className="h-10 w-px bg-white/5" />

          {/* Speed */}
          <div className="flex flex-col gap-1 w-24">
            <div className="flex justify-between items-center px-1">
              <span className="text-[9px] font-mono text-slate-500 tracking-wider">LATENCY</span>
              <span className="text-[9px] font-mono text-neon-cyan">{speed}ms</span>
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={10}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="accent-neon-cyan h-1 w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
