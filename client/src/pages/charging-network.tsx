import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Filter, Search, Zap, X, IndianRupee, Sun, Moon, Minus, Plus } from "lucide-react";
import { StationCard } from "@/components/ui/station-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { CardSkeleton } from "@/components/chart-container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Station, GridWindowType } from "@shared/schema";

const cities = ["All", "Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad"];

const MY_CPO = "Tata Power EZ Charge" as const;

export default function ChargingNetwork() {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [pricingStation, setPricingStation] = useState<Station | null>(null);
  const [peakPrice, setPeakPrice] = useState(0);
  const [offPeakPrice, setOffPeakPrice] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stations, isLoading } = useQuery<Station[]>({
    queryKey: ["/api/stations"],
  });

  const updatePricingMutation = useMutation({
    mutationFn: async (data: { stationId: string; peakPrice: number; offPeakPrice: number }) => {
      return apiRequest("PATCH", `/api/stations/${data.stationId}/pricing`, {
        peakPrice: data.peakPrice,
        offPeakPrice: data.offPeakPrice,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stations"] });
      toast({
        title: "Pricing Updated",
        description: "Station pricing has been updated successfully.",
      });
      setPricingStation(null);
    },
  });

  const openPricingDialog = (station: Station) => {
    setPricingStation(station);
    setPeakPrice(Math.round(station.basePricePerKwh * 1.3 * 100) / 100);
    setOffPeakPrice(Math.round(station.basePricePerKwh * 0.7 * 100) / 100);
  };

  const handleSavePricing = () => {
    if (!pricingStation) return;
    updatePricingMutation.mutate({
      stationId: pricingStation.id,
      peakPrice,
      offPeakPrice,
    });
  };

  const currentHour = new Date().getHours();
  let currentGridWindow: GridWindowType = "off-peak";
  if (currentHour >= 9 && currentHour < 22) {
    currentGridWindow = "peak";
  }

  const filteredStations = stations?.filter(station => {
    const matchesSearch = station.name.toLowerCase().includes(search.toLowerCase()) ||
                         station.location.toLowerCase().includes(search.toLowerCase());
    const matchesCpo = station.cpo === MY_CPO;
    const matchesCity = selectedCity === "All" || station.city === selectedCity;
    return matchesSearch && matchesCpo && matchesCity;
  }) || [];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="w-full px-4 sm:px-8 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-2">
                My Charging Network
              </h1>
              <p className="text-white/60">
                Manage your stations and set pricing for peak and off-peak hours
              </p>
            </div>
            <div className="flex items-center gap-3">
              <PricingBadge windowType={currentGridWindow} size="lg" />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
              <Input
                placeholder="Search stations by name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12"
                data-testid="input-search-stations"
              />
            </div>
            <Button
              variant={showFilters ? "secondary" : "outline"}
              onClick={() => setShowFilters(!showFilters)}
              className="font-semibold uppercase tracking-widest"
              data-testid="button-toggle-filters"
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4"
            >
              <GlassCard className="p-4">
                <div>
                  <div>
                    <label className="text-sm uppercase tracking-widest text-white/50 mb-3 block">
                      City
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {cities.map((city) => (
                        <Button
                          key={city}
                          variant={selectedCity === city ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCity(city)}
                          className={cn(
                            "font-semibold uppercase tracking-wide",
                            selectedCity === city && "bg-cyan-500/20 border-cyan-500/50 text-cyan-400"
                          )}
                          data-testid={`button-city-${city.toLowerCase()}`}
                        >
                          {city}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedCity !== "All" && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2">
                    <span className="text-sm text-white/50">Active filters:</span>
                    {selectedCity !== "All" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedCity("All")}
                        data-testid="button-clear-city-filter"
                      >
                        {selectedCity}
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}
        </motion.div>

        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-white/50">
            {filteredStations.length} stations found
          </span>
          <div className="flex items-center gap-4 text-sm text-white/40">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Tata Power
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              Statiq
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              ChargeZone
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : filteredStations.length === 0 ? (
          <GlassCard className="py-16 text-center">
            <MapPin className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Stations Found</h3>
            <p className="text-white/50">
              Try adjusting your search or filters to find charging stations
            </p>
          </GlassCard>
        ) : (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.05
                }
              }
            }}
          >
            {filteredStations.map((station) => (
              <StationCard
                key={station.id}
                station={station}
                gridWindow={currentGridWindow}
                distance={Math.random() * 15 + 1}
                onSetPricing={() => openPricingDialog(station)}
              />
            ))}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {pricingStation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setPricingStation(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black uppercase tracking-wider text-white">Set Pricing</h2>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setPricingStation(null)}
                  data-testid="button-close-pricing-dialog"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="mb-6">
                <h3 className="text-white font-semibold mb-1">{pricingStation.name}</h3>
                <p className="text-white/50 text-sm">{pricingStation.location}, {pricingStation.city}</p>
              </div>

              <div className="space-y-6">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <Sun className="w-5 h-5 text-orange-400" />
                    <span className="text-sm uppercase tracking-widest text-white/60">Peak Hours (9 AM - 10 PM)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setPeakPrice(Math.max(0, peakPrice - 0.5))}
                      data-testid="button-peak-decrease"
                    >
                      <Minus className="w-5 h-5" />
                    </Button>
                    <div className="flex items-center gap-1">
                      <IndianRupee className="w-6 h-6 text-orange-400" />
                      <span className="text-3xl font-bold text-white">{peakPrice.toFixed(2)}</span>
                      <span className="text-white/40 text-sm">/kWh</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setPeakPrice(peakPrice + 0.5)}
                      data-testid="button-peak-increase"
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <Moon className="w-5 h-5 text-cyan-400" />
                    <span className="text-sm uppercase tracking-widest text-white/60">Off-Peak Hours (10 PM - 9 AM)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setOffPeakPrice(Math.max(0, offPeakPrice - 0.5))}
                      data-testid="button-offpeak-decrease"
                    >
                      <Minus className="w-5 h-5" />
                    </Button>
                    <div className="flex items-center gap-1">
                      <IndianRupee className="w-6 h-6 text-cyan-400" />
                      <span className="text-3xl font-bold text-white">{offPeakPrice.toFixed(2)}</span>
                      <span className="text-white/40 text-sm">/kWh</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setOffPeakPrice(offPeakPrice + 0.5)}
                      data-testid="button-offpeak-increase"
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setPricingStation(null)}
                  className="flex-1 font-semibold uppercase tracking-wide"
                  data-testid="button-cancel-pricing"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSavePricing}
                  disabled={updatePricingMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 border-cyan-500/50 text-white font-bold uppercase tracking-wide"
                  data-testid="button-save-pricing"
                >
                  {updatePricingMutation.isPending ? "Saving..." : "Save Pricing"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
