import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassTableProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassTable({ children, className }: GlassTableProps) {
  return (
    <div className={cn(
      "backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] rounded-lg overflow-hidden",
      "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
      className
    )}>
      <div className="overflow-x-auto">
        <table className="w-full">
          {children}
        </table>
      </div>
    </div>
  );
}

export function GlassTableHeader({ children, className }: GlassTableProps) {
  return (
    <thead className={cn(
      "border-b border-white/10 bg-white/[0.02]",
      className
    )}>
      {children}
    </thead>
  );
}

export function GlassTableBody({ children, className }: GlassTableProps) {
  return (
    <tbody className={cn("divide-y divide-white/5", className)}>
      {children}
    </tbody>
  );
}

interface GlassTableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  isHeader?: boolean;
}

export function GlassTableRow({ 
  children, 
  className, 
  onClick,
  isHeader = false 
}: GlassTableRowProps) {
  return (
    <tr 
      onClick={onClick}
      className={cn(
        !isHeader && "transition-colors hover:bg-white/[0.03] cursor-pointer",
        className
      )}
    >
      {children}
    </tr>
  );
}

interface GlassTableCellProps {
  children: React.ReactNode;
  className?: string;
  isHeader?: boolean;
}

export function GlassTableCell({ 
  children, 
  className,
  isHeader = false 
}: GlassTableCellProps) {
  const Component = isHeader ? "th" : "td";
  
  return (
    <Component className={cn(
      "px-4 py-3 text-left",
      isHeader 
        ? "text-xs uppercase tracking-widest text-white/50 font-semibold"
        : "text-sm text-white/80",
      className
    )}>
      {children}
    </Component>
  );
}

interface StatusBadgeProps {
  status: "active" | "completed" | "cancelled" | "available" | "occupied" | "maintenance";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    active: {
      bg: "bg-cyan-500/20",
      border: "border-cyan-500/30",
      text: "text-cyan-400",
      dot: "bg-cyan-400"
    },
    completed: {
      bg: "bg-emerald-500/20",
      border: "border-emerald-500/30", 
      text: "text-emerald-400",
      dot: "bg-emerald-400"
    },
    cancelled: {
      bg: "bg-red-500/20",
      border: "border-red-500/30",
      text: "text-red-400",
      dot: "bg-red-400"
    },
    available: {
      bg: "bg-emerald-500/20",
      border: "border-emerald-500/30",
      text: "text-emerald-400",
      dot: "bg-emerald-400"
    },
    occupied: {
      bg: "bg-amber-500/20",
      border: "border-amber-500/30",
      text: "text-amber-400",
      dot: "bg-amber-400"
    },
    maintenance: {
      bg: "bg-gray-500/20",
      border: "border-gray-500/30",
      text: "text-gray-400",
      dot: "bg-gray-400"
    }
  };

  const { bg, border, text, dot } = config[status];

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-full border",
      bg, border, text,
      className
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", dot)} />
      {status}
    </span>
  );
}
