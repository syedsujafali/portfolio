import { useId } from "react";
import { cn } from "@/lib/utils";

type CurveVariant = "arc" | "wave" | "sweep" | "arch";

const paths: Record<CurveVariant, { fill: string; line: string }> = {
  arc: {
    fill: "M0,20 Q720,86 1440,20 L1440,80 L0,80 Z",
    line: "M0,20 Q720,86 1440,20",
  },
  wave: {
    fill: "M0,48 C360,92 1080,-8 1440,42 L1440,80 L0,80 Z",
    line: "M0,48 C360,92 1080,-8 1440,42",
  },
  sweep: {
    fill: "M0,62 C480,0 960,86 1440,18 L1440,80 L0,80 Z",
    line: "M0,62 C480,0 960,86 1440,18",
  },
  arch: {
    fill: "M0,68 Q720,-10 1440,68 L1440,80 L0,80 Z",
    line: "M0,68 Q720,-10 1440,68",
  },
};

/**
 * Smooth SVG section divider curve bridging two section backgrounds,
 * accented with a subtle multi-color hairline along the contour.
 */
export function SectionCurve({
  from,
  to,
  variant = "arc",
  className,
}: {
  from: string;
  to: string;
  variant?: CurveVariant;
  className?: string;
}) {
  const gradId = useId();
  const { fill, line } = paths[variant];

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: from }}
      className={cn("pointer-events-none relative -my-px w-full overflow-hidden leading-none", className)}
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14 lg:h-20"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2ec4b6" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ff6b6b" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path d={fill} fill={to} />
        <path d={line} fill="none" stroke={`url(#${gradId})`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
