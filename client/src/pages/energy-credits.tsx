import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Coins, 
  TrendingUp, 
  Leaf, 
  Zap,
  Award,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  Store,
  BarChart3,
  Activity,
  Clock,
  Plus,
  X
} from "lucide-react";
import { HeroMetric, MetricCard } from "@/components/ui/metric-card";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/glass-card";
import { ChartContainer, MetricSkeleton, TableSkeleton } from "@/components/chart-container";
import { GlassTable, GlassTableHeader, GlassTableBody, GlassTableRow, GlassTableCell } from "@/components/ui/glass-table";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { EnergyCredit, Fleet, CreditListing, CreditTransaction, MarketplaceStats, InsertCreditListing, InsertCreditTransaction } from "@shared/schema";

const creditTypeConfig = {
  "off-peak-bonus": {
    label: "Off-Peak Bonus",
    icon: Zap,
    color: "text-cyan-400",
    bg: "bg-cyan-500/20",
    border: "border-cyan-500/30"
  },
  "green-energy": {
    label: "Green Energy",
    icon: Leaf,
    color: "text-emerald-400",
    bg: "bg-emerald-500/20",
    border: "border-emerald-500/30"
  },
  "efficiency-bonus": {
    label: "Efficiency Bonus",
    icon: Award,
    color: "text-purple-400",
    bg: "bg-purple-500/20",
    border: "border-purple-500/30"
  }
};

export default function EnergyCredits() {
  const [selectedFleetId, setSelectedFleetId] = useState<string | null>(null);
  const [marketplaceTab, setMarketplaceTab] = useState<string>("orderbook");
  const [sellDialogOpen, setSellDialogOpen] = useState(false);
  const [buyDialogOpen, setBuyDialogOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<CreditListing | null>(null);
  
  const [sellForm, setSellForm] = useState({
    creditType: "off-peak-bonus" as "off-peak-bonus" | "green-energy" | "efficiency-bonus",
    quantity: "",
    pricePerCredit: "",
  });
  
  const { toast } = useToast();

  const { data: fleets, isLoading: fleetsLoading } = useQuery<Fleet[]>({
    queryKey: ["/api/fleets"],
  });

  const { data: credits, isLoading: creditsLoading } = useQuery<EnergyCredit[]>({
    queryKey: ["/api/credits", selectedFleetId],
  });

  const { data: listings, isLoading: listingsLoading } = useQuery<CreditListing[]>({
    queryKey: ["/api/marketplace/listings"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<CreditTransaction[]>({
    queryKey: ["/api/marketplace/transactions"],
  });

  const { data: marketStats, isLoading: statsLoading } = useQuery<MarketplaceStats>({
    queryKey: ["/api/marketplace/stats"],
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: InsertCreditListing) => {
      return apiRequest("POST", "/api/marketplace/listings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/stats"] });
      setSellDialogOpen(false);
      setSellForm({ creditType: "off-peak-bonus", quantity: "", pricePerCredit: "" });
      toast({ title: "Listing Created", description: "Your credits are now listed for sale on the marketplace." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create listing. Please try again.", variant: "destructive" });
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: InsertCreditTransaction) => {
      return apiRequest("POST", "/api/marketplace/transactions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/credits"] });
      setBuyDialogOpen(false);
      setSelectedListing(null);
      toast({ title: "Purchase Complete", description: "Credits have been added to your account." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete purchase. Please try again.", variant: "destructive" });
    },
  });

  const handleSellSubmit = () => {
    const selectedFleet = fleets?.[0];
    if (!selectedFleet) return;
    
    const quantity = parseInt(sellForm.quantity);
    const pricePerCredit = parseFloat(sellForm.pricePerCredit);
    
    if (isNaN(quantity) || quantity <= 0) {
      toast({ title: "Invalid Quantity", description: "Please enter a valid quantity.", variant: "destructive" });
      return;
    }
    if (isNaN(pricePerCredit) || pricePerCredit <= 0) {
      toast({ title: "Invalid Price", description: "Please enter a valid price.", variant: "destructive" });
      return;
    }
    
    createListingMutation.mutate({
      fleetId: selectedFleet.id,
      fleetName: selectedFleet.name,
      orderType: "sell",
      creditType: sellForm.creditType,
      quantity,
      pricePerCredit,
      status: "open",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
  };

  const handleBuyConfirm = () => {
    if (!selectedListing) return;
    const buyerFleet = fleets?.[0];
    if (!buyerFleet) return;
    
    createTransactionMutation.mutate({
      buyerFleetId: buyerFleet.id,
      buyerFleetName: buyerFleet.name,
      sellerFleetId: selectedListing.fleetId,
      sellerFleetName: selectedListing.fleetName,
      creditType: selectedListing.creditType,
      quantity: selectedListing.quantity,
      pricePerCredit: selectedListing.pricePerCredit,
      totalAmount: selectedListing.quantity * selectedListing.pricePerCredit,
      status: "confirmed",
      buyerListingId: null,
      sellerListingId: selectedListing.id,
    });
  };

  const openBuyDialog = (listing: CreditListing) => {
    setSelectedListing(listing);
    setBuyDialogOpen(true);
  };

  const totalCredits = credits?.reduce((sum, c) => sum + c.creditsEarned, 0) || 0;
  
  const creditsByType = credits?.reduce((acc, credit) => {
    acc[credit.creditType] = (acc[credit.creditType] || 0) + credit.creditsEarned;
    return acc;
  }, {} as Record<string, number>) || {};

  const weeklyData = [
    { week: "Week 1", credits: 245, sessions: 12 },
    { week: "Week 2", credits: 312, sessions: 15 },
    { week: "Week 3", credits: 189, sessions: 9 },
    { week: "Week 4", credits: 398, sessions: 18 },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <section className="relative overflow-hidden mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10" />
        <div className="absolute inset-0 grid-lines opacity-30" />
        
        <div className="relative w-full px-4 sm:px-8 lg:px-14 py-12 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white mb-4">
              Energy
              <span className="text-gradient-green"> Credits</span>
            </h1>
            <p className="text-lg text-white/60 max-w-xl mx-auto">
              Earn credits for sustainable charging practices. ONDC-compatible ledger ready.
            </p>
          </motion.div>

          <div className="flex flex-col items-center gap-6">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl" />
              <div className="relative backdrop-blur-xl bg-white/[0.03] border border-emerald-500/30 rounded-full px-12 py-10">
                <div className="text-6xl md:text-7xl font-black text-emerald-400 tracking-tight text-center">
                  {totalCredits.toLocaleString()}
                </div>
                <div className="text-sm uppercase tracking-[0.2em] text-white/50 text-center mt-2">
                  Total Credits Earned
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-semibold text-emerald-400 uppercase tracking-wide">
                ONDC Compatible
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="w-full px-4 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {Object.entries(creditTypeConfig).map(([type, config]) => {
            const Icon = config.icon;
            const amount = creditsByType[type] || 0;
            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "backdrop-blur-xl border rounded-lg p-6",
                  "shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
                  config.bg,
                  config.border
                )}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", config.bg)}>
                    <Icon className={cn("w-5 h-5", config.color)} />
                  </div>
                  <span className="font-semibold text-white">{config.label}</span>
                </div>
                <div className={cn("text-3xl font-black", config.color)}>
                  {amount.toLocaleString()}
                </div>
                <span className="text-sm text-white/50 uppercase tracking-wide">Credits</span>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ChartContainer title="Weekly Credit Earnings">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="creditsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="week" 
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
                />
                <Tooltip 
                  contentStyle={{
                    background: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="credits" 
                  stroke="#00ff88" 
                  strokeWidth={2}
                  fill="url(#creditsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>

          <ChartContainer title="Sessions to Credits">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyData}>
                <XAxis 
                  dataKey="week" 
                  stroke="#ffffff40" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="#ffffff40" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#ffffff40" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    background: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  yAxisId="left"
                  dataKey="sessions" 
                  fill="#00d4ff" 
                  radius={[4, 4, 0, 0]} 
                  name="Sessions"
                />
                <Bar 
                  yAxisId="right"
                  dataKey="credits" 
                  fill="#00ff88" 
                  radius={[4, 4, 0, 0]} 
                  name="Credits"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Select Fleet</GlassCardTitle>
              </GlassCardHeader>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedFleetId(null)}
                  className={cn(
                    "w-full p-4 rounded-lg text-left transition-all",
                    !selectedFleetId
                      ? "bg-emerald-500/20 border border-emerald-500/50"
                      : "bg-white/5 border border-transparent hover:bg-white/10"
                  )}
                  data-testid="button-fleet-all"
                >
                  <span className="font-semibold text-white">All Fleets</span>
                </button>
                {fleetsLoading ? (
                  <>
                    <div className="h-14 bg-white/5 rounded shimmer" />
                    <div className="h-14 bg-white/5 rounded shimmer" />
                  </>
                ) : (
                  fleets?.map((fleet) => (
                    <button
                      key={fleet.id}
                      onClick={() => setSelectedFleetId(fleet.id)}
                      className={cn(
                        "w-full p-4 rounded-lg text-left transition-all",
                        selectedFleetId === fleet.id
                          ? "bg-emerald-500/20 border border-emerald-500/50"
                          : "bg-white/5 border border-transparent hover:bg-white/10"
                      )}
                      data-testid={`button-fleet-${fleet.id}`}
                    >
                      <div className="font-semibold text-white">{fleet.name}</div>
                      <div className="text-sm text-white/50">{fleet.operator}</div>
                    </button>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          <div className="lg:col-span-2">
            {creditsLoading ? (
              <TableSkeleton rows={5} />
            ) : (
              <GlassCard>
                <GlassCardHeader>
                  <GlassCardTitle>Credit History</GlassCardTitle>
                </GlassCardHeader>
                <div className="overflow-x-auto -mx-6">
                  <GlassTable>
                    <GlassTableHeader>
                      <GlassTableRow isHeader>
                        <GlassTableCell isHeader>Date</GlassTableCell>
                        <GlassTableCell isHeader>Type</GlassTableCell>
                        <GlassTableCell isHeader>Session</GlassTableCell>
                        <GlassTableCell isHeader>Credits</GlassTableCell>
                      </GlassTableRow>
                    </GlassTableHeader>
                    <GlassTableBody>
                      {credits?.slice(0, 10).map((credit) => {
                        const config = creditTypeConfig[credit.creditType];
                        const Icon = config.icon;
                        return (
                          <GlassTableRow key={credit.id}>
                            <GlassTableCell>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-white/40" />
                                <span>{new Date(credit.timestamp).toLocaleDateString()}</span>
                              </div>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-sm font-bold uppercase tracking-wide border",
                                config.bg, config.border, config.color
                              )}>
                                <Icon className="w-3 h-3" />
                                {config.label}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono text-sm text-white/60">
                                {credit.sessionId.slice(0, 8)}...
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className={cn("font-bold flex items-center gap-1", config.color)}>
                                +{credit.creditsEarned}
                                <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </GlassTableCell>
                          </GlassTableRow>
                        );
                      })}
                    </GlassTableBody>
                  </GlassTable>
                </div>
              </GlassCard>
            )}
          </div>
        </div>

        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>How Credits Work</GlassCardTitle>
          </GlassCardHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-cyan-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">Off-Peak Charging</h3>
              <p className="text-sm text-white/50">
                Earn 2x credits when charging during off-peak hours (10 PM - 9 AM)
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">Green Energy Bonus</h3>
              <p className="text-sm text-white/50">
                Extra credits when using stations powered by renewable energy sources
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">Efficiency Rewards</h3>
              <p className="text-sm text-white/50">
                Bonus credits for vehicles with high charging efficiency and optimal battery health
              </p>
            </div>
          </div>
        </GlassCard>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/30 to-emerald-500/30 flex items-center justify-center">
                <Store className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">ONDC Marketplace</h2>
                <p className="text-sm text-white/50">Trade energy credits with other fleets</p>
              </div>
            </div>
            <Button 
              onClick={() => setSellDialogOpen(true)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
              data-testid="button-sell-credits"
            >
              <Plus className="w-4 h-4 mr-2" />
              Sell Credits
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="backdrop-blur-xl bg-white/[0.03] border border-cyan-500/30 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-white/60">Active Listings</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {statsLoading ? "..." : marketStats?.totalListings || 0}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="backdrop-blur-xl bg-white/[0.03] border border-emerald-500/30 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-white/60">24h Volume</span>
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                {statsLoading ? "..." : `₹${(marketStats?.totalVolume24h || 0).toLocaleString()}`}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="backdrop-blur-xl bg-white/[0.03] border border-purple-500/30 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-white/60">Avg Price</span>
              </div>
              <div className="text-2xl font-bold text-purple-400">
                {statsLoading ? "..." : `₹${(marketStats?.avgPricePerCredit || 0).toFixed(2)}`}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="backdrop-blur-xl bg-white/[0.03] border border-orange-500/30 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-white/60">Transactions</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {transactionsLoading ? "..." : transactions?.length || 0}
              </div>
            </motion.div>
          </div>

          <GlassCard>
            <GlassCardHeader>
              <Tabs value={marketplaceTab} onValueChange={setMarketplaceTab} className="w-full">
                <TabsList className="bg-white/5 border border-white/10">
                  <TabsTrigger value="orderbook" className="data-[state=active]:bg-cyan-500/20" data-testid="tab-orderbook">
                    Order Book
                  </TabsTrigger>
                  <TabsTrigger value="transactions" className="data-[state=active]:bg-cyan-500/20" data-testid="tab-transactions">
                    Trade History
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </GlassCardHeader>

            {marketplaceTab === "orderbook" && (
              <div className="overflow-x-auto -mx-6">
                {listingsLoading ? (
                  <TableSkeleton rows={4} />
                ) : (
                  <GlassTable>
                    <GlassTableHeader>
                      <GlassTableRow isHeader>
                        <GlassTableCell isHeader>Type</GlassTableCell>
                        <GlassTableCell isHeader>Fleet</GlassTableCell>
                        <GlassTableCell isHeader>Credit Type</GlassTableCell>
                        <GlassTableCell isHeader>Quantity</GlassTableCell>
                        <GlassTableCell isHeader>Price/Credit</GlassTableCell>
                        <GlassTableCell isHeader>Total</GlassTableCell>
                        <GlassTableCell isHeader>Status</GlassTableCell>
                        <GlassTableCell isHeader>Action</GlassTableCell>
                      </GlassTableRow>
                    </GlassTableHeader>
                    <GlassTableBody>
                      {listings?.map((listing) => {
                        const config = creditTypeConfig[listing.creditType];
                        const Icon = config.icon;
                        const isSell = listing.orderType === "sell";
                        return (
                          <GlassTableRow key={listing.id}>
                            <GlassTableCell>
                              <span className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide",
                                isSell ? "bg-red-500/20 text-red-400 border border-red-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              )}>
                                {isSell ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {listing.orderType}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-medium text-white">{listing.fleetName}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide border",
                                config.bg, config.border, config.color
                              )}>
                                <Icon className="w-3 h-3" />
                                {config.label}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono text-white">{listing.quantity}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono text-cyan-400">₹{listing.pricePerCredit.toFixed(2)}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono font-bold text-white">
                                ₹{(listing.quantity * listing.pricePerCredit).toFixed(2)}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <Badge variant={listing.status === "open" ? "default" : "secondary"} className={cn(
                                listing.status === "open" && "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              )}>
                                {listing.status}
                              </Badge>
                            </GlassTableCell>
                            <GlassTableCell>
                              {listing.orderType === "sell" && listing.status === "open" && (
                                <Button
                                  size="sm"
                                  onClick={() => openBuyDialog(listing)}
                                  className="bg-cyan-500 hover:bg-cyan-600 text-white"
                                  data-testid={`button-buy-${listing.id}`}
                                >
                                  <ShoppingCart className="w-3 h-3 mr-1" />
                                  Buy
                                </Button>
                              )}
                            </GlassTableCell>
                          </GlassTableRow>
                        );
                      })}
                    </GlassTableBody>
                  </GlassTable>
                )}
              </div>
            )}

            {marketplaceTab === "transactions" && (
              <div className="overflow-x-auto -mx-6">
                {transactionsLoading ? (
                  <TableSkeleton rows={4} />
                ) : (
                  <GlassTable>
                    <GlassTableHeader>
                      <GlassTableRow isHeader>
                        <GlassTableCell isHeader>Date</GlassTableCell>
                        <GlassTableCell isHeader>Buyer</GlassTableCell>
                        <GlassTableCell isHeader>Seller</GlassTableCell>
                        <GlassTableCell isHeader>Credit Type</GlassTableCell>
                        <GlassTableCell isHeader>Qty</GlassTableCell>
                        <GlassTableCell isHeader>Total</GlassTableCell>
                        <GlassTableCell isHeader>Status</GlassTableCell>
                      </GlassTableRow>
                    </GlassTableHeader>
                    <GlassTableBody>
                      {transactions?.map((txn) => {
                        const config = creditTypeConfig[txn.creditType];
                        const Icon = config.icon;
                        return (
                          <GlassTableRow key={txn.id}>
                            <GlassTableCell>
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-white/40" />
                                <span>{new Date(txn.createdAt).toLocaleDateString()}</span>
                              </div>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="text-emerald-400">{txn.buyerFleetName}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="text-red-400">{txn.sellerFleetName}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide border",
                                config.bg, config.border, config.color
                              )}>
                                <Icon className="w-3 h-3" />
                                {config.label}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono text-white">{txn.quantity}</span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <span className="font-mono font-bold text-cyan-400">
                                ₹{txn.totalAmount.toFixed(2)}
                              </span>
                            </GlassTableCell>
                            <GlassTableCell>
                              <Badge variant="secondary" className={cn(
                                txn.status === "settled" && "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
                                txn.status === "pending" && "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
                                txn.status === "confirmed" && "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                              )}>
                                {txn.status}
                              </Badge>
                            </GlassTableCell>
                          </GlassTableRow>
                        );
                      })}
                    </GlassTableBody>
                  </GlassTable>
                )}
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>

      <Dialog open={sellDialogOpen} onOpenChange={setSellDialogOpen}>
        <DialogContent className="bg-slate-900 border border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Sell Credits</DialogTitle>
            <DialogDescription className="text-white/60">
              List your energy credits for sale on the ONDC marketplace.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="creditType" className="text-white">Credit Type</Label>
              <Select 
                value={sellForm.creditType} 
                onValueChange={(value: "off-peak-bonus" | "green-energy" | "efficiency-bonus") => 
                  setSellForm(prev => ({ ...prev, creditType: value }))
                }
              >
                <SelectTrigger className="bg-white/5 border-white/20 text-white" data-testid="select-credit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="off-peak-bonus">Off-Peak Bonus</SelectItem>
                  <SelectItem value="green-energy">Green Energy</SelectItem>
                  <SelectItem value="efficiency-bonus">Efficiency Bonus</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity" className="text-white">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="Enter number of credits"
                value={sellForm.quantity}
                onChange={(e) => setSellForm(prev => ({ ...prev, quantity: e.target.value }))}
                className="bg-white/5 border-white/20 text-white"
                data-testid="input-quantity"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price" className="text-white">Price per Credit (₹)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="Enter price per credit"
                value={sellForm.pricePerCredit}
                onChange={(e) => setSellForm(prev => ({ ...prev, pricePerCredit: e.target.value }))}
                className="bg-white/5 border-white/20 text-white"
                data-testid="input-price"
              />
            </div>
            {sellForm.quantity && sellForm.pricePerCredit && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                <div className="text-sm text-white/60">Total Value</div>
                <div className="text-xl font-bold text-emerald-400">
                  ₹{(parseFloat(sellForm.quantity || "0") * parseFloat(sellForm.pricePerCredit || "0")).toFixed(2)}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSellDialogOpen(false)} data-testid="button-cancel-sell">
              Cancel
            </Button>
            <Button 
              onClick={handleSellSubmit} 
              disabled={createListingMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
              data-testid="button-confirm-sell"
            >
              {createListingMutation.isPending ? "Creating..." : "List for Sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={buyDialogOpen} onOpenChange={setBuyDialogOpen}>
        <DialogContent className="bg-slate-900 border border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Confirm Purchase</DialogTitle>
            <DialogDescription className="text-white/60">
              You are about to purchase credits from {selectedListing?.fleetName}.
            </DialogDescription>
          </DialogHeader>
          {selectedListing && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="text-sm text-white/60">Credit Type</div>
                  <div className="font-semibold text-white">
                    {creditTypeConfig[selectedListing.creditType].label}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="text-sm text-white/60">Quantity</div>
                  <div className="font-semibold text-white">{selectedListing.quantity}</div>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="text-sm text-white/60">Price per Credit</div>
                  <div className="font-semibold text-cyan-400">₹{selectedListing.pricePerCredit.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                  <div className="text-sm text-white/60">Total Cost</div>
                  <div className="text-xl font-bold text-cyan-400">
                    ₹{(selectedListing.quantity * selectedListing.pricePerCredit).toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <div className="text-sm text-white/60">Seller</div>
                <div className="font-semibold text-white">{selectedListing.fleetName}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuyDialogOpen(false)} data-testid="button-cancel-buy">
              Cancel
            </Button>
            <Button 
              onClick={handleBuyConfirm} 
              disabled={createTransactionMutation.isPending}
              className="bg-cyan-500 hover:bg-cyan-600"
              data-testid="button-confirm-buy"
            >
              {createTransactionMutation.isPending ? "Processing..." : "Confirm Purchase"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
