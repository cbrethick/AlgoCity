'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Database, Zap } from 'lucide-react';
import { ALGORITHM_INFO } from '@/lib/algorithmInfo';

interface CompareResult {
  algoId: string;
  nodesVisited: number;
  pathLength: number;
  totalDistance: number;
  time: number;
}

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: CompareResult[];
}

export default function CompareModal({ isOpen, onClose, results }: CompareModalProps) {
  const paradigmColors: Record<string, string> = {
    'Greedy': 'var(--neon-amber)',
    'Dynamic Programming': 'var(--neon-cyan)',
    'Divide & Conquer': 'var(--neon-green)',
    'Heuristic': 'var(--neon-purple)',
  };

  const maxNodes = Math.max(...results.map(r => r.nodesVisited), 1);
  const maxPath = Math.max(...results.map(r => r.pathLength), 1);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(3,5,10,0.8)', backdropFilter: 'blur(12px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-dark-panel border border-white/10 rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-auto glass-panel shadow-2xl relative"
            onClick={e => e.stopPropagation()}
          >
            {/* Header background glow */}
            <div className="absolute top-0 left-0 w-full h-32 bg-neon-cyan/5 blur-[60px] pointer-events-none" />

            <div className="flex items-center justify-between mb-10 relative">
              <div>
                <h2 className="text-3xl font-serif font-bold text-white tracking-tight">Performance Analytics</h2>
                <p className="text-slate-400 text-xs mt-2 font-mono uppercase tracking-[0.2em] opacity-60">System Comparative Analysis</p>
              </div>
              <button 
                onClick={onClose} 
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:border-white/20 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {results.length === 0 ? (
              <div className="text-center py-24 text-slate-500 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                <div className="text-5xl mb-6 opacity-20">📊</div>
                <div className="font-mono text-sm tracking-widest uppercase">Awaiting algorithm execution history...</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Nodes visited chart */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Database size={16} className="text-neon-cyan" />
                    <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Processing Load (Nodes)</h3>
                  </div>
                  <div className="space-y-6">
                    {results.map(r => {
                      const info = ALGORITHM_INFO.find(a => a.id === r.algoId)!;
                      const color = paradigmColors[info?.paradigm] || 'var(--neon-cyan)';
                      const pct = (r.nodesVisited / maxNodes) * 100;
                      return (
                        <div key={r.algoId} className="group">
                          <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-serif font-bold text-white group-hover:text-neon-cyan transition-colors">{info?.name}</span>
                            <span className="text-[10px] font-mono text-slate-500">{r.nodesVisited} units</span>
                          </div>
                          <div className="h-1.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                              className="h-full relative"
                              style={{ background: color }}
                            >
                              <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-20 transition-opacity" />
                            </motion.div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Path length chart */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Zap size={16} className="text-neon-amber" />
                    <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Path Optimization</h3>
                  </div>
                  <div className="space-y-6">
                    {results.map(r => {
                      const info = ALGORITHM_INFO.find(a => a.id === r.algoId)!;
                      const color = paradigmColors[info?.paradigm] || 'var(--neon-cyan)';
                      const pct = (r.pathLength / maxPath) * 100;
                      return (
                        <div key={r.algoId} className="group">
                          <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-serif font-bold text-white group-hover:text-neon-amber transition-colors">{info?.name}</span>
                            <span className="text-[10px] font-mono text-slate-500">{r.pathLength} nodes</span>
                          </div>
                          <div className="h-1.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                              className="h-full relative"
                              style={{ background: color }}
                            >
                              <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-20 transition-opacity" />
                            </motion.div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Table */}
                <div className="md:col-span-2 mt-4">
                   <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-[10px] font-mono border-collapse">
                      <thead>
                        <tr className="bg-white/[0.03]">
                          <th className="text-left px-6 py-4 text-white/40 font-bold uppercase tracking-widest">Core Engine</th>
                          <th className="text-left px-6 py-4 text-white/40 font-bold uppercase tracking-widest">Paradigm</th>
                          <th className="text-left px-6 py-4 text-white/40 font-bold uppercase tracking-widest">Complexity (T)</th>
                          <th className="text-left px-6 py-4 text-white/40 font-bold uppercase tracking-widest">Integrity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {ALGORITHM_INFO.map(info => {
                          const color = paradigmColors[info.paradigm] || 'var(--neon-cyan)';
                          return (
                            <tr key={info.id} className="hover:bg-white/[0.01] transition-colors group">
                              <td className="px-6 py-4 font-serif font-bold text-sm text-white group-hover:text-neon-cyan transition-colors">{info.name}</td>
                              <td className="px-6 py-4 text-slate-400 font-medium">{info.paradigm}</td>
                              <td className="px-6 py-4 text-neon-amber font-bold">{info.timeComplexity}</td>
                              <td className="px-6 py-4">
                                {info.id === 'dijkstra' || info.id === 'astar' || info.id === 'bellman-ford'
                                  ? <span className="flex items-center gap-2 text-neon-green font-bold">
                                      <div className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                      OPTIMAL
                                    </span>
                                  : <span className="text-slate-500 font-bold">HEURISTIC</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
