'use client';

import { useRef, useCallback } from 'react';
import { GridNode, NodeType } from '@/types';
import { motion } from 'framer-motion';

interface GridProps {
  nodes: GridNode[][];
  onNodeInteract: (row: number, col: number, isMouseDown: boolean) => void;
  cellSize: number;
  selectedAlgorithm: string;
}

const NODE_COLORS: Record<NodeType, string> = {
  empty: 'bg-dark-grid border-white/[0.03]',
  wall: 'bg-slate-700/50 border-slate-600/50',
  start: 'bg-neon-green border-neon-green',
  end: 'bg-neon-red border-neon-red',
  visited: 'bg-neon-cyan/20 border-neon-cyan/30',
  path: 'bg-neon-amber border-neon-amber',
  frontier: 'bg-neon-cyan/40 border-neon-cyan/50',
  current: 'bg-neon-purple border-neon-purple',
};

const NODE_GLOW: Record<NodeType, string> = {
  empty: '',
  wall: '',
  start: 'shadow-[0_0_15px_rgba(16,185,129,0.4)] z-10',
  end: 'shadow-[0_0_15px_rgba(239,68,68,0.4)] z-10',
  visited: '',
  path: 'shadow-[0_0_12px_rgba(245,158,11,0.5)] z-10',
  frontier: '',
  current: 'shadow-[0_0_15px_rgba(139,92,246,0.5)] z-10',
};

export default function Grid({ nodes, onNodeInteract, cellSize, selectedAlgorithm }: GridProps) {
  const isMouseDownRef = useRef(false);

  const handleMouseDown = useCallback((row: number, col: number) => {
    isMouseDownRef.current = true;
    onNodeInteract(row, col, true);
  }, [onNodeInteract]);

  const handleMouseEnter = useCallback((row: number, col: number) => {
    if (isMouseDownRef.current) {
      onNodeInteract(row, col, true);
    }
  }, [onNodeInteract]);

  const handleMouseUp = useCallback(() => {
    isMouseDownRef.current = false;
  }, []);

  return (
    <div
      className="relative select-none bg-white/[0.02] border border-white/5 rounded-xl shadow-2xl overflow-hidden"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        className="grid gap-[1px] bg-white/[0.05]"
        style={{
          gridTemplateColumns: `repeat(${nodes[0]?.length ?? 0}, ${cellSize}px)`,
        }}
      >
        {nodes.map((row) =>
          row.map((node) => (
            <GridCell
              key={node.id}
              node={node}
              size={cellSize}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface GridCellProps {
  node: GridNode;
  size: number;
  onMouseDown: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
}

function GridCell({ node, size, onMouseDown, onMouseEnter }: GridCellProps) {
  const { row, col, type, weight } = node;

  const weightOpacity = weight > 1 ? Math.min(0.2 + weight * 0.1, 0.7) : 0;

  return (
    <motion.div
      className={`relative border cursor-crosshair transition-all duration-200 hover:z-20 hover:scale-110 hover:border-white/20 ${NODE_COLORS[type]} ${NODE_GLOW[type]}`}
      style={{ width: size, height: size }}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      animate={
        type === 'path'
          ? { scale: [1, 1.1, 1], transition: { duration: 0.4 } }
          : type === 'visited'
          ? { animationName: 'nodeVisit', animationDuration: '0.5s' }
          : type === 'current'
          ? { scale: [1, 1.2, 1], transition: { repeat: Infinity, duration: 1.5 } }
          : { scale: 1 }
      }
    >
      {/* Weight indicator */}
      {weight > 1 && type === 'empty' && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: weightOpacity }}
        >
          <div className="w-1/2 h-1/2 bg-neon-amber/40 rounded-full blur-[2px]" />
          {size >= 18 && (
            <span className="absolute text-[7px] text-neon-amber font-mono font-bold opacity-80">
              {weight}
            </span>
          )}
        </div>
      )}

      {/* Node Content */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {type === 'start' && (
          <div className="w-2/3 h-2/3 bg-dark-base rounded-sm rotate-45 flex items-center justify-center shadow-lg">
            <div className="w-1/2 h-1/2 bg-neon-green rounded-full animate-pulse" />
          </div>
        )}
        {type === 'end' && (
          <div className="w-2/3 h-2/3 bg-dark-base rounded-full flex items-center justify-center shadow-lg">
            <div className="w-1/2 h-1/2 bg-neon-red rounded-sm rotate-45" />
          </div>
        )}
      </div>

      {/* Wall Texture */}
      {type === 'wall' && (
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(135deg, white 25%, transparent 25%, transparent 50%, white 50%, white 75%, transparent 75%, transparent)' ,
          backgroundSize: '4px 4px'
        }} />
      )}
    </motion.div>
  );
}
