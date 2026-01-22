import { motion } from "framer-motion";
import { Battery, MapPin, Zap, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@shared/schema";

interface VehicleCardProps {
  vehicle: Vehicle;
  critical?: boolean;
  compact?: boolean;
  onFindCharger?: (vehicleId: string) => void;
  onViewOnMap?: (vehicleId: string) => void;
}

function BatteryIcon({ level }: { level: number }) {
  const batteryColor = level <= 20 ? "#ff4444" : level <= 50 ? "#f97316" : "#00ff88";
  const fillWidth = Math.max(4, (level / 100) * 28);
  
  return (
    <svg width="48" height="32" viewBox="0 0 48 32" className="flex-shrink-0">
      <rect x="2" y="6" width="38" height="20" rx="3" fill="none" stroke={batteryColor} strokeWidth="2" />
      <rect x="40" y="11" width="4" height="10" rx="1" fill={batteryColor} />
      <rect x="6" y="10" width={fillWidth} height="12" rx="1" fill={batteryColor} />
      {level <= 20 && (
        <g>
          <circle cx="42" cy="8" r="7" fill="#ff4444" />
          <text x="42" y="12" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">!</text>
        </g>
      )}
    </svg>
  );
}

export function VehicleCard({ vehicle, critical = false, compact = false, onFindCharger, onViewOnMap }: VehicleCardProps) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const batteryColor = batteryLevel <= 20 ? "#ff4444" : batteryLevel <= 50 ? "#f97316" : "#00ff88";
  const estimatedRange = Math.round(batteryLevel * 0.01 * vehicle.batteryCapacityKwh * vehicle.efficiencyKmPerKwh);
  
  const isCharging = vehicle.totalChargingSessions % 5 === 0;
  const status = isCharging ? "charging" : batteryLevel > 30 ? "active" : "idle";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={cn(
        "relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden transition-all duration-300",
        "hover:bg-white/8 hover:border-white/20 hover:shadow-[0_8px_32px_rgba(0,212,255,0.2)]",
        critical && "border-[#ff4444]/50 shadow-[0_0_20px_rgba(255,68,68,0.3)]",
        compact ? "min-w-[240px] max-w-[280px] p-4" : "min-w-[280px] max-w-[320px] p-5"
      )}
      data-testid={`card-vehicle-${vehicle.id}`}
    >
      {critical && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ff4444] to-[#f97316]" />
      )}

      <div className="relative w-full h-36 rounded-lg overflow-hidden mb-4 bg-black/40">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-transparent to-purple-500/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400/30 to-blue-500/30 flex items-center justify-center">
            <Zap className="w-10 h-10 text-cyan-400" />
          </div>
        </div>
        
        <div className={cn(
          "absolute top-3 right-3 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5",
          status === "charging" && "bg-cyan-500/30 border border-cyan-400 text-cyan-400",
          status === "active" && "bg-emerald-500/30 border border-emerald-400 text-emerald-400",
          status === "idle" && "bg-white/10 border border-white/30 text-white/70"
        )}>
          {status === "charging" && <><Zap className="w-3 h-3" /> Charging</>}
          {status === "active" && <><span className="w-2 h-2 rounded-full bg-emerald-400" /> Active</>}
          {status === "idle" && <><span className="w-2 h-2 rounded-full bg-white/50 border border-white/30" /> Idle</>}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">{vehicle.type}</h3>
          <p className="text-xs uppercase tracking-wide text-white/50">{vehicle.registrationNumber}</p>
        </div>

        <div className="flex items-center gap-4 p-4 bg-black/30 rounded-lg border border-white/5">
          <BatteryIcon level={batteryLevel} />
          <div className="flex flex-col gap-1">
            <span 
              className="text-3xl font-black tracking-tight"
              style={{ color: batteryColor }}
            >
              {batteryLevel}%
            </span>
            <span className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              {estimatedRange} km range
            </span>
          </div>
        </div>

        {batteryLevel <= 20 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 px-3 py-2 bg-[#ff4444]/10 border border-[#ff4444]/30 rounded-md"
          >
            <AlertTriangle className="w-4 h-4 text-[#ff4444] animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#ff4444]">
              Low Battery - Charge Soon
            </span>
          </motion.div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={() => onViewOnMap?.(vehicle.id)}
            className="flex-1 px-4 py-2.5 bg-transparent border-2 border-white/30 rounded text-[11px] font-semibold uppercase tracking-wider text-white transition-all hover:bg-white/10 hover:border-white/50"
            data-testid={`button-view-map-${vehicle.id}`}
          >
            <MapPin className="w-3.5 h-3.5 inline mr-1.5" />
            Map
          </button>
          <button
            onClick={() => onFindCharger?.(vehicle.id)}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded text-[11px] font-semibold uppercase tracking-wider text-white transition-all hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] hover:-translate-y-0.5"
            data-testid={`button-find-charger-${vehicle.id}`}
          >
            <Zap className="w-3.5 h-3.5 inline mr-1.5" />
            Charger
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function CriticalAlertsSection({ vehicles, onFindCharger }: { vehicles: Vehicle[], onFindCharger?: (id: string) => void }) {
  const lowBatteryVehicles = vehicles.filter(v => v.currentSoc <= 20);
  
  if (lowBatteryVehicles.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 p-6 bg-[#ff4444]/10 backdrop-blur-xl border-2 border-[#ff4444]/30 rounded-xl shadow-[0_0_30px_rgba(255,68,68,0.2)]"
      data-testid="section-critical-alerts"
    >
      <div className="flex items-center gap-3 mb-4">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-10 h-10 rounded-lg bg-[#ff4444]/20 flex items-center justify-center"
        >
          <AlertTriangle className="w-6 h-6 text-[#ff4444]" />
        </motion.div>
        <h2 className="text-xl font-black uppercase tracking-wider text-[#ff4444]">
          {lowBatteryVehicles.length} Vehicle{lowBatteryVehicles.length > 1 ? 's' : ''} Need Immediate Charging
        </h2>
      </div>
      
      <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {lowBatteryVehicles.map(vehicle => (
          <VehicleCard 
            key={vehicle.id} 
            vehicle={vehicle} 
            critical 
            compact
            onFindCharger={onFindCharger}
          />
        ))}
      </div>
    </motion.div>
  );
}
