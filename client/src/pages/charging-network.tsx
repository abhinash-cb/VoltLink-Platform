import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Filter, Search, Zap, X } from "lucide-react";
import { StationCard } from "@/components/ui/station-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { CardSkeleton } from "@/components/chart-container";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Station, GridWindowType, CPO } from "@shared/schema";

const cpoOptions: CPO[] = ["Tata Power EZ Charge", "Statiq", "ChargeZone"];
const cities = ["All", "Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad"];

export default function ChargingNetwork() {
  const [search, setSearch] = useState("");
  const [selectedCpo, setSelectedCpo] = useState<CPO | "All">("All");
  const [selectedCity, setSelectedCity] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const { data: stations, isLoading } = useQuery<Station[]>({
    queryKey: ["/api/stations"],
  });

  const currentHour = new Date().getHours();
  let currentGridWindow: GridWindowType = "off-peak";
  if (currentHour >= 9 && currentHour < 22) {
    currentGridWindow = "peak";
  }

  const filteredStations = stations?.filter(station => {
    const matchesSearch = station.name.toLowerCase().includes(search.toLowerCase()) ||
                         station.location.toLowerCase().includes(search.toLowerCase());
    const matchesCpo = selectedCpo === "All" || station.cpo === selectedCpo;
    const matchesCity = selectedCity === "All" || station.city === selectedCity;
    return matchesSearch && matchesCpo && matchesCity;
  }) || [];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-2">
                Charging Network
              </h1>
              <p className="text-white/60">
                Multi-CPO stations across India with real-time pricing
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
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-lg border-2 text-sm font-semibold uppercase tracking-widest transition-all",
                showFilters 
                  ? "bg-white/10 border-white/30 text-white"
                  : "bg-transparent border-white/20 text-white/70 hover:border-white/30 hover:text-white"
              )}
              data-testid="button-toggle-filters"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4"
            >
              <GlassCard className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs uppercase tracking-widest text-white/50 mb-3 block">
                      Charge Point Operator
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedCpo("All")}
                        className={cn(
                          "px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wide border transition-all",
                          selectedCpo === "All"
                            ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400"
                            : "bg-transparent border-white/20 text-white/60 hover:border-white/40"
                        )}
                        data-testid="button-cpo-all"
                      >
                        All CPOs
                      </button>
                      {cpoOptions.map((cpo) => (
                        <button
                          key={cpo}
                          onClick={() => setSelectedCpo(cpo)}
                          className={cn(
                            "px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wide border transition-all",
                            selectedCpo === cpo
                              ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400"
                              : "bg-transparent border-white/20 text-white/60 hover:border-white/40"
                          )}
                          data-testid={`button-cpo-${cpo.split(" ")[0].toLowerCase()}`}
                        >
                          {cpo}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs uppercase tracking-widest text-white/50 mb-3 block">
                      City
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {cities.map((city) => (
                        <button
                          key={city}
                          onClick={() => setSelectedCity(city)}
                          className={cn(
                            "px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wide border transition-all",
                            selectedCity === city
                              ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400"
                              : "bg-transparent border-white/20 text-white/60 hover:border-white/40"
                          )}
                          data-testid={`button-city-${city.toLowerCase()}`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {(selectedCpo !== "All" || selectedCity !== "All") && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2">
                    <span className="text-xs text-white/50">Active filters:</span>
                    {selectedCpo !== "All" && (
                      <button
                        onClick={() => setSelectedCpo("All")}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 text-xs text-white/70"
                      >
                        {selectedCpo}
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    {selectedCity !== "All" && (
                      <button
                        onClick={() => setSelectedCity("All")}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 text-xs text-white/70"
                      >
                        {selectedCity}
                        <X className="w-3 h-3" />
                      </button>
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
          <div className="flex items-center gap-4 text-xs text-white/40">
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
              />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
