import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#F1F3FA] text-foreground border-border dark:bg-[#1E2740]",
        primary: "bg-[#635BFF]/10 text-[#4F46E5] border-[#635BFF]/20 dark:text-[#A5B4FC]",
        secondary: "bg-[#8B5CF6]/10 text-[#7C3AED] border-[#8B5CF6]/20 dark:text-[#C4B5FD]",
        success: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300",
        warning: "bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-300",
        danger: "bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-300",
        info: "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300",
        teal: "bg-[#22C7A9]/12 text-[#0F766E] border-[#22C7A9]/25 dark:text-[#5EEAD4]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
