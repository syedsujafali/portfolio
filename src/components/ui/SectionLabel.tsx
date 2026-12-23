import { cn } from "@/lib/utils";

/** "01 / About" — numbered technical label that anchors every section. */
export function SectionLabel({
  index,
  children,
  tone = "dark",
  className,
}: {
  index: string;
  children: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      <span className={tone === "dark" ? "text-gold" : "text-bronze"}>{index}</span>
      <span aria-hidden="true" className="opacity-40">
        /
      </span>
      <span className={tone === "dark" ? "text-silver" : "text-slate-ink"}>{children}</span>
    </p>
  );
}
