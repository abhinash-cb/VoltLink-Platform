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
  z: number;
  onClick: () => void;
  isSelected: boolean;
}

function IsometricBuilding({ x, y, width, height, depth }: { x: number; y: number; width: number; height: number; depth: number }) {
  const topColor = "#1a1a2e";
  const leftColor = "#0f0f1a";
  const rightColor = "#16162a";
  const glowColor = "rgba(0, 212, 255, 0.1)";
  
  const isoX = x;
  const isoY = y;
  
  const topPoints = `
    ${isoX},${isoY - height}
    ${isoX + width},${isoY - height + depth/2}
    ${isoX + width + width},${isoY - height}
    ${isoX + width},${isoY - height - depth/2}
  `;
  
  const leftPoints = `
    ${isoX},${isoY - height}
    ${isoX + width},${isoY - height + depth/2}
    ${isoX + width},${isoY + depth/2}
    ${isoX},${isoY}
  `;
  
  const rightPoints = `
    ${isoX + width},${isoY - height + depth/2}
    ${isoX + width + width},${isoY - height}
    ${isoX + width + width},${isoY}
    ${isoX + width},${isoY + depth/2}
  `;
  
  return (
    <g>
      <polygon points={leftPoints} fill={leftColor} stroke="#00d4ff" strokeWidth="0.3" strokeOpacity="0.2" />
      <polygon points={rightPoints} fill={rightColor} stroke="#00d4ff" strokeWidth="0.3" strokeOpacity="0.2" />
      <polygon points={topPoints} fill={topColor} stroke="#00d4ff" strokeWidth="0.3" strokeOpacity="0.3" />
      {height > 60 && (
        <>
          {[...Array(Math.floor(height / 15))].map((_, i) => (
            <g key={i}>
              <rect 
                x={isoX + 3} 
                y={isoY - height + 8 + i * 15} 
                width={4} 
                height={6} 
                fill={Math.random() > 0.3 ? "#00d4ff" : "#1a1a2e"} 
                opacity={0.4}
              />
              <rect 
                x={isoX + width + width - 7} 
                y={isoY - height + 8 + i * 15} 
                width={4} 
                height={6} 
                fill={Math.random() > 0.3 ? "#f97316" : "#1a1a2e"} 
                opacity={0.4}
              />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

function VehicleMarker3D({ vehicle, x, y, z, onClick, isSelected }: VehicleMarkerProps) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const isLowBattery = batteryLevel <= 20;
  const isCharging = vehicle.totalChargingSessions % 5 === 0;
  
  const markerColor = isCharging ? "#00ff88" : isLowBattery ? "#ff4444" : "#00d4ff";
  const pinHeight = 40;
  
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
      <circle
        cx={x}
        cy={y - 20}
        r={35}
        fill="rgba(0,0,0,0.01)"
        style={{ cursor: "pointer", pointerEvents: "all" }}
      />
      <ellipse
        cx={x}
        cy={y + 5}
        rx={12}
        ry={6}
        fill={markerColor}
        opacity={0.3}
        style={{ pointerEvents: "none" }}
      />
      
      <motion.ellipse
        cx={x}
        cy={y + 5}
        rx={18}
        ry={9}
        fill="none"
        stroke={markerColor}
        strokeWidth={1}
        opacity={0.5}
        style={{ pointerEvents: "none" }}
        animate={isLowBattery ? { 
          rx: [18, 28, 18],
          ry: [9, 14, 9],
          opacity: [0.5, 0.1, 0.5]
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      />
      
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y - pinHeight}
        stroke={markerColor}
        strokeWidth={2}
        opacity={0.8}
        style={{ pointerEvents: "none" }}
      />
      
      <circle
        cx={x}
        cy={y - pinHeight - 12}
        r={14}
        fill="#0a0a0f"
        stroke={markerColor}
        strokeWidth={2}
        style={{ pointerEvents: "none" }}
      />
      <circle
        cx={x}
        cy={y - pinHeight - 12}
        r={10}
        fill={markerColor}
        opacity={0.2}
        style={{ pointerEvents: "none" }}
      />
      
      {isCharging ? (
        <g transform={`translate(${x - 5}, ${y - pinHeight - 18})`} style={{ pointerEvents: "none" }}>
          <path d="M6 0L0 7h4l-1 7L10 7H6l0-7z" fill={markerColor} />
        </g>
      ) : isLowBattery ? (
        <g style={{ pointerEvents: "none" }}>
          <circle cx={x} cy={y - pinHeight - 12} r={6} fill="#ff4444" />
          <text x={x} y={y - pinHeight - 8} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">!</text>
        </g>
      ) : (
        <circle cx={x} cy={y - pinHeight - 12} r={5} fill={markerColor} style={{ pointerEvents: "none" }} />
      )}
      
      {isSelected && (
        <motion.ellipse
          cx={x}
          cy={y + 5}
          rx={25}
          ry={12}
          fill="none"
          stroke="#fff"
          strokeWidth={2}
          strokeDasharray="6 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: `${x}px ${y + 5}px`, pointerEvents: "none" }}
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
      className="absolute z-20 right-4 top-20 w-80 bg-[#0a0a0f]/95 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden shadow-[0_8px_32px_rgba(0,212,255,0.3)]"
    >
      <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />
      
      <div className="p-4">
        <button 
          onClick={onClose}
          className="absolute top-4 right-3 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          data-testid="button-popup-close"
        >
          <X className="w-3 h-3 text-white" />
        </button>
        
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
            <Zap className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">{vehicle.type}</h3>
            <p className="text-xs text-white/50">{vehicle.registrationNumber}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10 mb-4">
          <div className="relative">
            <svg width="60" height="30" viewBox="0 0 60 30">
              <rect x="2" y="5" width="48" height="20" rx="4" fill="none" stroke={batteryColor} strokeWidth="2" />
              <rect x="50" y="10" width="6" height="10" rx="2" fill={batteryColor} />
              <rect x="6" y="9" width={Math.max(4, (batteryLevel / 100) * 40)} height="12" rx="2" fill={batteryColor} />
            </svg>
          </div>
          <div>
            <span className="text-3xl font-black" style={{ color: batteryColor }}>{batteryLevel}%</span>
            <p className="text-xs text-white/50">{estimatedRange} km range</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-xs mb-4">
          <div className="p-3 bg-white/5 rounded-lg border border-white/5">
            <p className="text-white/40 uppercase tracking-wider mb-1">Efficiency</p>
            <p className="text-white font-semibold">{vehicle.efficiencyKmPerKwh.toFixed(1)} km/kWh</p>
          </div>
          <div className="p-3 bg-white/5 rounded-lg border border-white/5">
            <p className="text-white/40 uppercase tracking-wider mb-1">Total Distance</p>
            <p className="text-white font-semibold">{Math.round(vehicle.totalKmDriven).toLocaleString()} km</p>
          </div>
        </div>
        
        <button 
          className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg text-xs font-semibold uppercase tracking-wider text-white flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] transition-shadow"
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

  const buildings = useMemo(() => {
    const buildingData = [];
    const gridSize = 8;
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (Math.random() > 0.3) {
          const baseX = 80 + i * 90;
          const baseY = 180 + j * 50 - i * 25;
          const height = 30 + Math.random() * 100;
          const width = 15 + Math.random() * 20;
          buildingData.push({
            x: baseX,
            y: baseY,
            width,
            height,
            depth: 20,
            key: `${i}-${j}`
          });
        }
      }
    }
    return buildingData.sort((a, b) => (a.y + a.x) - (b.y + b.x));
  }, []);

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
      const gridX = (hash % 6) + 1;
      const gridY = ((hash >> 4) % 5) + 1;
      
      const x = 150 + gridX * 80 + ((hash % 40) - 20);
      const y = 200 + gridY * 40 - gridX * 20 + ((hash >> 8) % 30 - 15);
      const z = gridX + gridY;
      
      return { vehicle: v, x, y, z };
    });
  }, [filteredVehicles]);

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  const handleFilterChange = (newFilter: "all" | "low-battery" | "charging") => {
    setActiveFilter(newFilter);
    onFilterChange?.(newFilter);
  };

  return (
    <div className="relative w-full h-[550px] rounded-xl overflow-hidden bg-[#050508]">
      <div className="absolute top-4 left-4 right-4 z-10 p-4 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 mr-2">View:</span>
          {(["all", "low-battery", "charging"] as const).map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={cn(
                "px-4 py-2 text-[10px] font-semibold uppercase tracking-wider border rounded-lg transition-all",
                activeFilter === f
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(0,212,255,0.3)]"
                  : "bg-transparent border-white/20 text-white/70 hover:border-white/40"
              )}
              data-testid={`button-filter-${f}`}
            >
              {f === "all" && "All Vehicles"}
              {f === "low-battery" && "Low Battery"}
              {f === "charging" && "Charging"}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#00d4ff] shadow-[0_0_10px_#00d4ff]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Active</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#ff4444] shadow-[0_0_10px_#ff4444]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Low Battery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#00ff88] shadow-[0_0_10px_#00ff88]" />
              <span className="text-[10px] uppercase tracking-wider text-white/60">Charging</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#00ff88]/10 border border-[#00ff88]/30 rounded-full">
            <motion.span 
              className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]"
              animate={{ opacity: [1, 0.4, 1], scale: [1, 0.8, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00ff88]">Live</span>
          </div>
        </div>
      </div>

      <svg 
        viewBox="0 0 900 550" 
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0a0a12" />
            <stop offset="50%" stopColor="#0f0f1a" />
            <stop offset="100%" stopColor="#1a1a2e" />
          </linearGradient>
          
          <radialGradient id="cityGlow" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
          </radialGradient>
          
          <filter id="glow3d">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#skyGradient)" />
        <rect width="100%" height="100%" fill="url(#cityGlow)" />
        
        <g opacity="0.15">
          {[...Array(20)].map((_, i) => (
            <line
              key={`h${i}`}
              x1="0"
              y1={100 + i * 25}
              x2="900"
              y2={100 + i * 25 - 100}
              stroke="#00d4ff"
              strokeWidth="0.5"
            />
          ))}
          {[...Array(25)].map((_, i) => (
            <line
              key={`v${i}`}
              x1={i * 40}
              y1="0"
              x2={i * 40 + 200}
              y2="550"
              stroke="#00d4ff"
              strokeWidth="0.5"
            />
          ))}
        </g>
        
        <g>
          {buildings.map((b) => (
            <IsometricBuilding
              key={b.key}
              x={b.x}
              y={b.y}
              width={b.width}
              height={b.height}
              depth={b.depth}
            />
          ))}
        </g>
        
        <g filter="url(#glow3d)">
          {vehiclePositions
            .sort((a, b) => a.z - b.z)
            .map(({ vehicle, x, y, z }) => (
              <VehicleMarker3D
                key={vehicle.id}
                vehicle={vehicle}
                x={x}
                y={y}
                z={z}
                onClick={() => {
                  setSelectedVehicleId(vehicle.id);
                  onVehicleSelect?.(vehicle.id);
                }}
                isSelected={selectedVehicleId === vehicle.id}
              />
            ))}
        </g>
        
        <g opacity="0.6">
          <text x="750" y="480" fill="#fff" fontSize="11" fontWeight="600" letterSpacing="3" opacity="0.4">
            FLEET COVERAGE
          </text>
          <text x="750" y="495" fill="#00d4ff" fontSize="9" letterSpacing="2" opacity="0.6">
            MUMBAI METRO
          </text>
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
      
      <div className="absolute bottom-4 left-4 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg">
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span className="text-xs text-white/80 font-medium">
            {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? "s" : ""} in view
          </span>
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button 
          className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors"
          data-testid="button-zoom-in"
        >
          <span className="text-lg font-light">+</span>
        </button>
        <button 
          className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors"
          data-testid="button-zoom-out"
        >
          <span className="text-lg font-light">−</span>
        </button>
      </div>
    </div>
  );
}
