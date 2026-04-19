'use client';

export default function Legend() {
  const items = [
    { color: 'bg-neon-green shadow-[0_0_8px_rgba(16,185,129,0.4)]', label: 'Start Node' },
    { color: 'bg-neon-red shadow-[0_0_8px_rgba(239,68,68,0.4)]', label: 'End Site' },
    { color: 'bg-slate-700/50 border border-slate-600/50', label: 'Barrier' },
    { color: 'bg-neon-cyan/20 border border-neon-cyan/30', label: 'Processed' },
    { color: 'bg-neon-cyan/40 border border-neon-cyan/50', label: 'Frontier' },
    { color: 'bg-neon-purple shadow-[0_0_8px_rgba(139,92,246,0.5)]', label: 'Core' },
    { color: 'bg-neon-amber shadow-[0_0_8px_rgba(245,158,11,0.5)]', label: 'Optimal Path' },
  ];

  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-4 py-1">
        {items.map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2 group cursor-default">
            <div className={`w-2.5 h-2.5 rounded-[2px] transition-transform group-hover:scale-125 ${color}`} />
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-300 transition-colors uppercase tracking-tight">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
