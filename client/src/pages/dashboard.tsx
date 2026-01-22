import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  Car, 
  Zap, 
  DollarSign, 
  Calendar,
  TrendingUp,
  MapPin,
  Coins,
  Activity
} from "lucide-react";
import { MetricCard, HeroMetric } from "@/components/ui/metric-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { PricingBadge } from "@/components/ui/pricing-badge";
import { StatusBadge, GlassTable, GlassTableHeader, GlassTableBody, GlassTableRow, GlassTableCell } from "@/components/ui/glass-table";
import { ChartContainer, MetricSkeleton, TableSkeleton } from "@/components/chart-container";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import type { DashboardStats, ChargingSession, Fleet } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery<ChargingSession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: fleets, isLoading: fleetsLoading } = useQuery<Fleet[]>({
    queryKey: ["/api/fleets"],
  });

  const recentSessions = sessions?.slice(0, 5) || [];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-500/10" />
        <div className="absolute inset-0 grid-lines opacity-50" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white mb-4">
              Intelligent
              <span className="text-gradient-cyan"> Charging</span>
            </h1>
            <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto">
              Grid-aware EV charging decision intelligence for your fleet
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {statsLoading ? (
              <>
                <MetricSkeleton />
                <MetricSkeleton />
                <MetricSkeleton />
                <MetricSkeleton />
              </>
            ) : (
              <>
                <HeroMetric value={stats?.totalFleetVehicles || 0} label="Fleet Vehicles" />
                <HeroMetric value={stats?.activeSessions || 0} label="Active Sessions" />
                <HeroMetric value={stats?.totalStations || 0} label="Stations" />
                <HeroMetric value={`₹${((stats?.totalCreditsEarned || 0) / 1000).toFixed(1)}K`} label="Credits Earned" />
              </>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center mt-12"
          >
            {stats && <PricingBadge windowType={stats.currentGridWindow} size="lg" />}
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsLoading ? (
            <>
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
            </>
          ) : (
            <>
              <MetricCard 
                value={`₹${(stats?.todayCost || 0).toLocaleString()}`}
                label="Today's Cost"
                icon={DollarSign}
                color="cyan"
              />
              <MetricCard 
                value={`₹${(stats?.weeklySpend || 0).toLocaleString()}`}
                label="Weekly Spend"
                icon={Calendar}
                color="green"
              />
              <MetricCard 
                value={`₹${(stats?.avgCostPerKm || 0).toFixed(2)}`}
                label="Avg Cost/km"
                icon={TrendingUp}
                color="orange"
              />
              <MetricCard 
                value={stats?.activeSessions || 0}
                label="Active Sessions"
                icon={Activity}
                color="cyan"
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ChartContainer title="Weekly Spending Trend">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart
                data={[
                  { day: "Mon", spend: 4500, peak: 2800, offPeak: 1700 },
                  { day: "Tue", spend: 5200, peak: 3100, offPeak: 2100 },
                  { day: "Wed", spend: 4800, peak: 2600, offPeak: 2200 },
                  { day: "Thu", spend: 5800, peak: 3400, offPeak: 2400 },
                  { day: "Fri", spend: 6200, peak: 3800, offPeak: 2400 },
                  { day: "Sat", spend: 3500, peak: 1800, offPeak: 1700 },
                  { day: "Sun", spend: 3200, peak: 1500, offPeak: 1700 },
                ]}
              >
                <defs>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="day" 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `₹${val/1000}K`}
                />
                <Tooltip 
                  contentStyle={{
                    background: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                  }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`₹${value}`, '']}
                />
                <Area 
                  type="monotone" 
                  dataKey="spend" 
                  stroke="#00d4ff" 
                  strokeWidth={2}
                  fill="url(#spendGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>

          <ChartContainer title="Peak vs Off-Peak Distribution">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  { day: "Mon", peak: 2800, offPeak: 1700 },
                  { day: "Tue", peak: 3100, offPeak: 2100 },
                  { day: "Wed", peak: 2600, offPeak: 2200 },
                  { day: "Thu", peak: 3400, offPeak: 2400 },
                  { day: "Fri", peak: 3800, offPeak: 2400 },
                  { day: "Sat", peak: 1800, offPeak: 1700 },
                  { day: "Sun", peak: 1500, offPeak: 1700 },
                ]}
              >
                <XAxis 
                  dataKey="day" 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `₹${val/1000}K`}
                />
                <Tooltip 
                  contentStyle={{
                    background: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [`₹${value}`, '']}
                />
                <Bar dataKey="peak" fill="#ff4444" radius={[4, 4, 0, 0]} name="Peak" />
                <Bar dataKey="offPeak" fill="#00ff88" radius={[4, 4, 0, 0]} name="Off-Peak" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {sessionsLoading ? (
              <TableSkeleton rows={5} />
            ) : (
              <GlassCard>
                <GlassCardHeader>
                  <GlassCardTitle>Recent Charging Sessions</GlassCardTitle>
                </GlassCardHeader>
                <div className="overflow-x-auto -mx-6">
                  <GlassTable>
                    <GlassTableHeader>
                      <GlassTableRow isHeader>
                        <GlassTableCell isHeader>Vehicle</GlassTableCell>
                        <GlassTableCell isHeader>Station</GlassTableCell>
                        <GlassTableCell isHeader>Energy</GlassTableCell>
                        <GlassTableCell isHeader>Cost</GlassTableCell>
                        <GlassTableCell isHeader>Status</GlassTableCell>
                      </GlassTableRow>
                    </GlassTableHeader>
                    <GlassTableBody>
                      {recentSessions.map((session) => (
                        <GlassTableRow key={session.id}>
                          <GlassTableCell>
                            <div className="flex items-center gap-2">
                              <Car className="w-4 h-4 text-cyan-400" />
                              <span className="font-medium text-white">{session.vehicleId.slice(0, 8)}</span>
                            </div>
                          </GlassTableCell>
                          <GlassTableCell>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-white/40" />
                              <span>{session.stationId.slice(0, 8)}</span>
                            </div>
                          </GlassTableCell>
                          <GlassTableCell>
                            <span className="text-emerald-400 font-semibold">{session.energyKwh.toFixed(1)} kWh</span>
                          </GlassTableCell>
                          <GlassTableCell>
                            <span className="text-white font-bold">₹{session.totalCost.toFixed(0)}</span>
                          </GlassTableCell>
                          <GlassTableCell>
                            <StatusBadge status={session.status} />
                          </GlassTableCell>
                        </GlassTableRow>
                      ))}
                    </GlassTableBody>
                  </GlassTable>
                </div>
              </GlassCard>
            )}
          </div>

          <div>
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Fleet Overview</GlassCardTitle>
              </GlassCardHeader>
              <div className="space-y-4">
                {fleetsLoading ? (
                  <>
                    <div className="h-16 bg-white/5 rounded shimmer" />
                    <div className="h-16 bg-white/5 rounded shimmer" />
                    <div className="h-16 bg-white/5 rounded shimmer" />
                  </>
                ) : (
                  fleets?.slice(0, 3).map((fleet) => (
                    <div 
                      key={fleet.id}
                      className="p-4 rounded-lg bg-white/5 border border-white/10 transition-all hover:bg-white/10"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white">{fleet.name}</span>
                        <span className="text-xs text-white/50">{fleet.operator}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-white/60">
                          <Car className="w-3.5 h-3.5" />
                          <span>{fleet.totalVehicles} vehicles</span>
                        </div>
                        <span className="text-cyan-400 font-bold">
                          ₹{(fleet.totalSpendThisMonth / 1000).toFixed(1)}K
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
