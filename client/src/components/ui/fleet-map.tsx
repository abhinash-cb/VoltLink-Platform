import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Zap, Battery, X, Navigation, Maximize2, Minimize2, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vehicle, Station } from "@shared/schema";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface FleetMapProps {
  vehicles: Vehicle[];
  stations?: Station[];
  filter?: "all" | "evs" | "stations";
  onFilterChange?: (filter: "all" | "evs" | "stations") => void;
  onVehicleSelect?: (vehicleId: string) => void;
}

const BANGALORE_CENTER: [number, number] = [12.9716, 77.5946];

const INDIAN_CITIES: { name: string; lat: number; lng: number }[] = [
  { name: "Delhi", lat: 28.6139, lng: 77.2090 },
  { name: "Mumbai", lat: 19.0760, lng: 72.8777 },
  { name: "Bangalore", lat: 12.9716, lng: 77.5946 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Hyderabad", lat: 17.3850, lng: 78.4867 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
  { name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  { name: "Lucknow", lat: 26.8467, lng: 80.9462 },
];

function createVehicleIcon(isLowBattery: boolean, isCharging: boolean) {
  const markerColor = isCharging ? "#00d4ff" : isLowBattery ? "#ef4444" : "#00d4ff";
  
  return L.divIcon({
    className: "custom-vehicle-marker",
    html: `
      <div class="vehicle-marker ${isLowBattery ? 'low-battery' : ''}" style="
        width: 22px;
        height: 22px;
        background: ${markerColor};
        opacity: 0.7;
        border-radius: 50%;
        border: 2px solid #0a0f14;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 8px ${markerColor}40;
        cursor: pointer;
        position: relative;
      ">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="white" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
          <circle cx="7" cy="17" r="2"/>
          <circle cx="17" cy="17" r="2"/>
        </svg>
      </div>
      ${isLowBattery ? `<div class="pulse-ring" style="
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 32px;
        height: 32px;
        border: 1px solid ${markerColor};
        border-radius: 50%;
        animation: pulse 2s ease-out infinite;
        pointer-events: none;
      "></div>` : ''}
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  });
}

function createStationIcon(availableChargers: number, totalChargers: number) {
  const availability = totalChargers > 0 ? availableChargers / totalChargers : 0;
  const markerColor = availability === 0 ? "#ef4444" : availability < 0.5 ? "#f97316" : "#10b981";
  
  return L.divIcon({
    className: "custom-station-marker",
    html: `
      <div class="station-marker" style="
        width: 26px;
        height: 26px;
        background: ${markerColor};
        opacity: 0.8;
        border-radius: 6px;
        border: 2px solid #0a0f14;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 10px ${markerColor}50;
        cursor: pointer;
        position: relative;
      ">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
          <path d="M14.5 10.5h.5a2 2 0 0 1 2 2v6.5a1 1 0 0 0 2 0V10a2 2 0 0 0-2-2h-1.5"/>
          <rect x="2" y="4" width="10" height="16" rx="2"/>
          <path d="M5 10h4"/>
          <path d="M5 14h4"/>
          <circle cx="19" cy="6" r="2"/>
        </svg>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

function VehiclePopupContent({ vehicle }: { vehicle: Vehicle }) {
  const batteryLevel = Math.round(vehicle.currentSoc);
  const batteryColor = batteryLevel <= 20 ? "#ef4444" : batteryLevel <= 50 ? "#f97316" : "#10b981";
  const estimatedRange = Math.round(batteryLevel * 0.01 * vehicle.batteryCapacityKwh * vehicle.efficiencyKmPerKwh);
  const isCharging = vehicle.totalChargingSessions % 5 === 0;

  return `
    <div style="min-width: 260px; padding: 16px; background: rgba(0,0,0,0.9); border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <div>
          <h3 style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: white; margin: 0;">${vehicle.registrationNumber}</h3>
          <p style="font-size: 12px; color: rgba(0,212,255,0.7); margin: 2px 0 0;">${vehicle.type}</p>
        </div>
        <div style="padding: 4px 8px; background: rgba(0,212,255,0.2); border: 1px solid rgba(0,212,255,0.4); border-radius: 4px; font-size: 11px; font-weight: 700; color: #00d4ff;">
          ${isCharging ? "CHARGING" : "ACTIVE"}
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <p style="color: rgba(255,255,255,0.5); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px;">Battery</p>
          <p style="font-weight: 700; color: ${batteryColor}; margin: 0;">${batteryLevel}%</p>
        </div>
        <div>
          <p style="color: rgba(255,255,255,0.5); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px;">Range</p>
          <p style="font-weight: 700; color: white; margin: 0;">${estimatedRange} km</p>
        </div>
      </div>
      
      <button style="width: 100%; margin-top: 16px; padding: 10px 16px; background: #00d4ff; border: none; border-radius: 8px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
        </svg>
        Navigate to Nearest Charger
      </button>
    </div>
  `;
}

function StationPopupContent({ station }: { station: Station }) {
  const availability = station.totalChargers > 0 ? station.availableChargers / station.totalChargers : 0;
  const statusColor = availability === 0 ? "#ef4444" : availability < 0.5 ? "#f97316" : "#10b981";
  const statusText = availability === 0 ? "FULL" : availability < 0.5 ? "BUSY" : "AVAILABLE";

  return `
    <div style="min-width: 260px; padding: 16px; background: rgba(0,0,0,0.9); border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <div>
          <h3 style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: white; margin: 0;">${station.name}</h3>
          <p style="font-size: 12px; color: rgba(16,185,129,0.7); margin: 2px 0 0;">${station.cpo}</p>
        </div>
        <div style="padding: 4px 8px; background: ${statusColor}30; border: 1px solid ${statusColor}60; border-radius: 4px; font-size: 11px; font-weight: 700; color: ${statusColor};">
          ${statusText}
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <p style="color: rgba(255,255,255,0.5); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px;">Chargers</p>
          <p style="font-weight: 700; color: white; margin: 0;">${station.availableChargers}/${station.totalChargers}</p>
        </div>
        <div>
          <p style="color: rgba(255,255,255,0.5); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px;">Price</p>
          <p style="font-weight: 700; color: white; margin: 0;">₹${station.basePricePerKwh}/kWh</p>
        </div>
      </div>
      
      <p style="color: rgba(255,255,255,0.5); font-size: 11px; margin: 12px 0 0;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 4px;">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        ${station.city}
      </p>
      
      <button style="width: 100%; margin-top: 12px; padding: 10px 16px; background: #10b981; border: none; border-radius: 8px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
        </svg>
        Get Directions
      </button>
    </div>
  `;
}

export function FleetMap({ vehicles, stations = [], filter = "all", onFilterChange, onVehicleSelect }: FleetMapProps) {
  const [activeFilter, setActiveFilter] = useState(filter);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const stationMarkersRef = useRef<L.Marker[]>([]);

  const filteredVehicles = useMemo(() => {
    switch (activeFilter) {
      case "stations":
        return [];
      case "evs":
        return vehicles;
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
      const hash1 = hashCode(v.id);
      const hash2 = hashCode(v.id + "salt");
      const hash3 = hashCode(v.registrationNumber || v.id);
      
      const latOffset = ((hash1 % 1000) - 500) / 10000 + ((hash3 % 200) - 100) / 5000;
      const lngOffset = ((hash2 % 1000) - 500) / 10000 + ((hash1 >> 4) % 200 - 100) / 5000;
      
      return {
        vehicle: v,
        lat: BANGALORE_CENTER[0] + latOffset,
        lng: BANGALORE_CENTER[1] + lngOffset,
      };
    });
  }, [filteredVehicles]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: BANGALORE_CENTER,
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
      minZoom: 4,
      maxZoom: 18,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    vehiclePositions.forEach(({ vehicle, lat, lng }) => {
      const isLowBattery = vehicle.currentSoc <= 20;
      const isCharging = vehicle.totalChargingSessions % 5 === 0;
      
      const marker = L.marker([lat, lng], {
        icon: createVehicleIcon(isLowBattery, isCharging),
      });

      marker.bindPopup(VehiclePopupContent({ vehicle }), {
        className: 'custom-popup',
        closeButton: false,
        maxWidth: 300,
      });

      marker.on('click', () => {
        onVehicleSelect?.(vehicle.id);
      });

      marker.addTo(mapRef.current!);
      markersRef.current.push(marker);
    });
  }, [vehiclePositions, onVehicleSelect]);

  useEffect(() => {
    if (!mapRef.current) return;

    stationMarkersRef.current.forEach(marker => marker.remove());
    stationMarkersRef.current = [];

    if (activeFilter === "evs") return;

    stations.forEach((station) => {
      const hashCode = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          hash = ((hash << 5) - hash) + str.charCodeAt(i);
        }
        return Math.abs(hash);
      };
      const hash1 = hashCode(station.id.toString());
      const hash2 = hashCode(station.name || station.id.toString());
      const hash3 = hashCode(station.id.toString() + "offset");
      
      const latOffset = ((hash1 % 800) - 400) / 10000 + ((hash3 % 150) - 75) / 5000;
      const lngOffset = ((hash2 % 800) - 400) / 10000 + ((hash1 >> 3) % 150 - 75) / 5000;
      const lat = BANGALORE_CENTER[0] + latOffset;
      const lng = BANGALORE_CENTER[1] + lngOffset;
      
      const marker = L.marker([lat, lng], {
        icon: createStationIcon(station.availableChargers, station.totalChargers),
      });

      marker.bindPopup(StationPopupContent({ station }), {
        className: 'custom-popup',
        closeButton: false,
        maxWidth: 300,
      });

      marker.addTo(mapRef.current!);
      stationMarkersRef.current.push(marker);
    });
  }, [stations, activeFilter]);

  useEffect(() => {
    if (mapRef.current) {
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 100);
    }
  }, [isFullscreen]);

  const handleFilterChange = (newFilter: "all" | "evs" | "stations") => {
    setActiveFilter(newFilter);
    onFilterChange?.(newFilter);
  };

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative w-full rounded-xl overflow-hidden",
        isFullscreen ? "h-screen" : "h-full"
      )}
    >
      <style>{`
        .leaflet-container {
          background: #0a0f14;
          font-family: inherit;
        }
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
          border-radius: 0 !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
        }
        .leaflet-popup-tip-container {
          display: none !important;
        }
        .leaflet-control-attribution {
          background: rgba(0,0,0,0.6) !important;
          color: rgba(255,255,255,0.5) !important;
          font-size: 10px !important;
        }
        .leaflet-control-attribution a {
          color: rgba(0,212,255,0.7) !important;
        }
        .custom-popup .leaflet-popup-close-button {
          display: none;
        }
        @keyframes pulse {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
          100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
        }
        .custom-vehicle-marker {
          background: transparent !important;
          border: none !important;
        }
      `}</style>

      <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg">
          {(["all", "evs", "stations"] as const).map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={cn(
                "px-4 py-2 text-[10px] font-semibold uppercase tracking-wider rounded-md transition-all",
                activeFilter === f
                  ? "bg-cyan-500 text-white shadow-[0_0_15px_rgba(0,212,255,0.4)]"
                  : "bg-transparent text-white/60 hover:text-white hover:bg-white/10"
              )}
              data-testid={`button-filter-${f}`}
            >
              {f === "all" && "All"}
              {f === "evs" && "EVs"}
              {f === "stations" && "Charging Stations"}
            </button>
          ))}
        </div>
        
        <button
          onClick={toggleFullscreen}
          className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors"
          data-testid="button-fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div ref={mapContainerRef} className="w-full h-full" data-testid="map-container" />
      
      <div className="absolute bottom-4 left-4 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg z-[1000]">
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span className="text-xs text-white/80 font-medium">
            {activeFilter === "stations" 
              ? `${stations.length} station${stations.length !== 1 ? "s" : ""} in view`
              : activeFilter === "evs"
              ? `${filteredVehicles.length} EV${filteredVehicles.length !== 1 ? "s" : ""} in view`
              : `${filteredVehicles.length} EV${filteredVehicles.length !== 1 ? "s" : ""}, ${stations.length} station${stations.length !== 1 ? "s" : ""} in view`
            }
          </span>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-[1000]">
        <button 
          onClick={handleZoomIn}
          className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors"
          data-testid="button-zoom-in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button 
          onClick={handleZoomOut}
          className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors"
          data-testid="button-zoom-out"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
