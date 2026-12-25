import { useEffect, useRef, useState } from 'react';

const stages = [[0, 'Seed'], [1, 'Sprout'], [10, 'Sapling'], [30, 'Young tree'], [60, 'Full tree'], [100, 'Fruiting tree']];
const leaves = [[100, 62], [76, 80], [124, 80], [88, 52], [114, 52], [62, 100], [138, 100], [100, 86], [100, 34]];

export default function Tree({ water }) {
  const last = useRef(water);
  const [pour, setPour] = useState(0);
  useEffect(() => { if (water > last.current) setPour(p => p + 1); last.current = water; }, [water]);
  const i = stages.findLastIndex(s => water >= s[0]);
  const next = stages[i + 1];
  const grow = Math.min(water / 100, 1);
  const scale = water ? 0.3 + 0.7 * Math.sqrt(grow) : 0;
  const count = water ? Math.min(leaves.length, 2 + Math.floor(water / 9)) : 0;
  return (
    <figure className="w-56 max-w-full text-center">
      <svg viewBox="0 0 200 200" role="img" aria-label={`${stages[i][1]}, watered ${water} times`} className="rounded-full bg-gradient-to-b from-sky-200 to-lime-100">
        <path d="M20 170 Q100 145 180 170 Q150 198 100 198 Q50 198 20 170" fill="#8b5e3c" />
        {!water && <ellipse cx="100" cy="163" rx="9" ry="6" fill="#5b3a1e" />}
        <g className="grow" style={{ transform: `scale(${scale})` }}>
          <path d="M93 165 Q98 120 96 70 L104 70 Q102 120 109 165Z" fill="#7c4a25" />
          <path d="M99 125 L70 100 M101 110 L132 92" stroke="#7c4a25" strokeWidth="5" strokeLinecap="round" />
          <g className="sway">
            {leaves.slice(0, count).map(([x, y], n) => <circle key={n} cx={x} cy={y} r="24" fill={['#15803d', '#22c55e', '#4ade80'][n % 3]} />)}
            {water >= 100 && leaves.slice(0, 7).map(([x, y], n) => <circle key={n} cx={x + 8} cy={y + 6} r="5" fill="#ef4444" />)}
          </g>
        </g>
        {pour > 0 && <g key={pour}>{[70, 90, 110, 130].map((x, n) => <path key={x} className="drop" style={{ animationDelay: `${n * 0.12}s` }} d={`M${x} 20 q7 10 0 14 q-7-4 0-14`} fill="#0ea5e9" />)}</g>}
      </svg>
      <figcaption className="mt-2">
        <b>{stages[i][1]}</b>
        <div className="text-sm opacity-80">{next ? `${next[0] - water} more to become a ${next[1].toLowerCase()}` : 'Your tree is bearing fruit'}</div>
      </figcaption>
    </figure>
  );
}
