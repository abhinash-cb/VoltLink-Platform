import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  Zap, 
  Clock, 
  TrendingDown,
  RefreshCw,
  Car,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { RecommendationCard, ComparisonCard } from "@/components/ui/recommendation-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { CardSkeleton } from "@/components/chart-container";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { CriticalAlertsSection } from "@/components/ui/vehicle-card";
import { FleetMap } from "@/components/ui/fleet-map";
import { cn } from "@/lib/utils";
import type { Recommendation, Vehicle, Fleet, GridWindowType, Station } from "@shared/schema";

export default function DecisionIntelligence() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [energyNeeded, setEnergyNeeded] = useState(25);
  const [selectedRecommendation, setSelectedRecommendation] = useState<string | null>(null);
  const [fleetSectionExpanded, setFleetSectionExpanded] = useState(true);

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
            <button
              onClick={() => setFleetSectionExpanded(!fleetSectionExpanded)}
              className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
              data-testid="button-toggle-fleet-section"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20 flex items-center justify-center">
                  <Car className="w-6 h-6 text-cyan-400" />
                </div>
                <div className="text-left">
                  <h2 className="text-xl font-black uppercase tracking-wider text-white">
                    Live Fleet Status
                  </h2>
                  <p className="text-sm text-white/50">
                    {vehicles?.length || 0} vehicles • {lowBatteryVehicles.length} low battery
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <motion.span 
                    className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]"
                    animate={{ opacity: [1, 0.5, 1], scale: [1, 0.8, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#00ff88]">Live</span>
                </div>
                {fleetSectionExpanded ? (
                  <ChevronUp className="w-5 h-5 text-white/50" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-white/50" />
                )}
              </div>
            </button>
            
            <AnimatePresence>
              {fleetSectionExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="w-full lg:w-[70%]">
                        {vehicles && (
                          <FleetMap 
                            vehicles={vehicles}
                            stations={stations}
                            onVehicleSelect={setSelectedVehicleId}
                          />
                        )}
                      </div>
                      
                      <div className="w-full lg:w-[30%] flex flex-col bg-[#0d1f3c] rounded-lg border border-[#1a3a5c]">
                        <div className="p-4 border-b border-[#1a3a5c]">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-white">
                              Fleet Vehicles
                            </h4>
                            <span className="text-[10px] text-[#4a9eff]/70 uppercase tracking-wider">
                              {vehicles?.length || 0} total
                            </span>
                          </div>
                          <input 
                            type="text"
                            placeholder="Search vehicles..."
                            className="w-full bg-[#0a1628] border border-[#1a3a5c] rounded-md px-3 py-2 text-sm text-white placeholder:text-[#4a9eff]/40 focus:outline-none focus:border-[#4a9eff]/50"
                            data-testid="input-search-vehicles"
                          />
                        </div>
                        
                        <div className="flex-1 overflow-y-auto max-h-[450px] p-3 space-y-2">
                          {vehiclesLoading ? (
                            [...Array(4)].map((_, i) => (
                              <div key={i} className="bg-[#0a1628] rounded-lg p-3 animate-pulse">
                                <div className="flex gap-3">
                                  <div className="w-16 h-10 bg-[#1a3a5c] rounded" />
                                  <div className="flex-1 space-y-2">
                                    <div className="h-3 bg-[#1a3a5c] rounded w-24" />
                                    <div className="h-2 bg-[#1a3a5c] rounded w-16" />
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
                                  ? "#ff4444" 
                                  : vehicle.currentSoc <= 50 
                                    ? "#f97316" 
                                    : "#00ff88";
                                
                                const vehicleImages: Record<string, string> = {
                                  "Tata Nexon EV": "https://imgd.aeplcdn.com/664x374/n/cw/ec/141867/nexon-ev-exterior-right-front-three-quarter-5.jpeg?isig=0&q=80",
                                  "MG ZS EV": "https://imgd.aeplcdn.com/664x374/n/cw/ec/130583/zs-ev-exterior-right-front-three-quarter-2.jpeg?isig=0&q=80",
                                  "Hyundai Kona": "https://imgd.aeplcdn.com/664x374/n/cw/ec/38466/kona-electric-exterior-right-front-three-quarter-2.jpeg?isig=0&q=80",
                                  "Mahindra e-Verito": "https://imgd.aeplcdn.com/664x374/n/cw/ec/26742/everito-exterior-right-front-three-quarter-3.png?q=80",
                                  "BYD Atto 3": "https://imgd.aeplcdn.com/664x374/n/cw/ec/112983/atto-3-exterior-right-front-three-quarter-2.jpeg?isig=0&q=80"
                                };
                                
                                return (
                                  <button
                                    key={vehicle.id}
                                    onClick={() => setSelectedVehicleId(vehicle.id.toString())}
                                    className={cn(
                                      "w-full bg-[#0a1628] rounded-lg p-3 text-left transition-all border",
                                      isSelected 
                                        ? "border-[#4a9eff] shadow-[0_0_12px_rgba(74,158,255,0.3)]" 
                                        : "border-[#1a3a5c] hover:border-[#2a4a6c]"
                                    )}
                                    data-testid={`vehicle-card-${vehicle.id}`}
                                  >
                                    <div className="flex gap-3">
                                      <div className="w-16 h-10 rounded overflow-hidden bg-[#1a3a5c] flex-shrink-0">
                                        <img 
                                          src={vehicleImages[vehicle.type] || vehicleImages["Tata Nexon EV"]}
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
                                            {vehicle.currentSoc}%
                                          </span>
                                        </div>
                                        <div className="text-[10px] text-[#4a9eff]/60 truncate mt-0.5">
                                          {vehicle.type}
                                        </div>
                                        <div className="flex items-center justify-between mt-1.5">
                                          <div className="flex-1 h-1 bg-[#1a3a5c] rounded-full overflow-hidden">
                                            <div 
                                              className="h-full rounded-full transition-all"
                                              style={{ 
                                                width: `${vehicle.currentSoc}%`,
                                                backgroundColor: batteryColor
                                              }}
                                            />
                                          </div>
                                          <span className="text-[10px] text-[#4a9eff]/50 ml-2">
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
                        
                        <div className="p-3 border-t border-[#1a3a5c] flex items-center justify-center gap-4 text-[10px] text-[#4a9eff]/50">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#00ff88]" />
                            {vehicles?.filter(v => v.currentSoc > 50).length || 0} Good
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#f97316]" />
                            {vehicles?.filter(v => v.currentSoc > 20 && v.currentSoc <= 50).length || 0} Low
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#ff4444]" />
                            {vehicles?.filter(v => v.currentSoc <= 20).length || 0} Critical
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" id="recommendations-section">
          <GlassCard className="lg:col-span-1">
            <GlassCardHeader>
              <GlassCardTitle>Charging Parameters</GlassCardTitle>
            </GlassCardHeader>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs uppercase tracking-widest text-white/50 mb-3 block">
                  Select Vehicle
                </label>
                <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                  <SelectTrigger 
                    className="bg-white/5 border-white/10 text-white"
                    data-testid="select-vehicle"
                  >
                    <SelectValue placeholder="Choose a vehicle" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10">
                    {vehicles?.map((vehicle) => (
                      <SelectItem 
                        key={vehicle.id} 
                        value={vehicle.id}
                        className="text-white hover:bg-white/10"
                      >
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4" />
                          <span>{vehicle.registrationNumber}</span>
                          <span className="text-white/50 text-xs">({Math.round(vehicle.currentSoc)}%)</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ComparisonCard
                title="Charge Now"
                scenario="now"
                price={currentGridWindow === "peak" ? 15.6 : 10.5}
                gridWindow={currentGridWindow}
                estimatedCost={chargeNowCost}
                isRecommended={savings <= 0}
              />
              <ComparisonCard
                title="Wait & Charge"
                scenario="wait"
                price={nextWindow === "peak" ? 15.6 : 10.5}
                gridWindow={nextWindow}
                estimatedCost={chargeWaitCost}
                waitTime={hoursUntilNextWindow * 60}
                savings={savings}
                isRecommended={savings > 0}
              />
            </div>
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
