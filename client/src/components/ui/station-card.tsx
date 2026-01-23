import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { MapPin, Zap, Star, Battery, Clock, IndianRupee } from "lucide-react";
import { PricingBadge, PriceDisplay } from "./pricing-badge";
import { Button } from "./button";
import type { Station, GridWindowType } from "@shared/schema";

interface StationCardProps {
  station: Station;
  gridWindow?: GridWindowType;
  distance?: number;
  onClick?: () => void;
  onSetPricing?: () => void;
  className?: string;
}

export function StationCard({ 
  station, 
  gridWindow = "off-peak",
  distance,
  onClick,
  onSetPricing,
  className 
}: StationCardProps) {
  const cpoColors: Record<string, string> = {
    "Tata Power EZ Charge": "bg-blue-500/20 text-blue-400 border-blue-500/30",
    "Statiq": "bg-purple-500/20 text-purple-400 border-purple-500/30",
    "ChargeZone": "bg-amber-500/20 text-amber-400 border-amber-500/30"
  };

  const multiplier = gridWindow === "peak" ? 1.3 : gridWindow === "super-off-peak" ? 0.7 : 1;
  const currentPrice = station.basePricePerKwh * multiplier;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={cn(
        "backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-lg p-5",
        "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
        "transition-all duration-300 cursor-pointer",
        "hover:border-white/20 hover:bg-white/[0.06]",
        "hover:shadow-[0_0_30px_rgba(0,212,255,0.15)]",
        className
      )}
      data-testid={`card-station-${station.id}`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1">
          <h3 className="text-white font-semibold text-lg leading-tight mb-1">
            {station.name}
          </h3>
          <div className="flex items-center gap-1.5 text-white/50 text-sm">
            <MapPin className="w-3.5 h-3.5" />
            <span>{station.location}, {station.city}</span>
          </div>
        </div>
        <span className={cn(
          "px-2 py-1 text-sm font-bold uppercase tracking-wide rounded border",
          cpoColors[station.cpo]
        )}>
          {station.cpo.split(" ")[0]}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 mb-4">
        <PriceDisplay price={currentPrice} size="md" highlight />
        <PricingBadge windowType={gridWindow} size="sm" animated={false} />
      </div>

      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-emerald-400 mb-1">
            <Battery className="w-4 h-4" />
            <span className="text-sm font-bold">{station.availableChargers}</span>
          </div>
          <span className="text-sm uppercase tracking-wide text-white/40">Available</span>
        </div>

        <div className="text-center border-x border-white/10">
          <div className="flex items-center justify-center gap-1 text-cyan-400 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-sm font-bold">{station.rating.toFixed(1)}</span>
          </div>
          <span className="text-sm uppercase tracking-wide text-white/40">Rating</span>
        </div>

        <div className="text-center">
          {distance !== undefined ? (
            <>
              <div className="flex items-center justify-center gap-1 text-orange-400 mb-1">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-bold">{distance.toFixed(1)}</span>
              </div>
              <span className="text-sm uppercase tracking-wide text-white/40">km away</span>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center gap-1 text-white/60 mb-1">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-bold">{station.totalChargers}</span>
              </div>
              <span className="text-sm uppercase tracking-wide text-white/40">Chargers</span>
            </>
          )}
        </div>
      </div>

      {station.amenities.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {station.amenities.slice(0, 3).map((amenity, idx) => (
              <span 
                key={idx}
                className="px-2 py-0.5 text-sm bg-white/5 rounded text-white/50"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>
      )}

      {onSetPricing && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onSetPricing();
            }}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 border-cyan-500/50 text-white font-bold uppercase tracking-wider"
            data-testid={`button-set-pricing-${station.id}`}
          >
            <IndianRupee className="w-4 h-4" />
            Set Pricing
          </Button>
        </div>
      )}
    </motion.div>
  );
}
