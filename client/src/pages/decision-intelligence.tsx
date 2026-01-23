import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Brain, 
  Zap, 
  Clock, 
  TrendingDown,
  RefreshCw,
  Car,
} from "lucide-react";
import { RecommendationCard, ComparisonCard } from "@/components/ui/recommendation-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { CardSkeleton } from "@/components/chart-container";
import { Slider } from "@/components/ui/slider";
import { CriticalAlertsSection } from "@/components/ui/vehicle-card";
import { FleetMap } from "@/components/ui/fleet-map";
import { cn } from "@/lib/utils";
import type { Recommendation, Vehicle, Fleet, GridWindowType, Station } from "@shared/schema";

import tataNexonImg from "@/assets/images/tata-nexon-ev.jpg";
import mgZsImg from "@/assets/images/mg-zs-ev.jpg";
import hyundaiKonaImg from "@/assets/images/hyundai-kona.jpg";
import mahindraEveritoImg from "@/assets/images/mahindra-everito.jpg";
import bydAtto3Img from "@/assets/images/byd-atto3.jpg";

const vehicleImages: Record<string, string> = {
  "Tata Nexon EV": tataNexonImg,
  "MG ZS EV": mgZsImg,
  "Hyundai Kona": hyundaiKonaImg,
  "Mahindra e-Verito": mahindraEveritoImg,
  "BYD Atto 3": bydAtto3Img,
};

export default function DecisionIntelligence() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [energyNeeded, setEnergyNeeded] = useState(25);
  const [selectedRecommendation, setSelectedRecommendation] = useState<string | null>(null);

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: fleets } = useQuery<Fleet[]>({
    queryKey: ["/api/fleets"],
  });

  const { data: recommendations, isLoading: recommendationsLoading, refetch } = useQuery<Recommendation[]>({
    queryKey: ["/api/decisions/recommend"],
  });

  const { data: stations } = useQuery<Station[]>({
    queryKey: ["/api/stations"],
  });

  const currentHour = new Date().getHours();
  let currentGridWindow: GridWindowType = "off-peak";
  let nextWindow: GridWindowType = "peak";
  let hoursUntilNextWindow = 0;

  if (currentHour >= 9 && currentHour < 18) {
    currentGridWindow = "peak";
    nextWindow = "off-peak";
    hoursUntilNextWindow = 22 - currentHour;
  } else if (currentHour >= 18 && currentHour < 22) {
    currentGridWindow = "peak";
    nextWindow = "off-peak";
    hoursUntilNextWindow = 22 - currentHour;
  } else {
    currentGridWindow = "off-peak";
    nextWindow = "peak";
    hoursUntilNextWindow = currentHour < 9 ? 9 - currentHour : 24 - currentHour + 9;
  }

  const chargeNowCost = energyNeeded * (currentGridWindow === "peak" ? 15.6 : 10.5);
  const chargeWaitCost = energyNeeded * (nextWindow === "peak" ? 15.6 : 10.5);
  const savings = Math.max(0, chargeNowCost - chargeWaitCost);

  const lowBatteryVehicles = vehicles?.filter(v => v.currentSoc <= 20) || [];

  const handleFindCharger = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    const element = document.getElementById("recommendations-section");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="w-full px-4 sm:px-8 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-2">
                Decision Intelligence
              </h1>
              <p className="text-white/60">
                AI-powered charging recommendations with explainable rationale
              </p>
            </div>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-white/20 text-white/70 hover:border-cyan-400/50 hover:text-cyan-400 transition-all text-sm font-semibold uppercase tracking-widest"
              data-testid="button-refresh-recommendations"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </motion.div>

        {!vehiclesLoading && vehicles && lowBatteryVehicles.length > 0 && (
          <CriticalAlertsSection 
            vehicles={vehicles} 
            onFindCharger={handleFindCharger}
          />
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
            <div className="p-6 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20 flex items-center justify-center">
                  <Car className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-wider text-white">
                    Live Fleet Status
                  </h2>
                  <p className="text-sm text-white/50">
                    {vehicles?.length || 0} vehicles • {lowBatteryVehicles.length} low battery
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <motion.span 
                  className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00d4ff]"
                  animate={{ opacity: [1, 0.4, 1], scale: [1, 0.8, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Live</span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex flex-col lg:flex-row gap-4 h-[500px]">
                <div className="w-full lg:w-[70%] h-full">
                  {vehicles && (
                    <FleetMap 
                      vehicles={vehicles}
                      stations={stations}
                      onVehicleSelect={setSelectedVehicleId}
                    />
                  )}
                </div>
                      
                <div className="w-full lg:w-[30%] h-full flex flex-col bg-[#1a1a1a] rounded-lg border border-white/10">
                  <div className="p-4 border-b border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white">
                        Fleet Vehicles
                      </h4>
                      <span className="text-[10px] text-white/50 uppercase tracking-wider">
                        {vehicles?.length || 0} total
                      </span>
                    </div>
                    <input 
                      type="text"
                      placeholder="Search vehicles..."
                      className="w-full bg-[#0f0f0f] border border-white/10 rounded-md px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50"
                      data-testid="input-search-vehicles"
                    />
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                          {vehiclesLoading ? (
                            [...Array(4)].map((_, i) => (
                              <div key={i} className="bg-[#0f0f0f] rounded-lg p-3 animate-pulse">
                                <div className="flex gap-3">
                                  <div className="w-14 h-10 bg-white/10 rounded" />
                                  <div className="flex-1 space-y-2">
                                    <div className="h-3 bg-white/10 rounded w-24" />
                                    <div className="h-2 bg-white/10 rounded w-16" />
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            [...(vehicles || [])]
                              .sort((a, b) => a.currentSoc - b.currentSoc)
                              .map(vehicle => {
                                const isSelected = selectedVehicleId === vehicle.id.toString();
                                const estimatedRange = Math.round((vehicle.currentSoc / 100) * vehicle.batteryCapacityKwh * vehicle.efficiencyKmPerKwh);
                                const batteryColor = vehicle.currentSoc <= 20 
                                  ? "#ef4444" 
                                  : vehicle.currentSoc <= 50 
                                    ? "#f97316" 
                                    : "#10b981";
                                
                                return (
                                  <button
                                    key={vehicle.id}
                                    onClick={() => setSelectedVehicleId(vehicle.id.toString())}
                                    className={cn(
                                      "w-full bg-[#0f0f0f] rounded-lg p-3 text-left transition-all border",
                                      isSelected 
                                        ? "border-cyan-500 shadow-[0_0_12px_rgba(0,212,255,0.2)]" 
                                        : "border-white/5 hover:border-white/15"
                                    )}
                                    data-testid={`vehicle-card-${vehicle.id}`}
                                  >
                                    <div className="flex gap-3">
                                      <div className="w-14 h-10 rounded bg-[#252525] flex-shrink-0 overflow-hidden">
                                        <img 
                                          src={vehicleImages[vehicle.type] || tataNexonImg}
                                          alt={vehicle.type}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-medium text-white truncate">
                                            {vehicle.registrationNumber}
                                          </span>
                                          <span 
                                            className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                                            style={{ 
                                              backgroundColor: `${batteryColor}20`,
                                              color: batteryColor 
                                            }}
                                          >
                                            {Math.round(vehicle.currentSoc)}%
                                          </span>
                                        </div>
                                        <div className="text-[10px] text-white/40 truncate mt-0.5">
                                          {vehicle.type}
                                        </div>
                                        <div className="flex items-center justify-between mt-1.5">
                                          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                                            <div 
                                              className="h-full rounded-full transition-all"
                                              style={{ 
                                                width: `${Math.round(vehicle.currentSoc)}%`,
                                                backgroundColor: batteryColor
                                              }}
                                            />
                                          </div>
                                          <span className="text-[10px] text-white/40 ml-2">
                                            {estimatedRange} km
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </button>
                                );
                              })
                    )}
                  </div>
                  
                  <div className="p-3 border-t border-white/10 flex items-center justify-center gap-4 text-[10px] text-white/50">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      {vehicles?.filter(v => v.currentSoc > 50).length || 0} Good
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      {vehicles?.filter(v => v.currentSoc > 20 && v.currentSoc <= 50).length || 0} Low
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      {vehicles?.filter(v => v.currentSoc <= 20).length || 0} Critical
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" id="recommendations-section">
          <motion.div
            key={selectedVehicleId || "empty"}
            initial={{ scale: 0.98, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-1"
          >
            <GlassCard className={cn(
              "transition-all duration-300",
              selectedVehicleId && "ring-2 ring-cyan-400/50 shadow-[0_0_30px_rgba(0,212,255,0.15)]"
            )}>
              <GlassCardHeader>
                <GlassCardTitle>Charging Parameters</GlassCardTitle>
              </GlassCardHeader>
              
              <div className="space-y-6">
                <div>
                  <label className="text-xs uppercase tracking-widest text-white/50 mb-3 block">
                    {selectedVehicleId ? "Change Vehicle" : "Select Vehicle"}
                  </label>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                    {vehicles?.slice(0, 6).map((vehicle) => {
                      const isSelected = selectedVehicleId === vehicle.id;
                      const vehicleImg = vehicleImages[vehicle.type] || tataNexonImg;
                      const batteryColor = vehicle.currentSoc <= 20 ? "bg-red-400" : vehicle.currentSoc <= 50 ? "bg-orange-400" : "bg-emerald-400";
                      
                      return (
                        <motion.button
                          key={vehicle.id}
                          onClick={() => setSelectedVehicleId(vehicle.id)}
                          className={cn(
                            "w-full p-3 rounded-xl border transition-all duration-200 text-left flex items-center gap-3",
                            isSelected 
                              ? "bg-cyan-400/10 border-cyan-400/50 shadow-[0_0_15px_rgba(0,212,255,0.1)]" 
                              : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                          )}
                          whileTap={{ scale: 0.98 }}
                          data-testid={`vehicle-card-${vehicle.id}`}
                        >
                          <div className={cn(
                            "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                            isSelected ? "border-cyan-400 bg-cyan-400" : "border-white/30"
                          )}>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-2 h-2 rounded-full bg-white"
                              />
                            )}
                          </div>
                          
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                            <img 
                              src={vehicleImg} 
                              alt={vehicle.type}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className={cn(
                                "text-sm font-medium truncate",
                                isSelected ? "text-cyan-400" : "text-white"
                              )}>
                                {vehicle.registrationNumber}
                              </span>
                              <span className={cn(
                                "text-xs font-bold flex-shrink-0",
                                vehicle.currentSoc <= 20 ? "text-red-400" : vehicle.currentSoc <= 50 ? "text-orange-400" : "text-emerald-400"
                              )}>
                                {Math.round(vehicle.currentSoc)}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div 
                                  className={cn("h-full rounded-full", batteryColor)}
                                  style={{ width: `${vehicle.currentSoc}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs uppercase tracking-widest text-white/50">
                    Energy Needed
                  </label>
                  <span className="text-cyan-400 font-bold">{energyNeeded} kWh</span>
                </div>
                <Slider
                  value={[energyNeeded]}
                  onValueChange={([val]) => setEnergyNeeded(val)}
                  min={5}
                  max={60}
                  step={5}
                  className="py-4"
                  data-testid="slider-energy"
                />
                <div className="flex justify-between text-xs text-white/40 mt-1">
                  <span>5 kWh</span>
                  <span>60 kWh</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase tracking-widest text-white/50">Current Grid</span>
                  <PricingBadge windowType={currentGridWindow} size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-white/50">Next Window</span>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-white/40" />
                    <span className="text-sm text-white/60">in {hoursUntilNextWindow}h</span>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
          </motion.div>

          <div className="lg:col-span-2">
            <GlassCard>
              <GlassCardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <GlassCardTitle>Charging Decision</GlassCardTitle>
                      <p className="text-xs text-white/40 mt-0.5">Compare your options</p>
                    </div>
                  </div>
                  {savings > 0 && (
                    <div className="px-3 py-1.5 bg-emerald-400/20 border border-emerald-400/30 rounded-full">
                      <span className="text-xs font-bold text-emerald-400">Save ₹{savings.toFixed(0)}</span>
                    </div>
                  )}
                </div>
              </GlassCardHeader>
              
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  className={cn(
                    "relative p-4 rounded-xl border-2 transition-all text-left",
                    savings <= 0 
                      ? "bg-cyan-400/10 border-cyan-400/50" 
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  )}
                  whileTap={{ scale: 0.98 }}
                  data-testid="option-charge-now"
                >
                  {savings <= 0 && (
                    <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-cyan-400 rounded-full">
                      <span className="text-[10px] font-bold text-black uppercase">Best</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className={cn("w-4 h-4", savings <= 0 ? "text-cyan-400" : "text-white/60")} />
                    <span className={cn("text-sm font-semibold", savings <= 0 ? "text-cyan-400" : "text-white")}>Charge Now</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-white">₹{chargeNowCost.toFixed(0)}</span>
                      <span className="text-xs text-white/40">est.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <PricingBadge windowType={currentGridWindow} size="sm" />
                      <span className="text-xs text-white/50">₹{currentGridWindow === "peak" ? "15.6" : "10.5"}/kWh</span>
                    </div>
                  </div>
                </motion.button>
                
                <motion.button
                  className={cn(
                    "relative p-4 rounded-xl border-2 transition-all text-left",
                    savings > 0 
                      ? "bg-emerald-400/10 border-emerald-400/50" 
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  )}
                  whileTap={{ scale: 0.98 }}
                  data-testid="option-wait-charge"
                >
                  {savings > 0 && (
                    <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-emerald-400 rounded-full">
                      <span className="text-[10px] font-bold text-black uppercase">Best</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className={cn("w-4 h-4", savings > 0 ? "text-emerald-400" : "text-white/60")} />
                    <span className={cn("text-sm font-semibold", savings > 0 ? "text-emerald-400" : "text-white")}>Wait & Charge</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-white">₹{chargeWaitCost.toFixed(0)}</span>
                      <span className="text-xs text-white/40">est.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <PricingBadge windowType={nextWindow} size="sm" />
                      <span className="text-xs text-white/50">in {hoursUntilNextWindow}h</span>
                    </div>
                  </div>
                </motion.button>
              </div>
            </GlassCard>
          </div>
        </div>

        <GlassCard className="mb-8">
          <GlassCardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <GlassCardTitle>Recommended Stations</GlassCardTitle>
                <p className="text-xs text-white/40 mt-0.5">
                  Ranked by cost savings, distance, and availability
                </p>
              </div>
            </div>
          </GlassCardHeader>

          {recommendationsLoading ? (
            <div className="space-y-4">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div className="space-y-4">
              {recommendations?.map((rec, idx) => (
                <RecommendationCard
                  key={rec.id}
                  recommendation={rec}
                  rank={idx + 1}
                  isSelected={selectedRecommendation === rec.id}
                  onClick={() => setSelectedRecommendation(rec.id)}
                />
              ))}
            </div>
          )}
        </GlassCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Grid-Aware</h3>
                <p className="text-xs text-white/50">Real-time pricing optimization</p>
              </div>
            </div>
            <p className="text-sm text-white/60">
              VoltLink monitors grid pricing windows and recommends optimal charging times to minimize costs.
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Cost Savings</h3>
                <p className="text-xs text-white/50">Up to 30% reduction</p>
              </div>
            </div>
            <p className="text-sm text-white/60">
              By shifting charging to off-peak hours, fleets can achieve significant cost savings on electricity.
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Brain className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Explainable AI</h3>
                <p className="text-xs text-white/50">Transparent decision logic</p>
              </div>
            </div>
            <p className="text-sm text-white/60">
              Every recommendation comes with clear rationale so fleet managers understand the "why" behind each decision.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
