import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-55 cursor-pointer select-none active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "vhq-cta-sheen bg-gradient-to-b from-[#726BFF] via-[#635BFF] to-[#5249F4] text-white shadow-[0_1px_0_rgba(255,255,255,0.34)_inset,0_2px_4px_rgba(99,91,255,0.28),0_8px_20px_-4px_rgba(99,91,255,0.42)] hover:brightness-[1.07] hover:shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_10px_26px_-4px_rgba(99,91,255,0.5)] border border-[#4D44EB]/45 dark:from-[#8079FF] dark:via-[#6C64FF] dark:to-[#5A52F2]",
        secondary:
          "bg-[#F1F3FA] text-foreground hover:bg-[#E6EAF5] border border-border dark:bg-[#1E2740] dark:hover:bg-[#263252]",
        outline:
          "border border-border bg-surface text-foreground hover:bg-[#F3F5FB] dark:hover:bg-[#1B243B] shadow-[0_1px_2px_rgba(23,32,51,0.04)]",
        ghost:
          "text-muted-foreground hover:text-foreground hover:bg-[#F1F3FA] dark:hover:bg-[#1B243B]",
        danger:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm border border-red-700/30",
        success:
          "bg-[#16A38A] text-white hover:bg-[#128E78] shadow-sm border border-[#0f766e]/20",
        glass:
          "glass-panel text-foreground hover:bg-surface/90 shadow-sm",
      },
      size: {
        xs: "h-7 px-2.5 text-xs rounded-lg",
        sm: "h-8.5 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm font-semibold",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
