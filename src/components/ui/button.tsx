// Source: shadcn/ui (new-york-v4) — https://ui.shadcn.com/docs/components/button
// Copied from the official registry and restyled for this design system.
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-3 whitespace-nowrap rounded-[2px] font-sans text-sm font-medium tracking-[0.01em] transition-[background-color,border-color,color] duration-500 ease-luxe outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-azure disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-ivory text-midnight hover:bg-white",
        outline: "border border-ivory/20 text-ivory hover:border-ivory/60 hover:bg-ivory/[0.04]",
        ghost: "text-silver hover:text-ivory",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-14 px-6",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
