import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Brain, 
  Zap, 
  Clock, 
  MapPin, 
  TrendingDown,
  RefreshCw,
  Car,
  Battery
} from "lucide-react";
import { RecommendationCard, ComparisonCard } from "@/components/ui/recommendation-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { MetricCard } from "@/components/ui/metric-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { CardSkeleton, MetricSkeleton } from "@/components/chart-container";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import type { Recommendation, Vehicle, Fleet, GridWindowType } from "@shared/schema";

export default function DecisionIntelligence() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [energyNeeded, setEnergyNeeded] = useState(25);
  const [selectedRecommendation, setSelectedRecommendation] = useState<string | null>(null);

  const { data: vehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: fleets } = useQuery<Fleet[]>({
    queryKey: ["/api/fleets"],
  });

  const { data: recommendations, isLoading: recommendationsLoading, refetch } = useQuery<Recommendation[]>({
    queryKey: ["/api/decisions/recommend"],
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

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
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
                          <span className="text-white/50 text-xs">({vehicle.type})</span>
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
