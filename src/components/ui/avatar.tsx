import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-lg",
};

export function Avatar({ name, color = "#635BFF", size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 72%, #172033))`,
      }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white/80 dark:ring-[#151C2E] select-none shadow-sm",
        sizes[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
