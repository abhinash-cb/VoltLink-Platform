import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { MapPin, Clock, TrendingDown, CheckCircle, Zap, Battery, Calendar } from "lucide-react";
import { PricingBadge, PriceDisplay } from "./pricing-badge";
import { Button } from "./button";
import type { Recommendation } from "@shared/schema";

interface RecommendationCardProps {
  recommendation: Recommendation;
  rank: number;
  isSelected?: boolean;
  onClick?: () => void;
  onBook?: () => void;
  className?: string;
}

export function RecommendationCard({ 
  recommendation, 
  rank,
  isSelected = false,
  onClick,
  onBook,
  className 
}: RecommendationCardProps) {
  const cpoColors: Record<string, string> = {
    "Tata Power EZ Charge": "text-blue-400",
    "Statiq": "text-purple-400",
    "ChargeZone": "text-amber-400"
  };

  const energyKwh = Math.round(recommendation.estimatedCost / recommendation.currentPrice);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: rank * 0.1 }}
      onClick={onClick}
      className={cn(
        "backdrop-blur-xl border rounded-lg p-5 cursor-pointer",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        "transition-all duration-300",
        isSelected 
          ? "bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_30px_rgba(0,212,255,0.2)]"
          : "bg-white/[0.03] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.06]",
        className
      )}
      data-testid={`card-recommendation-${recommendation.id}`}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center text-xl font-black",
          rank === 1 
            ? "bg-gradient-to-br from-cyan-400 to-blue-500 text-white"
            : "bg-white/10 text-white/60"
        )}>
          {rank}
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-white font-semibold text-lg leading-tight">
                {recommendation.stationName}
              </h3>
              <span className={cn("text-sm", cpoColors[recommendation.cpo])}>
                {recommendation.cpo}
              </span>
            </div>
            <PricingBadge 
              windowType={recommendation.gridWindow} 
              size="sm" 
              animated={false}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <div>
              <div className="flex items-center gap-1.5 text-white/50 text-sm mb-1">
                <MapPin className="w-3.5 h-3.5" />
                Distance
              </div>
              <span className="text-white font-bold">{recommendation.distance.toFixed(1)} km</span>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-white/50 text-sm mb-1">
                <Zap className="w-3.5 h-3.5" />
                Price
              </div>
              <PriceDisplay price={recommendation.currentPrice} size="sm" />
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-cyan-400 text-sm mb-1">
                <Battery className="w-3.5 h-3.5" />
                Energy
              </div>
              <span className="text-cyan-400 font-bold">{energyKwh} kWh</span>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-white/50 text-sm mb-1">
                <Clock className="w-3.5 h-3.5" />
                Wait Time
              </div>
              <span className="text-white font-bold">{recommendation.waitTime} min</span>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-emerald-400 text-sm mb-1">
                <TrendingDown className="w-3.5 h-3.5" />
                Savings
              </div>
              <span className="text-emerald-400 font-bold">
                ₹{recommendation.estimatedSavings.toFixed(0)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-white/5 border border-white/10">
            <CheckCircle className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
            <p className="text-sm text-white/70 leading-relaxed">
              {recommendation.rationale}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-white/50 uppercase tracking-widest">Score</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-cyan-400">{recommendation.score}</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div 
                        key={i}
                        className={cn(
                          "w-2.5 h-2.5 rounded-full",
                          i < Math.round(recommendation.score / 20) 
                            ? "bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.6)]" 
                            : "bg-white/20"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-white/50 uppercase tracking-widest">Est. Cost</span>
                <span className="text-2xl font-black text-emerald-400">₹{recommendation.estimatedCost.toFixed(0)}</span>
              </div>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onBook?.();
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,212,255,0.5)] hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
              data-testid={`button-book-${recommendation.id}`}
            >
              <Calendar className="w-4 h-4" />
              Book Now
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface ComparisonCardProps {
  title: string;
  scenario: "now" | "wait";
  price: number;
  gridWindow: "peak" | "off-peak" | "super-off-peak";
  estimatedCost: number;
  waitTime?: number;
  savings?: number;
  isRecommended?: boolean;
  className?: string;
}

export function ComparisonCard({
  title,
  scenario,
  price,
  gridWindow,
  estimatedCost,
  waitTime,
  savings,
  isRecommended = false,
  className
}: ComparisonCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-xl border rounded-lg p-6",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        isRecommended 
          ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_30px_rgba(0,255,136,0.15)]"
          : "bg-white/[0.03] border-white/[0.08]",
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white uppercase tracking-wide">{title}</h3>
        {isRecommended && (
          <span className="px-2 py-1 text-sm font-bold uppercase tracking-wide rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Recommended
          </span>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-white/60 text-sm">Grid Window</span>
          <PricingBadge windowType={gridWindow} size="sm" animated={false} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-white/60 text-sm">Price per kWh</span>
          <PriceDisplay price={price} size="sm" />
        </div>

        {waitTime !== undefined && (
          <div className="flex items-center justify-between">
            <span className="text-white/60 text-sm">Wait Time</span>
            <span className="text-white font-bold">{waitTime} min</span>
          </div>
        )}

        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-white/60 text-sm">Estimated Cost</span>
            <span className="text-2xl font-black text-white">₹{estimatedCost.toFixed(0)}</span>
          </div>
        </div>

        {savings !== undefined && savings > 0 && (
          <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <TrendingDown className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 font-bold">Save ₹{savings.toFixed(0)}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
