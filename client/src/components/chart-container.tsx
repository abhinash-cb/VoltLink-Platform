import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ChartContainerProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function ChartContainer({ 
  title, 
  subtitle,
  children, 
  className,
  action 
}: ChartContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        className
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div>
            {title && (
              <h3 className="text-sm font-semibold uppercase tracking-widest text-white/70">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-white/40 mt-1">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </motion.div>
  );
}

interface LoadingSkeletonProps {
  className?: string;
  count?: number;
}

export function LoadingSkeleton({ className, count = 1 }: LoadingSkeletonProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {[...Array(count)].map((_, i) => (
        <div 
          key={i}
          className="h-4 bg-white/5 rounded shimmer"
          style={{ width: `${70 + Math.random() * 30}%` }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg p-6",
      className
    )}>
      <div className="space-y-4">
        <div className="h-8 w-1/3 bg-white/5 rounded shimmer" />
        <div className="h-4 w-2/3 bg-white/5 rounded shimmer" />
        <div className="h-4 w-1/2 bg-white/5 rounded shimmer" />
      </div>
    </div>
  );
}

export function MetricSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg p-6",
      className
    )}>
      <div className="space-y-3">
        <div className="h-12 w-1/2 bg-white/5 rounded shimmer" />
        <div className="h-3 w-1/3 bg-white/5 rounded shimmer" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn(
      "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg overflow-hidden",
      className
    )}>
      <div className="p-4 border-b border-white/10">
        <div className="h-4 w-1/4 bg-white/5 rounded shimmer" />
      </div>
      <div className="divide-y divide-white/5">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="p-4 flex gap-4">
            <div className="h-4 flex-1 bg-white/5 rounded shimmer" />
            <div className="h-4 w-20 bg-white/5 rounded shimmer" />
            <div className="h-4 w-16 bg-white/5 rounded shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
