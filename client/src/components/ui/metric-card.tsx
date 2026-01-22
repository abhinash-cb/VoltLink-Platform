import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  value: string | number;
  label: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: "cyan" | "green" | "orange" | "red" | "white";
}

export function MetricCard({
  value,
  label,
  icon: Icon,
  trend,
  className,
  size = "md",
  color = "white"
}: MetricCardProps) {
  const sizeClasses = {
    sm: "text-2xl",
    md: "text-4xl",
    lg: "text-5xl",
    xl: "text-6xl"
  };

  const colorClasses = {
    cyan: "text-cyan-400",
    green: "text-emerald-400",
    orange: "text-orange-400",
    red: "text-red-400",
    white: "text-white"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg p-6",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        "transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <motion.div 
            className={cn(
              "font-black tracking-tight",
              sizeClasses[size],
              colorClasses[color]
            )}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {value}
          </motion.div>
          <div className="text-xs uppercase tracking-widest text-white/50 mt-2 font-medium">
            {label}
          </div>
          {trend && (
            <div className={cn(
              "text-xs mt-2 font-semibold",
              trend.isPositive ? "text-emerald-400" : "text-red-400"
            )}>
              {trend.isPositive ? "+" : ""}{trend.value}%
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn(
            "p-3 rounded-lg bg-white/5 border border-white/10",
            colorClasses[color]
          )}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface HeroMetricProps {
  value: string | number;
  label: string;
  className?: string;
}

export function HeroMetric({ value, label, className }: HeroMetricProps) {
  return (
    <motion.div 
      className={cn("text-center", className)}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="text-6xl md:text-7xl font-black tracking-tight text-white"
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {value}
      </motion.div>
      <div className="text-sm uppercase tracking-[0.2em] text-white/60 mt-3 font-medium">
        {label}
      </div>
    </motion.div>
  );
}
