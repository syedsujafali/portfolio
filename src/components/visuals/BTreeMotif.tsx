import { motion } from "motion/react";
import { EASE } from "@/components/animations/easing";

const node = (x: number, y: number, keys: string[]) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={46} height={18} />
    <path d={`M${x + 23} ${y}v18`} />
    {keys.map((key, index) => (
      <text key={key} x={x + 11.5 + index * 23} y={y + 12.5} textAnchor="middle" stroke="none" fill="currentColor">
        {key}
      </text>
    ))}
  </g>
);

const links = ["M57 28 25 70", "M80 28v42", "M103 28l32 42", "M25 88v36", "M80 88v36", "M135 88v36"];

/* A small B+ tree index — the structure underneath most database lookups. */
export function BTreeMotif({ className }: { className?: string }) {
  return (
    <figure className={className} aria-hidden="true">
      <svg viewBox="0 0 160 160" fill="none" stroke="currentColor" strokeWidth="0.9" className="w-full font-mono text-[8px]">
        {node(57, 10, ["40", "70"])}
        {node(2, 70, ["12", "26"])}
        {node(57, 70, ["48", "61"])}
        {node(112, 70, ["82", "95"])}
        {links.map((d, index) => (
          <motion.path
            key={d}
            d={d}
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.2 + index * 0.12 }}
          />
        ))}
        {[2, 57, 112].map((x) => (
          <rect key={x} x={x} y={124} width={46} height={10} strokeDasharray="2 2" />
        ))}
        {/* leaf chain */}
        <path d="M48 129h9M103 129h9" />
        <path d="m54 126 3 3-3 3M109 126l3 3-3 3" />
      </svg>
      <figcaption className="eyebrow mt-3 text-[0.625rem]">Fig. 02 — B+ tree index</figcaption>
    </figure>
  );
}
