import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: "cyan" | "green" | "red" | "orange" | "none";
  animate?: boolean;
}

export function GlassCard({ 
  children, 
  className, 
  hover = false,
  glow = "none",
  animate = true
}: GlassCardProps) {
  const glowClasses = {
    cyan: "hover:glow-cyan",
    green: "hover:glow-green", 
    red: "hover:glow-red",
    orange: "hover:glow-orange",
    none: ""
  };

  const Component = animate ? motion.div : "div";
  const animationProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: "easeOut" }
  } : {};

  return (
    <Component
      className={cn(
        "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg p-6",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        hover && "transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:scale-[1.02]",
        glow !== "none" && glowClasses[glow],
        className
      )}
      {...animationProps}
    >
      {children}
    </Component>
  );
}

export function GlassCardHeader({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 mb-4", className)}>
      {children}
    </div>
  );
}

export function GlassCardTitle({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <h3 className={cn(
      "text-sm font-semibold uppercase tracking-widest text-white/70",
      className
    )}>
      {children}
    </h3>
  );
}
