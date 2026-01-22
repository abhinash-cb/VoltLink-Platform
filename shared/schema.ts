import { z } from "zod";

// CPO (Charge Point Operator) type
export type CPO = "Tata Power EZ Charge" | "Statiq" | "ChargeZone";

// Grid Window type
export type GridWindowType = "peak" | "off-peak" | "super-off-peak";

// Charger type
export type ChargerType = "AC" | "DC Fast" | "DC Ultra-Fast";

// Vehicle type names
export type VehicleTypeName = "Tata Nexon EV" | "MG ZS EV" | "Hyundai Kona" | "Mahindra e-Verito" | "BYD Atto 3";

// Status types
export type ChargerStatus = "available" | "occupied" | "maintenance";
export type SessionStatus = "active" | "completed" | "cancelled";

// Station Schema
export const stationSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string(),
  city: z.string(),
  cpo: z.enum(["Tata Power EZ Charge", "Statiq", "ChargeZone"]),
  basePricePerKwh: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  availableChargers: z.number(),
  totalChargers: z.number(),
  rating: z.number().min(0).max(5),
  amenities: z.array(z.string()),
});

export type Station = z.infer<typeof stationSchema>;
export type InsertStation = Omit<Station, "id">;

// Charger Schema
export const chargerSchema = z.object({
  id: z.string(),
  stationId: z.string(),
  type: z.enum(["AC", "DC Fast", "DC Ultra-Fast"]),
  powerKw: z.number(),
  status: z.enum(["available", "occupied", "maintenance"]),
  connectorType: z.string(),
});

export type Charger = z.infer<typeof chargerSchema>;
export type InsertCharger = Omit<Charger, "id">;

// Fleet Schema
export const fleetSchema = z.object({
  id: z.string(),
  name: z.string(),
  operator: z.string(),
  totalVehicles: z.number(),
  activeVehicles: z.number(),
  totalSpendThisMonth: z.number(),
  avgCostPerKm: z.number(),
  totalKmThisMonth: z.number(),
  totalEnergyKwh: z.number(),
});

export type Fleet = z.infer<typeof fleetSchema>;
export type InsertFleet = Omit<Fleet, "id">;

// Vehicle Schema
export const vehicleSchema = z.object({
  id: z.string(),
  fleetId: z.string(),
  registrationNumber: z.string(),
  type: z.enum(["Tata Nexon EV", "MG ZS EV", "Hyundai Kona", "Mahindra e-Verito", "BYD Atto 3"]),
  efficiencyKmPerKwh: z.number(),
  batteryCapacityKwh: z.number(),
  currentSoc: z.number().min(0).max(100),
  totalKmDriven: z.number(),
  totalChargingSessions: z.number(),
  avgCostPerKm: z.number(),
});

export type Vehicle = z.infer<typeof vehicleSchema>;
export type InsertVehicle = Omit<Vehicle, "id">;

// Charging Session Schema
export const chargingSessionSchema = z.object({
  id: z.string(),
  vehicleId: z.string(),
  stationId: z.string(),
  chargerId: z.string(),
  startTime: z.string(),
  endTime: z.string().nullable(),
  energyKwh: z.number(),
  gridWindow: z.enum(["peak", "off-peak", "super-off-peak"]),
  pricePerKwh: z.number(),
  totalCost: z.number(),
  status: z.enum(["active", "completed", "cancelled"]),
});

export type ChargingSession = z.infer<typeof chargingSessionSchema>;
export type InsertChargingSession = Omit<ChargingSession, "id">;

// Grid Pricing Window Schema
export const gridPricingWindowSchema = z.object({
  id: z.string(),
  windowType: z.enum(["peak", "off-peak", "super-off-peak"]),
  startHour: z.number().min(0).max(23),
  endHour: z.number().min(0).max(23),
  priceMultiplier: z.number(),
  description: z.string(),
});

export type GridPricingWindow = z.infer<typeof gridPricingWindowSchema>;
export type InsertGridPricingWindow = Omit<GridPricingWindow, "id">;

// Energy Credit Schema
export const energyCreditSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  fleetId: z.string(),
  creditsEarned: z.number(),
  timestamp: z.string(),
  creditType: z.enum(["off-peak-bonus", "green-energy", "efficiency-bonus"]),
});

export type EnergyCredit = z.infer<typeof energyCreditSchema>;
export type InsertEnergyCredit = Omit<EnergyCredit, "id">;

// Decision Recommendation Schema
export const recommendationSchema = z.object({
  id: z.string(),
  stationId: z.string(),
  stationName: z.string(),
  distance: z.number(),
  currentPrice: z.number(),
  gridWindow: z.enum(["peak", "off-peak", "super-off-peak"]),
  estimatedCost: z.number(),
  estimatedSavings: z.number(),
  waitTime: z.number(),
  rationale: z.string(),
  score: z.number(),
  cpo: z.enum(["Tata Power EZ Charge", "Statiq", "ChargeZone"]),
});

export type Recommendation = z.infer<typeof recommendationSchema>;

// Fleet Economics Schema
export const fleetEconomicsSchema = z.object({
  fleetId: z.string(),
  totalSpend: z.number(),
  avgCostPerKm: z.number(),
  peakSpend: z.number(),
  offPeakSpend: z.number(),
  potentialSavings: z.number(),
  sessionsCount: z.number(),
  totalEnergyKwh: z.number(),
  dailySpend: z.array(z.object({
    date: z.string(),
    amount: z.number(),
    peakAmount: z.number(),
    offPeakAmount: z.number(),
  })),
});

export type FleetEconomics = z.infer<typeof fleetEconomicsSchema>;

// Vehicle Economics Schema
export const vehicleEconomicsSchema = z.object({
  vehicleId: z.string(),
  totalSpend: z.number(),
  avgCostPerKm: z.number(),
  totalKmDriven: z.number(),
  sessionsCount: z.number(),
  avgSessionCost: z.number(),
  efficiencyTrend: z.array(z.object({
    date: z.string(),
    costPerKm: z.number(),
  })),
});

export type VehicleEconomics = z.infer<typeof vehicleEconomicsSchema>;

// Dashboard Stats Schema
export const dashboardStatsSchema = z.object({
  totalFleetVehicles: z.number(),
  activeSessions: z.number(),
  todayCost: z.number(),
  weeklySpend: z.number(),
  currentGridWindow: z.enum(["peak", "off-peak", "super-off-peak"]),
  totalCreditsEarned: z.number(),
  avgCostPerKm: z.number(),
  totalStations: z.number(),
});

export type DashboardStats = z.infer<typeof dashboardStatsSchema>;
