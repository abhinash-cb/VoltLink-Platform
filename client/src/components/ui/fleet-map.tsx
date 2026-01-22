import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Zap, Battery, X, Navigation } from "lucide-react";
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
  
  const markerColor = isCharging ? "#10b981" : isLowBattery ? "#ef4444" : "#10b981";
  const glowColor = isCharging ? "rgba(16, 185, 129, 0.6)" : isLowBattery ? "rgba(239, 68, 68, 0.6)" : "rgba(16, 185, 129, 0.4)";
  const size = isLowBattery ? 28 : 24;
  
  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.15 }}
      style={{ cursor: "pointer" }}
      data-testid={`marker-vehicle-${vehicle.id}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <defs>
        <filter id={`glow-${vehicle.id}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={`gradient-${vehicle.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={markerColor} stopOpacity="0.9" />
          <stop offset="70%" stopColor={markerColor} stopOpacity="0.7" />
          <stop offset="100%" stopColor={markerColor} stopOpacity="0.5" />
        </radialGradient>
      </defs>
      
      <circle
        cx={x}
        cy={y}
        r={size + 20}
        fill="rgba(0,0,0,0.01)"
        style={{ cursor: "pointer", pointerEvents: "all" }}
      />
      
      <motion.circle
        cx={x}
        cy={y}
        r={size + 12}
        fill={glowColor}
        opacity={0.3}
        animate={isLowBattery ? { 
          r: [size + 12, size + 20, size + 12],
          opacity: [0.3, 0.5, 0.3]
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ pointerEvents: "none" }}
      />
      
      <circle
        cx={x}
        cy={y}
        r={size}
        fill={`url(#gradient-${vehicle.id})`}
        filter={`url(#glow-${vehicle.id})`}
        style={{ pointerEvents: "none" }}
      />
      
      <circle
        cx={x}
        cy={y}
        r={size - 3}
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1}
        style={{ pointerEvents: "none" }}
      />
      
      <g transform={`translate(${x - 8}, ${y - 10})`} style={{ pointerEvents: "none" }}>
        <path 
          d="M10 0L4 10h4l-2 10L16 8h-5l1-8z" 
          fill="#fff"
          opacity={0.95}
        />
      </g>
      
      {isSelected && (
        <motion.circle
          cx={x}
          cy={y}
          r={size + 8}
          fill="none"
          stroke="#fff"
          strokeWidth={2}
          strokeDasharray="6 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: `${x}px ${y}px`, pointerEvents: "none" }}
        />
      )}
    </motion.g>
  );
}

function VehiclePopup({ vehicle, onClose }: { vehicle: Vehicle; onClose: () => void }) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const batteryColor = batteryLevel <= 20 ? "#ef4444" : batteryLevel <= 50 ? "#f97316" : "#10b981";
  const estimatedRange = Math.round(batteryLevel * 0.01 * vehicle.batteryCapacityKwh * vehicle.efficiencyKmPerKwh);
  const isCharging = vehicle.totalChargingSessions % 5 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      className="absolute z-20 left-1/2 bottom-24 -translate-x-1/2 w-80 bg-[#0d1f1a]/95 backdrop-blur-xl border border-emerald-500/30 rounded-xl overflow-hidden shadow-[0_8px_32px_rgba(16,185,129,0.3)]"
    >
      <div className="p-4">
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          data-testid="button-popup-close"
        >
          <X className="w-3 h-3 text-white" />
        </button>
        
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">{vehicle.registrationNumber}</h3>
            <p className="text-xs text-emerald-400/70">{vehicle.type}</p>
          </div>
          <div className="px-2 py-1 bg-emerald-500/20 border border-emerald-500/40 rounded text-xs font-bold text-emerald-400">
            {isCharging ? "CHARGING" : "T2"}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Battery</p>
            <p className="font-bold" style={{ color: batteryColor }}>{batteryLevel}%</p>
          </div>
          <div>
            <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Range</p>
            <p className="text-white font-bold">{estimatedRange} km</p>
          </div>
        </div>
        
        <button 
          className="w-full mt-4 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 rounded-lg text-xs font-semibold uppercase tracking-wider text-white flex items-center justify-center gap-2 transition-colors"
          data-testid="button-popup-find-charger"
        >
          <Navigation className="w-4 h-4" />
          Navigate to Nearest Charger
        </button>
      </div>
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
    
    return filteredVehicles.map((v) => {
      const hash = hashCode(v.id);
      const x = 80 + (hash % 720);
      const y = 80 + ((hash >> 8) % 380);
      return { vehicle: v, x, y };
    });
  }, [filteredVehicles]);

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  const handleFilterChange = (newFilter: "all" | "low-battery" | "charging") => {
    setActiveFilter(newFilter);
    onFilterChange?.(newFilter);
  };

  return (
    <div className="relative w-full h-[550px] rounded-xl overflow-hidden">
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-2 bg-[#0d1f1a]/80 backdrop-blur-md border border-emerald-500/20 rounded-lg">
          {(["all", "low-battery", "charging"] as const).map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={cn(
                "px-4 py-2 text-[10px] font-semibold uppercase tracking-wider rounded-md transition-all",
                activeFilter === f
                  ? "bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  : "bg-transparent text-white/60 hover:text-white hover:bg-white/10"
              )}
              data-testid={`button-filter-${f}`}
            >
              {f === "all" && "All"}
              {f === "low-battery" && "Low Battery"}
              {f === "charging" && "Charging"}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 px-3 py-2 bg-[#0d1f1a]/80 backdrop-blur-md border border-emerald-500/20 rounded-lg">
          <motion.span 
            className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"
            animate={{ opacity: [1, 0.4, 1], scale: [1, 0.8, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Live</span>
        </div>
      </div>

      <svg 
        viewBox="0 0 900 550" 
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="mapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#051510" />
            <stop offset="50%" stopColor="#082018" />
            <stop offset="100%" stopColor="#051812" />
          </linearGradient>
          
          <pattern id="gridPattern" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#1a4035" strokeWidth="0.8" />
          </pattern>
          
          <filter id="mapGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#mapGradient)" />
        
        <rect width="100%" height="100%" fill="url(#gridPattern)" opacity="0.5" />
        
        <g stroke="#1a4a3a" strokeWidth="3" opacity="0.6">
          <path d="M 0 180 Q 200 200 400 180 T 900 200" fill="none" />
          <path d="M 0 350 Q 300 330 500 350 T 900 340" fill="none" />
          <path d="M 200 0 Q 220 150 200 300 T 220 550" fill="none" />
          <path d="M 450 0 Q 430 200 450 350 T 440 550" fill="none" />
          <path d="M 700 0 Q 720 180 700 350 T 710 550" fill="none" />
        </g>
        
        <g stroke="#1a4a3a" strokeWidth="1" opacity="0.4">
          <path d="M 0 100 L 300 90 Q 400 85 500 100 L 900 95" fill="none" />
          <path d="M 0 450 L 250 460 Q 450 470 650 455 L 900 460" fill="none" />
          <path d="M 100 0 L 90 200 Q 85 350 100 550" fill="none" />
          <path d="M 350 0 L 360 150 Q 365 300 350 550" fill="none" />
          <path d="M 580 0 L 570 200 Q 575 400 590 550" fill="none" />
          <path d="M 800 0 L 810 180 Q 805 350 820 550" fill="none" />
        </g>
        
        <g fill="#0f2922" opacity="0.7">
          <rect x="50" y="50" width="80" height="60" rx="2" />
          <rect x="160" y="80" width="50" height="40" rx="2" />
          <rect x="250" y="40" width="100" height="80" rx="2" />
          <rect x="380" y="60" width="60" height="50" rx="2" />
          <rect x="500" y="30" width="90" height="70" rx="2" />
          <rect x="620" y="50" width="70" height="60" rx="2" />
          <rect x="750" y="40" width="100" height="80" rx="2" />
          
          <rect x="30" y="220" width="120" height="90" rx="2" />
          <rect x="180" y="250" width="80" height="60" rx="2" />
          <rect x="300" y="200" width="100" height="100" rx="2" />
          <rect x="440" y="230" width="70" height="80" rx="2" />
          <rect x="550" y="210" width="110" height="90" rx="2" />
          <rect x="700" y="240" width="90" height="70" rx="2" />
          <rect x="820" y="200" width="60" height="100" rx="2" />
          
          <rect x="60" y="400" width="100" height="80" rx="2" />
          <rect x="200" y="420" width="80" height="60" rx="2" />
          <rect x="320" y="380" width="90" height="100" rx="2" />
          <rect x="460" y="410" width="100" height="80" rx="2" />
          <rect x="600" y="390" width="80" height="90" rx="2" />
          <rect x="720" y="420" width="110" height="70" rx="2" />
          <rect x="850" y="400" width="40" height="80" rx="2" />
        </g>
        
        <g stroke="#10b981" strokeWidth="0.5" opacity="0.15">
          <rect x="52" y="52" width="76" height="56" rx="1" fill="none" />
          <rect x="252" y="42" width="96" height="76" rx="1" fill="none" />
          <rect x="502" y="32" width="86" height="66" rx="1" fill="none" />
          <rect x="752" y="42" width="96" height="76" rx="1" fill="none" />
          <rect x="302" y="202" width="96" height="96" rx="1" fill="none" />
          <rect x="552" y="212" width="106" height="86" rx="1" fill="none" />
          <rect x="322" y="382" width="86" height="96" rx="1" fill="none" />
          <rect x="602" y="392" width="76" height="86" rx="1" fill="none" />
        </g>
        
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
        
        <g opacity="0.4">
          <text x="120" y="75" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">DISTRICT A</text>
          <text x="550" y="55" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">SECTOR 12</text>
          <text x="350" y="260" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">CENTRAL</text>
          <text x="650" y="260" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">TECH PARK</text>
          <text x="180" y="445" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">MARINA</text>
          <text x="500" y="430" fill="#3a6b5a" fontSize="8" fontWeight="500" letterSpacing="1">INDUSTRIAL</text>
        </g>
      </svg>

      <AnimatePresence>
        {selectedVehicle && (
          <VehiclePopup 
            vehicle={selectedVehicle} 
            onClose={() => setSelectedVehicleId(null)} 
          />
        )}
      </AnimatePresence>
      
      <div className="absolute bottom-4 left-4 px-4 py-2 bg-[#0d1f1a]/80 backdrop-blur-md border border-emerald-500/20 rounded-lg">
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-white/80 font-medium">
            {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? "s" : ""} in view
          </span>
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button 
          className="w-10 h-10 bg-[#0d1f1a]/80 backdrop-blur-md border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400/60 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
          data-testid="button-zoom-in"
        >
          <span className="text-lg font-light">+</span>
        </button>
        <button 
          className="w-10 h-10 bg-[#0d1f1a]/80 backdrop-blur-md border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400/60 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
          data-testid="button-zoom-out"
        >
          <span className="text-lg font-light">−</span>
        </button>
      </div>
    </div>
  );
}
