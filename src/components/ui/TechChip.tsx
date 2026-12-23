import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { glossary } from "@/data/skills";
import { cn } from "@/lib/utils";

/** A technology tag with a short definition. Opens on hover, focus, click or tap. */
export function TechChip({ name, className }: { name: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onPointerDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.preventDefault();
            setOpen(true);
          }}
          className={cn(
            "group/chip inline-flex items-center gap-2.5 rounded-[2px] border border-line px-3 py-2 text-left text-[13px] leading-tight text-ivory/90 transition-colors duration-300 hover:border-azure/70 hover:text-ivory data-[state=delayed-open]:border-azure/70 data-[state=instant-open]:border-azure/70",
            className,
          )}
        >
          <span
            aria-hidden="true"
            className="size-1 shrink-0 rotate-45 bg-silver/60 transition-colors duration-300 group-hover/chip:bg-azure group-focus-visible/chip:bg-azure"
          />
          {name}
        </button>
      </TooltipTrigger>
      {glossary[name] && <TooltipContent>{glossary[name]}</TooltipContent>}
    </Tooltip>
  );
}
