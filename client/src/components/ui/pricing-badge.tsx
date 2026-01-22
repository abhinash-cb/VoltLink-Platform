import { cn } from "@/lib/utils";
import { Zap, Moon, Sun, Clock } from "lucide-react";
import type { GridWindowType } from "@shared/schema";

interface PricingBadgeProps {
  windowType: GridWindowType;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
  animated?: boolean;
}

export function PricingBadge({ 
  windowType, 
  size = "md", 
  showIcon = true,
  className,
  animated = true
}: PricingBadgeProps) {
  const config = {
    "peak": {
      label: "Peak Pricing",
      icon: Zap,
      bgClass: "bg-red-500/20",
      borderClass: "border-red-500/50",
      textClass: "text-red-400",
      glowClass: animated ? "shadow-[0_0_20px_rgba(255,68,68,0.3)]" : ""
    },
    "off-peak": {
      label: "Off-Peak",
      icon: Moon,
      bgClass: "bg-emerald-500/20",
      borderClass: "border-emerald-500/50",
      textClass: "text-emerald-400",
      glowClass: animated ? "shadow-[0_0_20px_rgba(0,255,136,0.3)]" : ""
    },
    "super-off-peak": {
      label: "Super Off-Peak",
      icon: Sun,
      bgClass: "bg-cyan-500/20",
      borderClass: "border-cyan-500/50",
      textClass: "text-cyan-400",
      glowClass: animated ? "shadow-[0_0_20px_rgba(0,212,255,0.3)]" : ""
    }
  };

  const sizeClasses = {
    sm: "px-2 py-1 text-[10px]",
    md: "px-3 py-1.5 text-xs",
    lg: "px-4 py-2 text-sm"
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-3.5 h-3.5",
    lg: "w-4 h-4"
  };

  const { label, icon: Icon, bgClass, borderClass, textClass, glowClass } = config[windowType];

  return (
    <span 
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wide border",
        bgClass,
        borderClass,
        textClass,
        glowClass,
        sizeClasses[size],
        animated && "animate-pulse",
        className
      )}
      data-testid={`badge-grid-${windowType}`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {label}
    </span>
  );
}

interface PriceDisplayProps {
  price: number;
  currency?: string;
  unit?: string;
  size?: "sm" | "md" | "lg";
  highlight?: boolean;
  className?: string;
}

export function PriceDisplay({ 
  price, 
  currency = "₹", 
  unit = "/kWh",
  size = "md",
  highlight = false,
  className 
}: PriceDisplayProps) {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl"
  };

  return (
    <span className={cn(
      "font-bold",
      sizeClasses[size],
      highlight ? "text-cyan-400" : "text-white",
      className
    )}>
      {currency}{price.toFixed(2)}
      <span className="text-xs text-white/50 font-normal ml-1">{unit}</span>
    </span>
  );
}

interface GridTimeIndicatorProps {
  currentHour?: number;
  className?: string;
}

export function GridTimeIndicator({ currentHour, className }: GridTimeIndicatorProps) {
  const hour = currentHour ?? new Date().getHours();
  
  let windowType: GridWindowType;
  if (hour >= 9 && hour < 18) {
    windowType = "peak";
  } else if (hour >= 18 && hour < 22) {
    windowType = "peak";
  } else {
    windowType = "off-peak";
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center gap-2 text-white/60">
        <Clock className="w-4 h-4" />
        <span className="text-sm font-medium">{hour.toString().padStart(2, '0')}:00</span>
      </div>
      <PricingBadge windowType={windowType} size="sm" />
    </div>
  );
}
