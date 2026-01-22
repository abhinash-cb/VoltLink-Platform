import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Zap, Battery, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vehicle, Station } from "@shared/schema";

interface FleetMapProps {
  vehicles: Vehicle[];
  stations?: Station[];
  filter?: "all" | "low-battery" | "charging";
  onFilterChange?: (filter: "all" | "low-battery" | "charging") => void;
  onVehicleSelect?: (vehicleId: string) => void;
}

interface VehicleMarkerProps {
  vehicle: Vehicle;
  x: number;
  y: number;
  onClick: () => void;
  isSelected: boolean;
}

function VehicleMarker({ vehicle, x, y, onClick, isSelected }: VehicleMarkerProps) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const isLowBattery = batteryLevel <= 20;
  const isCharging = vehicle.totalChargingSessions % 5 === 0;
  
  const markerColor = isCharging ? "#00ff88" : isLowBattery ? "#ff4444" : "#00d4ff";
  
  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.2 }}
      onClick={onClick}
      style={{ cursor: "pointer" }}
      data-testid={`marker-vehicle-${vehicle.id}`}
    >
      <motion.circle
        cx={x}
        cy={y}
        r={isLowBattery ? 24 : 18}
        fill={markerColor}
        opacity={0.2}
        animate={isLowBattery ? { 
          scale: [1, 1.3, 1], 
          opacity: [0.2, 0.4, 0.2] 
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.circle
        cx={x}
        cy={y}
        r={isLowBattery ? 18 : 14}
        fill={markerColor}
        opacity={0.4}
      />
      <circle
        cx={x}
        cy={y}
        r={isLowBattery ? 12 : 10}
        fill={markerColor}
        stroke="#fff"
        strokeWidth={2}
      />
      
      {isLowBattery && (
        <>
          <circle cx={x + 12} cy={y - 10} r={6} fill="#ff4444" />
          <text x={x + 12} y={y - 6} textAnchor="middle" fontSize="8" fill="#fff" fontWeight="bold">!</text>
        </>
      )}
      
      {isCharging && (
        <g transform={`translate(${x - 5}, ${y - 5})`}>
          <path d="M6.5 0L0 6.5h4l-1 6.5L10 6h-4l0.5-6z" fill="#fff" />
        </g>
      )}
      
      {isSelected && (
        <circle
          cx={x}
          cy={y}
          r={20}
          fill="none"
          stroke="#fff"
          strokeWidth={2}
          strokeDasharray="4 4"
        />
      )}
    </motion.g>
  );
}

function VehiclePopup({ vehicle, onClose }: { vehicle: Vehicle; onClose: () => void }) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const batteryColor = batteryLevel <= 20 ? "#ff4444" : batteryLevel <= 50 ? "#f97316" : "#00ff88";
  const estimatedRange = Math.round(batteryLevel * 0.01 * vehicle.batteryCapacityKwh * vehicle.efficiencyKmPerKwh);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      className="absolute z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 bg-black/90 backdrop-blur-xl border border-white/20 rounded-xl p-4 shadow-[0_8px_32px_rgba(0,212,255,0.3)]"
    >
      <button 
        onClick={onClose}
        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
        data-testid="button-popup-close"
      >
        <X className="w-3 h-3 text-white" />
      </button>
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400/20 to-blue-500/20 flex items-center justify-center">
          <Zap className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">{vehicle.type}</h3>
          <p className="text-xs text-white/50">{vehicle.registrationNumber}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg mb-4">
        <Battery className="w-6 h-6" style={{ color: batteryColor }} />
        <div>
          <span className="text-2xl font-black" style={{ color: batteryColor }}>{batteryLevel}%</span>
          <p className="text-xs text-white/50">{estimatedRange} km range</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 bg-white/5 rounded-lg">
          <p className="text-white/40 uppercase tracking-wider mb-1">Efficiency</p>
          <p className="text-white font-semibold">{vehicle.efficiencyKmPerKwh.toFixed(1)} km/kWh</p>
        </div>
        <div className="p-2 bg-white/5 rounded-lg">
          <p className="text-white/40 uppercase tracking-wider mb-1">Total km</p>
          <p className="text-white font-semibold">{Math.round(vehicle.totalKmDriven).toLocaleString()}</p>
        </div>
      </div>
      
      <button 
        className="w-full mt-4 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded text-xs font-semibold uppercase tracking-wider text-white"
        data-testid="button-popup-find-charger"
      >
        Find Nearest Charger
      </button>
    </motion.div>
  );
}

export function FleetMap({ vehicles, filter = "all", onFilterChange, onVehicleSelect }: FleetMapProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState(filter);

  const filteredVehicles = useMemo(() => {
    switch (activeFilter) {
      case "low-battery":
        return vehicles.filter(v => v.currentSoc <= 20);
      case "charging":
        return vehicles.filter(v => v.totalChargingSessions % 5 === 0);
      default:
        return vehicles;
    }
  }, [vehicles, activeFilter]);

  const vehiclePositions = useMemo(() => {
    const hashCode = (str: string) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      return Math.abs(hash);
    };
    
    return filteredVehicles.map((v, idx) => {
      const hash = hashCode(v.id);
      const angle = (idx / Math.max(filteredVehicles.length, 1)) * 2 * Math.PI;
      const radiusOffset = (hash % 100);
      const radius = 150 + radiusOffset;
      const xOffset = ((hash % 80) - 40);
      const yOffset = (((hash >> 8) % 60) - 30);
      return {
        vehicle: v,
        x: 400 + Math.cos(angle) * radius + xOffset,
        y: 250 + Math.sin(angle) * radius + yOffset,
      };
    });
  }, [filteredVehicles]);

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  const handleFilterChange = (newFilter: "all" | "low-battery" | "charging") => {
    setActiveFilter(newFilter);
    onFilterChange?.(newFilter);
  };

  return (
    <div className="relative w-full h-[500px] rounded-xl overflow-hidden bg-[#0a0a0a]">
      <div className="absolute top-4 left-4 right-4 z-10 p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 mr-2">Filters:</span>
          {(["all", "low-battery", "charging"] as const).map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={cn(
                "px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider border-2 rounded transition-all",
                activeFilter === f
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-400"
                  : "bg-transparent border-white/30 text-white hover:border-white/50"
              )}
              data-testid={`button-filter-${f}`}
            >
              {f === "all" && "All Vehicles"}
              {f === "low-battery" && "Low Battery"}
              {f === "charging" && "Charging"}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00d4ff] shadow-[0_0_8px_#00d4ff]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Normal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff4444] shadow-[0_0_8px_#ff4444]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Low Battery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Charging</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <motion.span 
              className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]"
              animate={{ opacity: [1, 0.5, 1], scale: [1, 0.8, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00ff88]">Live</span>
          </div>
        </div>
      </div>

      <svg 
        viewBox="0 0 800 500" 
        className="w-full h-full"
        style={{ background: "radial-gradient(ellipse at center, #111 0%, #0a0a0a 100%)" }}
      >
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        <circle cx="400" cy="250" r="200" fill="url(#mapGlow)" />
        
        <g opacity="0.2" stroke="#00d4ff" strokeWidth="0.5">
          {[...Array(8)].map((_, i) => (
            <circle key={i} cx="400" cy="250" r={50 + i * 30} fill="none" />
          ))}
          {[...Array(12)].map((_, i) => {
            const angle = (i / 12) * 2 * Math.PI;
            return (
              <line 
                key={i}
                x1="400"
                y1="250"
                x2={400 + Math.cos(angle) * 250}
                y2={250 + Math.sin(angle) * 250}
              />
            );
          })}
        </g>
        
        <g filter="url(#glow)">
          {vehiclePositions.map(({ vehicle, x, y }) => (
            <VehicleMarker
              key={vehicle.id}
              vehicle={vehicle}
              x={x}
              y={y}
              onClick={() => {
                setSelectedVehicleId(vehicle.id);
                onVehicleSelect?.(vehicle.id);
              }}
              isSelected={selectedVehicleId === vehicle.id}
            />
          ))}
        </g>
        
        <text x="400" y="490" textAnchor="middle" fill="#fff" opacity="0.3" fontSize="10" fontWeight="600" letterSpacing="2">
          FLEET COVERAGE AREA
        </text>
      </svg>

      <AnimatePresence>
        {selectedVehicle && (
          <VehiclePopup 
            vehicle={selectedVehicle} 
            onClose={() => setSelectedVehicleId(null)} 
          />
        )}
      </AnimatePresence>
      
      <div className="absolute bottom-4 left-4 px-3 py-1.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-full">
        <span className="text-xs text-white/60">
          {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? "s" : ""} displayed
        </span>
      </div>
    </div>
  );
}
