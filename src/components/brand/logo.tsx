import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

export function VidyaHQLogo({
  className,
  showText = true,
  showTagline = false,
  size = "md",
  inverted = false,
}: LogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  };
  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
  };

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#635BFF] via-[#7A5CFF] to-[#8B5CF6] shadow-[0_6px_18px_-4px_rgba(99,91,255,0.5)] ring-1 ring-white/25",
          iconSizes[size]
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-[68%] w-[68%]"
        >
          <path
            d="M6.5 9.5L16 25.5L25.5 9.5H20.8L16 17.9L11.2 9.5H6.5Z"
            fill="white"
          />
          <circle cx="16" cy="8.2" r="2.7" fill="#22C7A9" />
          <path
            d="M12.6 11.4L16 17.4L19.4 11.4"
            stroke="white"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-semibold tracking-[-0.03em]",
              textSizes[size],
              inverted ? "text-white" : "text-foreground"
            )}
          >
            Vidya<span className={inverted ? "text-[#A5B4FC]" : "text-primary"}>HQ</span>
          </span>
          {showTagline && (
            <span
              className={cn(
                "mt-0.5 text-[11px] font-medium tracking-tight",
                inverted ? "text-slate-300" : "text-muted-foreground"
              )}
            >
              Education OS
            </span>
          )}
        </span>
      )}
    </span>
  );
}
