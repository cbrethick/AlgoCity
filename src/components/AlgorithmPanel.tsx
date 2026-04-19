'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlgorithmInfo, AlgorithmStep } from '@/types';
import { CheckCircle, XCircle, Clock, Database, Zap } from 'lucide-react';

interface AlgorithmPanelProps {
  info: AlgorithmInfo;
  currentStep: AlgorithmStep | null;
  stepIndex: number;
  totalSteps: number;
  stats: {
    nodesVisited: number;
    pathLength: number;
    totalDistance: number;
  } | null;
}

export default function AlgorithmPanel({
  info,
  currentStep,
  stepIndex,
  totalSteps,
  stats,
}: AlgorithmPanelProps) {
  const paradigmColors: Record<string, string> = {
    'Greedy': 'var(--neon-amber)',
    'Dynamic Programming': 'var(--neon-cyan)',
    'Divide & Conquer': 'var(--neon-green)',
    'Heuristic': 'var(--neon-purple)',
  };
  const color = paradigmColors[info.paradigm] || 'var(--neon-cyan)';

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Header */}
      <div className="rounded-2xl border border-white/5 p-5 glass-panel-light relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 blur-[40px] opacity-20 pointer-events-none" style={{ backgroundColor: color }} />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }} />
          <span className="text-[10px] font-mono tracking-[0.3em] uppercase opacity-60" style={{ color }}>
            {info.paradigm}
          </span>
        </div>
        <h2 className="text-2xl font-serif font-bold text-white mb-2 leading-tight">{info.name}</h2>
        <p className="text-xs text-slate-400 leading-relaxed font-light">{info.description}</p>
      </div>

      {/* Complexity */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 opacity-40">
            <Clock size={12} />
            <span className="text-[9px] font-mono uppercase tracking-widest">Time</span>
          </div>
          <div className="font-serif font-semibold text-sm text-neon-amber/90">{info.timeComplexity}</div>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 opacity-40">
            <Database size={12} />
            <span className="text-[9px] font-mono uppercase tracking-widest">Space</span>
          </div>
          <div className="font-serif font-semibold text-sm text-neon-cyan/90">{info.spaceComplexity}</div>
        </div>
      </div>

      {/* Current step log */}
      <AnimatePresence mode="wait">
        {currentStep && (
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="rounded-xl border border-neon-cyan/20 bg-neon-cyan/5 p-4 relative"
          >
            <div className="flex items-center justify-between mb-3 border-b border-neon-cyan/10 pb-2">
              <span className="text-[9px] font-mono text-neon-cyan/60 uppercase tracking-widest font-bold">Live Execution Trace</span>
              <span className="text-[10px] font-mono text-neon-cyan font-bold">
                {stepIndex} / {totalSteps}
              </span>
            </div>
            {currentStep.phase && (
              <div className="text-[10px] font-mono mb-2 uppercase tracking-tight text-white/80">
                {currentStep.phase}
              </div>
            )}
            <div className="text-xs text-slate-300 font-sans leading-relaxed italic">
              &quot;{currentStep.description}&quot;
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-lg"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-neon-cyan" />
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-white/40">Operational Metrics</span>
          </div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-serif font-bold text-white leading-none">{stats.nodesVisited}</div>
              <div className="text-[9px] text-slate-500 uppercase tracking-tighter mt-2 font-mono">Visited</div>
            </div>
            <div>
              <div className="text-2xl font-serif font-bold text-white leading-none">{stats.pathLength}</div>
              <div className="text-[9px] text-slate-500 uppercase tracking-tighter mt-2 font-mono">Length</div>
            </div>
            <div>
              <div className="text-2xl font-serif font-bold leading-none" style={{ color }}>
                {stats.totalDistance === Infinity ? '∞' : stats.totalDistance.toFixed(1)}
              </div>
              <div className="text-[9px] text-slate-500 uppercase tracking-tighter mt-2 font-mono">Dist.</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Pseudocode */}
      <div className="rounded-xl border border-white/5 bg-black/40 p-4 flex-1 overflow-auto group">
        <div className="text-[9px] font-mono text-white/30 mb-4 tracking-[0.2em] uppercase group-hover:text-white/50 transition-colors">Algorithm Logic</div>
        <div className="space-y-1.5">
          {info.pseudocode.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span className="text-[9px] text-slate-700 font-mono w-4 flex-shrink-0 text-right mt-0.5">{i + 1}</span>
              <span
                className="text-[11px] font-mono leading-relaxed"
                style={{
                  color: line.startsWith('←') ? color : line.startsWith('  ') ? '#64748b' : '#94a3b8',
                }}
              >
                {line}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Section */}
      <div className="mt-auto space-y-4 pt-2">
        <div className="grid grid-cols-1 gap-2">
          {info.prosCons.pros.map((p, i) => (
            <div key={i} className="flex items-start gap-2 bg-white/[0.02] p-2 rounded-lg border border-white/[0.03]">
              <CheckCircle size={10} className="text-neon-green flex-shrink-0 mt-0.5" />
              <span className="text-[10px] text-slate-400 font-medium">{p}</span>
            </div>
          ))}
        </div>
        <div className="bg-dark-panel/40 p-3 rounded-xl border border-white/5">
          <div className="text-[9px] font-mono text-slate-600 mb-1 tracking-widest uppercase">Implementation Case</div>
          <div className="text-[10px] text-slate-400 leading-snug">{info.realWorldUse}</div>
        </div>
      </div>
    </div>
  );
}
