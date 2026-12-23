import { useMemo } from "react";

/* Banknote-style guilloché rosette, generated from parametric curves. */
function rosette(radius: number, amplitude: number, lobes: number, phase: number) {
  const steps = 360;
  let path = "";
  for (let index = 0; index <= steps; index++) {
    const t = (index / steps) * Math.PI * 2;
    const r = radius + amplitude * Math.sin(lobes * t + phase);
    path += `${index ? "L" : "M"}${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`;
  }
  return `${path}Z`;
}

const rings = [
  { radius: 176, amplitude: 16, lobes: 24, count: 5 },
  { radius: 128, amplitude: 22, lobes: 16, count: 6 },
  { radius: 70, amplitude: 18, lobes: 10, count: 6 },
];

export function Guilloche({ className }: { className?: string }) {
  const paths = useMemo(
    () =>
      rings.flatMap(({ radius, amplitude, lobes, count }) =>
        Array.from({ length: count }, (_, i) => rosette(radius, amplitude, lobes, (i / count) * Math.PI * 2)),
      ),
    [],
  );

  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="0.55" className={className} aria-hidden="true">
      {paths.map((d, index) => (
        <path key={index} d={d} />
      ))}
      <circle cx="200" cy="200" r="198" />
      <circle cx="200" cy="200" r="100" />
      <circle cx="200" cy="200" r="40" />
    </svg>
  );
}
