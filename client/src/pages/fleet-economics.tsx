import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Zap,
  Car,
  Calendar,
  ChevronRight
} from "lucide-react";
import { Link } from "wouter";
import { MetricCard } from "@/components/ui/metric-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { ChartContainer, MetricSkeleton, CardSkeleton } from "@/components/chart-container";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { cn } from "@/lib/utils";
import type { Fleet, FleetEconomics as FleetEconomicsType } from "@shared/schema";

export default function FleetEconomics() {
  const [selectedFleetId, setSelectedFleetId] = useState<string | null>(null);

  const { data: fleets, isLoading: fleetsLoading } = useQuery<Fleet[]>({
    queryKey: ["/api/fleets"],
  });

  const { data: economics, isLoading: economicsLoading } = useQuery<FleetEconomicsType>({
    queryKey: ["/api/fleets", selectedFleetId, "economics"],
    enabled: !!selectedFleetId,
  });

  const selectedFleet = fleets?.find(f => f.id === selectedFleetId);

  const pieData = economics ? [
    { name: "Peak", value: economics.peakSpend, color: "#ff4444" },
    { name: "Off-Peak", value: economics.offPeakSpend, color: "#00ff88" }
  ] : [];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-2">
            Fleet Economics
          </h1>
          <p className="text-white/60">
            Comprehensive charging cost analysis for your fleet operations
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-1">
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Your Fleets</GlassCardTitle>
              </GlassCardHeader>
              <div className="space-y-2">
                {fleetsLoading ? (
                  <>
                    <div className="h-16 bg-white/5 rounded shimmer" />
                    <div className="h-16 bg-white/5 rounded shimmer" />
                    <div className="h-16 bg-white/5 rounded shimmer" />
                  </>
                ) : (
                  fleets?.map((fleet) => (
                    <button
                      key={fleet.id}
                      onClick={() => setSelectedFleetId(fleet.id)}
                      className={cn(
                        "w-full p-4 rounded-lg text-left transition-all",
                        selectedFleetId === fleet.id
                          ? "bg-cyan-500/20 border border-cyan-500/50"
                          : "bg-white/5 border border-transparent hover:bg-white/10"
                      )}
                      data-testid={`button-fleet-${fleet.id}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white">{fleet.name}</span>
                        <ChevronRight className={cn(
                          "w-4 h-4 transition-transform",
                          selectedFleetId === fleet.id ? "text-cyan-400 rotate-90" : "text-white/40"
                        )} />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-white/50">
                        <span className="flex items-center gap-1">
                          <Car className="w-3 h-3" />
                          {fleet.totalVehicles}
                        </span>
                        <span className="text-cyan-400 font-semibold">
                          ₹{(fleet.totalSpendThisMonth / 1000).toFixed(1)}K
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          <div className="lg:col-span-3">
            {!selectedFleetId ? (
              <GlassCard className="py-16 text-center">
                <Car className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Select a Fleet</h3>
                <p className="text-white/50">
                  Choose a fleet from the sidebar to view detailed economics
                </p>
              </GlassCard>
            ) : economicsLoading ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricSkeleton />
                  <MetricSkeleton />
                  <MetricSkeleton />
                  <MetricSkeleton />
                </div>
                <CardSkeleton />
              </div>
            ) : economics && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedFleet?.name}</h2>
                    <span className="text-sm text-white/50">{selectedFleet?.operator}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-cyan-400">
                      ₹{(economics.totalSpend / 1000).toFixed(1)}K
                    </div>
                    <span className="text-xs uppercase tracking-widest text-white/50">
                      Total This Month
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricCard
                    value={`₹${economics.avgCostPerKm.toFixed(2)}`}
                    label="Avg Cost/km"
                    icon={TrendingUp}
                    color="cyan"
                    size="sm"
                  />
                  <MetricCard
                    value={economics.sessionsCount}
                    label="Sessions"
                    icon={Zap}
                    color="green"
                    size="sm"
                  />
                  <MetricCard
                    value={`${economics.totalEnergyKwh.toFixed(0)} kWh`}
                    label="Total Energy"
                    icon={Zap}
                    color="orange"
                    size="sm"
                  />
                  <MetricCard
                    value={`₹${economics.potentialSavings.toFixed(0)}`}
                    label="Potential Savings"
                    icon={TrendingDown}
                    color="green"
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <ChartContainer title="Daily Spending Trend" subtitle="Last 7 days">
                      <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={economics.dailySpend}>
                          <defs>
                            <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis 
                            dataKey="date" 
                            stroke="#ffffff40" 
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis 
                            stroke="#ffffff40" 
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(val) => `₹${val}`}
                          />
                          <Tooltip 
                            contentStyle={{
                              background: 'rgba(0,0,0,0.8)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number) => [`₹${value}`, '']}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="amount" 
                            stroke="#00d4ff" 
                            strokeWidth={2}
                            fill="url(#totalGradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>

                  <ChartContainer title="Peak vs Off-Peak">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{
                            background: 'rgba(0,0,0,0.8)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px'
                          }}
                          formatter={(value: number) => [`₹${value}`, '']}
                        />
                        <Legend 
                          verticalAlign="bottom"
                          formatter={(value) => <span className="text-white/70">{value}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>

                <ChartContainer title="Peak vs Off-Peak Daily Breakdown">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={economics.dailySpend}>
                      <XAxis 
                        dataKey="date" 
                        stroke="#ffffff40" 
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#ffffff40" 
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => `₹${val}`}
                      />
                      <Tooltip 
                        contentStyle={{
                          background: 'rgba(0,0,0,0.8)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`₹${value}`, '']}
                      />
                      <Legend 
                        formatter={(value) => <span className="text-white/70">{value}</span>}
                      />
                      <Bar 
                        dataKey="peakAmount" 
                        fill="#ff4444" 
                        radius={[4, 4, 0, 0]} 
                        name="Peak"
                        stackId="a"
                      />
                      <Bar 
                        dataKey="offPeakAmount" 
                        fill="#00ff88" 
                        radius={[4, 4, 0, 0]} 
                        name="Off-Peak"
                        stackId="a"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>

                <GlassCard>
                  <GlassCardHeader>
                    <GlassCardTitle>Cost Optimization Insights</GlassCardTitle>
                  </GlassCardHeader>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-red-400" />
                        </div>
                        <span className="font-semibold text-white">Peak Charging</span>
                      </div>
                      <div className="text-2xl font-bold text-red-400 mb-1">
                        ₹{economics.peakSpend.toLocaleString()}
                      </div>
                      <p className="text-xs text-white/50">
                        {Math.round((economics.peakSpend / economics.totalSpend) * 100)}% of total spend during peak hours
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                          <TrendingDown className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="font-semibold text-white">Potential Savings</span>
                      </div>
                      <div className="text-2xl font-bold text-emerald-400 mb-1">
                        ₹{economics.potentialSavings.toLocaleString()}
                      </div>
                      <p className="text-xs text-white/50">
                        By shifting {Math.round((economics.peakSpend / economics.totalSpend) * 50)}% of peak charging to off-peak
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
