import { useEffect } from 'react';
const icons = ['🍃', '🌸', '🌼', '🦋', '💧', '✨'];

export default function Celebrate({ party, onEnd }) {
  useEffect(() => { const id = setTimeout(onEnd, party.big ? 4500 : 2200); return () => clearTimeout(id); }, [party]);
  return (
    <div key={party.id} className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {Array.from({ length: party.big ? 70 : 18 }, (_, i) => (
        <span key={i} aria-hidden="true" className="petal" style={{ left: `${(i * 37) % 100}%`, fontSize: 18 + (i % 4) * 7, animationDelay: `${(i % 12) * (party.big ? 0.15 : 0.04)}s`, '--drift': `${((i % 7) - 3) * 30}px` }}>{icons[i % icons.length]}</span>
      ))}
      <div role="status" className="toast card shadow-2xl text-center">
        <div className="text-4xl">{party.big ? '🌳' : '🌱'}</div>
        <b className="text-lg">{party.title}</b>
        <p className="text-sm opacity-70">{party.text}</p>
      </div>
    </div>
  );
}
