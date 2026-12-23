// Source: Aceternity UI — https://ui.aceternity.com/components/bento-grid
// Copied from the official registry and adapted to this design system
// (default card skin removed; cells are skinned by the consumer).
import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return <div className={cn("grid grid-cols-1 gap-px md:grid-cols-12", className)}>{children}</div>;
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => {
  return (
    <div className={cn("group/bento relative flex h-full flex-col justify-between gap-8", className)}>
      {header}
      <div className="flex flex-1 flex-col">
        {icon}
        {title}
        {description}
      </div>
    </div>
  );
};
