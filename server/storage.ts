import { randomUUID } from "crypto";
import type {
  Station,
  InsertStation,
  Charger,
  InsertCharger,
  Fleet,
  InsertFleet,
  Vehicle,
  InsertVehicle,
  ChargingSession,
  InsertChargingSession,
  GridPricingWindow,
  InsertGridPricingWindow,
  EnergyCredit,
  InsertEnergyCredit,
  Recommendation,
  FleetEconomics,
  VehicleEconomics,
  DashboardStats,
  CPO,
  GridWindowType,
  VehicleTypeName,
  CreditListing,
  InsertCreditListing,
  CreditTransaction,
  InsertCreditTransaction,
  MarketplaceStats,
} from "@shared/schema";

export interface IStorage {
  // Stations
  getStations(): Promise<Station[]>;
  getStation(id: string): Promise<Station | undefined>;
  updateStationPricing(id: string, basePricePerKwh: number): Promise<Station | undefined>;
  
  // Chargers
  getChargers(stationId?: string): Promise<Charger[]>;
  
  // Fleets
  getFleets(): Promise<Fleet[]>;
  getFleet(id: string): Promise<Fleet | undefined>;
  getFleetEconomics(id: string): Promise<FleetEconomics | undefined>;
  
  // Vehicles
  getVehicles(fleetId?: string): Promise<Vehicle[]>;
  getVehicle(id: string): Promise<Vehicle | undefined>;
  getVehicleEconomics(id: string): Promise<VehicleEconomics | undefined>;
  
  // Sessions
  getSessions(filters?: { vehicleId?: string; stationId?: string; status?: string }): Promise<ChargingSession[]>;
  
  // Grid Pricing
  getGridPricingWindows(): Promise<GridPricingWindow[]>;
  getCurrentGridWindow(): Promise<GridWindowType>;
  
  // Decisions
  getRecommendations(vehicleId?: string, energyNeeded?: number): Promise<Recommendation[]>;
  
  // Credits
  getCredits(fleetId?: string): Promise<EnergyCredit[]>;
  getFleetCredits(fleetId: string): Promise<EnergyCredit[]>;
  
  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;
  
  // ONDC Marketplace
  getCreditListings(filters?: { creditType?: string; orderType?: string; status?: string }): Promise<CreditListing[]>;
  getCreditListing(id: string): Promise<CreditListing | undefined>;
  createCreditListing(listing: InsertCreditListing): Promise<CreditListing>;
  updateCreditListingStatus(id: string, status: string): Promise<CreditListing | undefined>;
  getCreditTransactions(fleetId?: string): Promise<CreditTransaction[]>;
  createCreditTransaction(transaction: InsertCreditTransaction): Promise<CreditTransaction>;
  getMarketplaceStats(): Promise<MarketplaceStats>;
}

// Dummy Data Generator
function generateDummyData() {
  const cpos: CPO[] = ["Tata Power EZ Charge", "Statiq", "ChargeZone"];
  const cities = ["Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad"];
  const vehicleTypes: VehicleTypeName[] = ["Tata Nexon EV", "MG ZS EV", "Hyundai Kona", "Mahindra e-Verito", "BYD Atto 3"];
  const amenities = ["Restroom", "Cafe", "WiFi", "Parking", "24/7 Access", "Security", "Waiting Area"];

  // Generate Stations
  const stations: Station[] = [];
  const stationNames = [
    "Metro Hub Charging Station",
    "Highway Plaza EV Point",
    "City Center Power Hub",
    "Airport Express Charger",
    "Tech Park Station",
    "Mall Road Quick Charge",
    "Industrial Area Depot",
    "University Campus Station",
    "Railway Station Hub",
    "Shopping Complex Charger",
    "Business District Station",
    "Residential Colony Point",
    "Sports Complex Hub",
    "Hospital Zone Charger",
    "IT Park Power Station",
    "Convention Center Hub",
    "Golf Course Station",
    "Film City Charger",
    "Port Area Depot",
    "Heritage Zone Station"
  ];

  for (let i = 0; i < 20; i++) {
    const city = cities[i % cities.length];
    const cpo = cpos[i % cpos.length];
    stations.push({
      id: `station-${i + 1}`,
      name: stationNames[i],
      location: `Sector ${Math.floor(Math.random() * 50) + 1}`,
      city,
      cpo,
      basePricePerKwh: 8 + Math.random() * 10,
      latitude: 18 + Math.random() * 10,
      longitude: 72 + Math.random() * 8,
      availableChargers: Math.floor(Math.random() * 5) + 1,
      totalChargers: Math.floor(Math.random() * 5) + 4,
      rating: 3.5 + Math.random() * 1.5,
      amenities: amenities.slice(0, Math.floor(Math.random() * 4) + 2),
    });
  }

  // Generate Chargers
  const chargers: Charger[] = [];
  const chargerTypes: Array<"AC" | "DC Fast" | "DC Ultra-Fast"> = ["AC", "DC Fast", "DC Ultra-Fast"];
  const connectorTypes = ["Type 2", "CCS2", "CHAdeMO", "GB/T"];
  
  stations.forEach(station => {
    for (let i = 0; i < station.totalChargers; i++) {
      const type = chargerTypes[Math.floor(Math.random() * chargerTypes.length)];
      chargers.push({
        id: `charger-${station.id}-${i + 1}`,
        stationId: station.id,
        type,
        powerKw: type === "AC" ? 7.4 : type === "DC Fast" ? 50 : 150,
        status: i < station.availableChargers ? "available" : Math.random() > 0.3 ? "occupied" : "maintenance",
        connectorType: connectorTypes[Math.floor(Math.random() * connectorTypes.length)],
      });
    }
  });

  // Generate Fleets
  const fleets: Fleet[] = [
    {
      id: "fleet-1",
      name: "Metro Logistics",
      operator: "Metro Transport Pvt Ltd",
      totalVehicles: 15,
      activeVehicles: 12,
      totalSpendThisMonth: 125000,
      avgCostPerKm: 1.85,
      totalKmThisMonth: 67500,
      totalEnergyKwh: 12500,
    },
    {
      id: "fleet-2",
      name: "Green Cabs",
      operator: "Eco Rides India",
      totalVehicles: 25,
      activeVehicles: 22,
      totalSpendThisMonth: 210000,
      avgCostPerKm: 1.72,
      totalKmThisMonth: 122000,
      totalEnergyKwh: 21000,
    },
    {
      id: "fleet-3",
      name: "Corporate Fleet A",
      operator: "TechCorp Solutions",
      totalVehicles: 8,
      activeVehicles: 7,
      totalSpendThisMonth: 52000,
      avgCostPerKm: 1.95,
      totalKmThisMonth: 26600,
      totalEnergyKwh: 5200,
    },
    {
      id: "fleet-4",
      name: "Delivery Express",
      operator: "FastShip Logistics",
      totalVehicles: 12,
      activeVehicles: 10,
      totalSpendThisMonth: 89000,
      avgCostPerKm: 1.68,
      totalKmThisMonth: 53000,
      totalEnergyKwh: 9800,
    },
    {
      id: "fleet-5",
      name: "Airport Shuttles",
      operator: "SkyConnect Services",
      totalVehicles: 6,
      activeVehicles: 5,
      totalSpendThisMonth: 38000,
      avgCostPerKm: 1.78,
      totalKmThisMonth: 21300,
      totalEnergyKwh: 4100,
    },
  ];

  // Generate Vehicles
  const vehicles: Vehicle[] = [];
  const efficiencies: Record<VehicleTypeName, number> = {
    "Tata Nexon EV": 5.8,
    "MG ZS EV": 5.2,
    "Hyundai Kona": 6.1,
    "Mahindra e-Verito": 4.8,
    "BYD Atto 3": 5.5,
  };
  const batteries: Record<VehicleTypeName, number> = {
    "Tata Nexon EV": 40.5,
    "MG ZS EV": 50.3,
    "Hyundai Kona": 64,
    "Mahindra e-Verito": 21.5,
    "BYD Atto 3": 60.5,
  };

  let vehicleCounter = 1;
  fleets.forEach(fleet => {
    for (let i = 0; i < fleet.totalVehicles; i++) {
      const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const stateCode = ["MH", "DL", "KA", "GJ", "TN"][Math.floor(Math.random() * 5)];
      vehicles.push({
        id: `vehicle-${vehicleCounter}`,
        fleetId: fleet.id,
        registrationNumber: `${stateCode}${Math.floor(Math.random() * 99).toString().padStart(2, '0')}EV${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`,
        type,
        efficiencyKmPerKwh: efficiencies[type] + (Math.random() - 0.5),
        batteryCapacityKwh: batteries[type],
        currentSoc: i % 5 === 0 ? 5 + Math.random() * 15 : (i % 3 === 0 ? 20 + Math.random() * 30 : 50 + Math.random() * 40),
        totalKmDriven: 5000 + Math.random() * 25000,
        totalChargingSessions: 20 + Math.floor(Math.random() * 80),
        avgCostPerKm: 1.5 + Math.random() * 0.8,
      });
      vehicleCounter++;
    }
  });

  // Generate Charging Sessions
  const sessions: ChargingSession[] = [];
  const gridWindows: GridWindowType[] = ["peak", "off-peak", "super-off-peak"];
  
  for (let i = 0; i < 100; i++) {
    const vehicle = vehicles[Math.floor(Math.random() * vehicles.length)];
    const station = stations[Math.floor(Math.random() * stations.length)];
    const charger = chargers.find(c => c.stationId === station.id) || chargers[0];
    const gridWindow = gridWindows[Math.floor(Math.random() * gridWindows.length)];
    const multiplier = gridWindow === "peak" ? 1.3 : gridWindow === "super-off-peak" ? 0.7 : 1;
    const pricePerKwh = station.basePricePerKwh * multiplier;
    const energyKwh = 10 + Math.random() * 40;
    
    const daysAgo = Math.floor(Math.random() * 30);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);
    startDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
    
    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + 30 + Math.floor(Math.random() * 90));

    sessions.push({
      id: `session-${i + 1}`,
      vehicleId: vehicle.id,
      stationId: station.id,
      chargerId: charger.id,
      startTime: startDate.toISOString(),
      endTime: i < 5 ? null : endDate.toISOString(),
      energyKwh,
      gridWindow,
      pricePerKwh,
      totalCost: energyKwh * pricePerKwh,
      status: i < 5 ? "active" : "completed",
    });
  }

  // Sort sessions by date (most recent first)
  sessions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  // Grid Pricing Windows
  const gridPricingWindows: GridPricingWindow[] = [
    {
      id: "window-1",
      windowType: "peak",
      startHour: 9,
      endHour: 18,
      priceMultiplier: 1.3,
      description: "Daytime peak hours - highest demand period",
    },
    {
      id: "window-2",
      windowType: "peak",
      startHour: 18,
      endHour: 22,
      priceMultiplier: 1.3,
      description: "Evening peak hours - high residential demand",
    },
    {
      id: "window-3",
      windowType: "off-peak",
      startHour: 22,
      endHour: 6,
      priceMultiplier: 0.7,
      description: "Night off-peak - lowest demand period",
    },
    {
      id: "window-4",
      windowType: "super-off-peak",
      startHour: 2,
      endHour: 5,
      priceMultiplier: 0.5,
      description: "Super off-peak - minimal grid load",
    },
  ];

  // Energy Credits
  const credits: EnergyCredit[] = [];
  const creditTypes: Array<"off-peak-bonus" | "green-energy" | "efficiency-bonus"> = ["off-peak-bonus", "green-energy", "efficiency-bonus"];
  
  sessions.filter(s => s.status === "completed").forEach((session, idx) => {
    if (Math.random() > 0.3) {
      const vehicle = vehicles.find(v => v.id === session.vehicleId);
      credits.push({
        id: `credit-${idx + 1}`,
        sessionId: session.id,
        fleetId: vehicle?.fleetId || "fleet-1",
        creditsEarned: Math.floor(session.energyKwh * (session.gridWindow === "off-peak" ? 2 : 1) + Math.random() * 10),
        timestamp: session.endTime || session.startTime,
        creditType: creditTypes[Math.floor(Math.random() * creditTypes.length)],
      });
    }
  });

  return { stations, chargers, fleets, vehicles, sessions, gridPricingWindows, credits };
}

export class MemStorage implements IStorage {
  private stations: Map<string, Station>;
  private chargers: Map<string, Charger>;
  private fleets: Map<string, Fleet>;
  private vehicles: Map<string, Vehicle>;
  private sessions: Map<string, ChargingSession>;
  private gridPricingWindows: Map<string, GridPricingWindow>;
  private credits: Map<string, EnergyCredit>;
  private creditListings: Map<string, CreditListing>;
  private creditTransactions: Map<string, CreditTransaction>;

  constructor() {
    const data = generateDummyData();
    
    this.stations = new Map(data.stations.map(s => [s.id, s]));
    this.chargers = new Map(data.chargers.map(c => [c.id, c]));
    this.fleets = new Map(data.fleets.map(f => [f.id, f]));
    this.vehicles = new Map(data.vehicles.map(v => [v.id, v]));
    this.sessions = new Map(data.sessions.map(s => [s.id, s]));
    this.gridPricingWindows = new Map(data.gridPricingWindows.map(g => [g.id, g]));
    this.credits = new Map(data.credits.map(c => [c.id, c]));
    
    // Initialize ONDC marketplace with seed data
    this.creditListings = new Map();
    this.creditTransactions = new Map();
    this.seedMarketplaceData(data.fleets);
  }
  
  private seedMarketplaceData(fleets: Fleet[]) {
    const creditTypes: Array<"off-peak-bonus" | "green-energy" | "efficiency-bonus"> = ["off-peak-bonus", "green-energy", "efficiency-bonus"];
    const now = new Date();
    
    // Seed sell listings
    const listings: CreditListing[] = [
      {
        id: randomUUID(),
        fleetId: fleets[0]?.id || "fleet-1",
        fleetName: fleets[0]?.name || "Metro City Logistics",
        orderType: "sell",
        creditType: "off-peak-bonus",
        quantity: 150,
        pricePerCredit: 2.5,
        status: "open",
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        ondcRefId: `ONDC-${Date.now().toString(36).toUpperCase()}-001`,
      },
      {
        id: randomUUID(),
        fleetId: fleets[1]?.id || "fleet-2",
        fleetName: fleets[1]?.name || "Green Wheels Transport",
        orderType: "sell",
        creditType: "green-energy",
        quantity: 200,
        pricePerCredit: 3.0,
        status: "open",
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
        ondcRefId: `ONDC-${Date.now().toString(36).toUpperCase()}-002`,
      },
      {
        id: randomUUID(),
        fleetId: fleets[2]?.id || "fleet-3",
        fleetName: fleets[2]?.name || "Swift EV Fleet",
        orderType: "sell",
        creditType: "efficiency-bonus",
        quantity: 75,
        pricePerCredit: 2.8,
        status: "open",
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString(),
        ondcRefId: `ONDC-${Date.now().toString(36).toUpperCase()}-003`,
      },
      {
        id: randomUUID(),
        fleetId: fleets[0]?.id || "fleet-1",
        fleetName: fleets[0]?.name || "Metro City Logistics",
        orderType: "buy",
        creditType: "green-energy",
        quantity: 100,
        pricePerCredit: 2.7,
        status: "open",
        createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        ondcRefId: `ONDC-${Date.now().toString(36).toUpperCase()}-004`,
      },
    ];
    
    listings.forEach(l => this.creditListings.set(l.id, l));
    
    // Seed completed transactions
    const transactions: CreditTransaction[] = [
      {
        id: randomUUID(),
        buyerFleetId: fleets[1]?.id || "fleet-2",
        buyerFleetName: fleets[1]?.name || "Green Wheels Transport",
        sellerFleetId: fleets[0]?.id || "fleet-1",
        sellerFleetName: fleets[0]?.name || "Metro City Logistics",
        creditType: "off-peak-bonus",
        quantity: 50,
        pricePerCredit: 2.4,
        totalAmount: 120,
        status: "settled",
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        settledAt: new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString(),
        ondcTxnId: `TXN-${Date.now().toString(36).toUpperCase()}-001`,
        buyerListingId: null,
        sellerListingId: listings[0].id,
      },
      {
        id: randomUUID(),
        buyerFleetId: fleets[2]?.id || "fleet-3",
        buyerFleetName: fleets[2]?.name || "Swift EV Fleet",
        sellerFleetId: fleets[1]?.id || "fleet-2",
        sellerFleetName: fleets[1]?.name || "Green Wheels Transport",
        creditType: "green-energy",
        quantity: 30,
        pricePerCredit: 2.9,
        totalAmount: 87,
        status: "settled",
        createdAt: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
        settledAt: new Date(now.getTime() - 47 * 60 * 60 * 1000).toISOString(),
        ondcTxnId: `TXN-${Date.now().toString(36).toUpperCase()}-002`,
        buyerListingId: null,
        sellerListingId: listings[1].id,
      },
    ];
    
    transactions.forEach(t => this.creditTransactions.set(t.id, t));
  }

  // Stations
  async getStations(): Promise<Station[]> {
    return Array.from(this.stations.values());
  }

  async getStation(id: string): Promise<Station | undefined> {
    return this.stations.get(id);
  }

  async updateStationPricing(id: string, basePricePerKwh: number): Promise<Station | undefined> {
    const station = this.stations.get(id);
    if (!station) return undefined;
    const updatedStation = { ...station, basePricePerKwh };
    this.stations.set(id, updatedStation);
    return updatedStation;
  }

  // Chargers
  async getChargers(stationId?: string): Promise<Charger[]> {
    const chargers = Array.from(this.chargers.values());
    if (stationId) {
      return chargers.filter(c => c.stationId === stationId);
    }
    return chargers;
  }

  // Fleets
  async getFleets(): Promise<Fleet[]> {
    return Array.from(this.fleets.values());
  }

  async getFleet(id: string): Promise<Fleet | undefined> {
    return this.fleets.get(id);
  }

  async getFleetEconomics(id: string): Promise<FleetEconomics | undefined> {
    const fleet = this.fleets.get(id);
    if (!fleet) return undefined;

    const fleetVehicles = Array.from(this.vehicles.values()).filter(v => v.fleetId === id);
    const vehicleIds = fleetVehicles.map(v => v.id);
    const fleetSessions = Array.from(this.sessions.values()).filter(s => vehicleIds.includes(s.vehicleId));
    
    const peakSpend = fleetSessions
      .filter(s => s.gridWindow === "peak")
      .reduce((sum, s) => sum + s.totalCost, 0);
    
    const offPeakSpend = fleetSessions
      .filter(s => s.gridWindow !== "peak")
      .reduce((sum, s) => sum + s.totalCost, 0);

    const totalSpend = peakSpend + offPeakSpend;
    const totalEnergy = fleetSessions.reduce((sum, s) => sum + s.energyKwh, 0);

    // Generate daily spend data for last 7 days
    const dailySpend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      const daySessions = fleetSessions.filter(s => {
        const sessionDate = new Date(s.startTime);
        return sessionDate.toDateString() === date.toDateString();
      });

      const dayPeak = daySessions.filter(s => s.gridWindow === "peak").reduce((sum, s) => sum + s.totalCost, 0);
      const dayOffPeak = daySessions.filter(s => s.gridWindow !== "peak").reduce((sum, s) => sum + s.totalCost, 0);

      dailySpend.push({
        date: dateStr,
        amount: dayPeak + dayOffPeak || Math.floor(Math.random() * 3000) + 1000,
        peakAmount: dayPeak || Math.floor(Math.random() * 2000) + 500,
        offPeakAmount: dayOffPeak || Math.floor(Math.random() * 1500) + 300,
      });
    }

    return {
      fleetId: id,
      totalSpend: totalSpend || fleet.totalSpendThisMonth,
      avgCostPerKm: fleet.avgCostPerKm,
      peakSpend: peakSpend || fleet.totalSpendThisMonth * 0.6,
      offPeakSpend: offPeakSpend || fleet.totalSpendThisMonth * 0.4,
      potentialSavings: Math.floor((peakSpend || fleet.totalSpendThisMonth * 0.6) * 0.25),
      sessionsCount: fleetSessions.length || 25,
      totalEnergyKwh: totalEnergy || fleet.totalEnergyKwh,
      dailySpend,
    };
  }

  // Vehicles
  async getVehicles(fleetId?: string): Promise<Vehicle[]> {
    const vehicles = Array.from(this.vehicles.values());
    if (fleetId) {
      return vehicles.filter(v => v.fleetId === fleetId);
    }
    return vehicles;
  }

  async getVehicle(id: string): Promise<Vehicle | undefined> {
    return this.vehicles.get(id);
  }

  async getVehicleEconomics(id: string): Promise<VehicleEconomics | undefined> {
    const vehicle = this.vehicles.get(id);
    if (!vehicle) return undefined;

    const vehicleSessions = Array.from(this.sessions.values()).filter(s => s.vehicleId === id);
    const totalSpend = vehicleSessions.reduce((sum, s) => sum + s.totalCost, 0);

    // Generate efficiency trend
    const efficiencyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      efficiencyTrend.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        costPerKm: vehicle.avgCostPerKm + (Math.random() - 0.5) * 0.3,
      });
    }

    return {
      vehicleId: id,
      totalSpend: totalSpend || vehicle.avgCostPerKm * vehicle.totalKmDriven * 0.1,
      avgCostPerKm: vehicle.avgCostPerKm,
      totalKmDriven: vehicle.totalKmDriven,
      sessionsCount: vehicle.totalChargingSessions,
      avgSessionCost: totalSpend / (vehicleSessions.length || 1),
      efficiencyTrend,
    };
  }

  // Sessions
  async getSessions(filters?: { vehicleId?: string; stationId?: string; status?: string }): Promise<ChargingSession[]> {
    let sessions = Array.from(this.sessions.values());
    
    if (filters?.vehicleId) {
      sessions = sessions.filter(s => s.vehicleId === filters.vehicleId);
    }
    if (filters?.stationId) {
      sessions = sessions.filter(s => s.stationId === filters.stationId);
    }
    if (filters?.status) {
      sessions = sessions.filter(s => s.status === filters.status);
    }
    
    return sessions;
  }

  // Grid Pricing
  async getGridPricingWindows(): Promise<GridPricingWindow[]> {
    return Array.from(this.gridPricingWindows.values());
  }

  async getCurrentGridWindow(): Promise<GridWindowType> {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 22) {
      return "peak";
    } else if (hour >= 2 && hour < 5) {
      return "super-off-peak";
    }
    return "off-peak";
  }

  // Decisions
  async getRecommendations(vehicleId?: string, energyNeeded: number = 25): Promise<Recommendation[]> {
    const stations = Array.from(this.stations.values());
    const currentWindow = await this.getCurrentGridWindow();
    const multiplier = currentWindow === "peak" ? 1.3 : currentWindow === "super-off-peak" ? 0.5 : 1;

    const recommendations: Recommendation[] = stations.slice(0, 5).map((station, idx) => {
      const currentPrice = station.basePricePerKwh * multiplier;
      const distance = Math.random() * 10 + 0.5;
      const estimatedCost = currentPrice * energyNeeded;
      const savings = currentWindow === "off-peak" ? 0 : estimatedCost * 0.25;
      
      const rationales = [
        `Optimal choice with ${station.availableChargers} available chargers and competitive pricing.`,
        `Off-peak pricing available with minimal wait time. High-speed DC charging supported.`,
        `Best value considering distance and current grid pricing. Amenities available on-site.`,
        `Recommended for efficiency - excellent ratings and consistent availability.`,
        `Strategic location with backup chargers. Green energy certified station.`,
      ];

      return {
        id: `rec-${idx + 1}`,
        stationId: station.id,
        stationName: station.name,
        distance,
        currentPrice,
        gridWindow: currentWindow,
        estimatedCost,
        estimatedSavings: savings,
        waitTime: Math.floor(Math.random() * 15),
        rationale: rationales[idx],
        score: 90 - idx * 8 + Math.random() * 5,
        cpo: station.cpo,
      };
    });

    return recommendations.sort((a, b) => b.score - a.score);
  }

  // Credits
  async getCredits(fleetId?: string): Promise<EnergyCredit[]> {
    let credits = Array.from(this.credits.values());
    if (fleetId) {
      credits = credits.filter(c => c.fleetId === fleetId);
    }
    return credits.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async getFleetCredits(fleetId: string): Promise<EnergyCredit[]> {
    return this.getCredits(fleetId);
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const fleets = Array.from(this.fleets.values());
    const sessions = Array.from(this.sessions.values());
    const credits = Array.from(this.credits.values());
    const stations = Array.from(this.stations.values());
    
    const totalVehicles = fleets.reduce((sum, f) => sum + f.totalVehicles, 0);
    const activeSessions = sessions.filter(s => s.status === "active").length;
    
    const today = new Date().toDateString();
    const todaySessions = sessions.filter(s => new Date(s.startTime).toDateString() === today);
    const todayCost = todaySessions.reduce((sum, s) => sum + s.totalCost, 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklySessions = sessions.filter(s => new Date(s.startTime) >= weekAgo);
    const weeklySpend = weeklySessions.reduce((sum, s) => sum + s.totalCost, 0);
    
    const totalCredits = credits.reduce((sum, c) => sum + c.creditsEarned, 0);
    const avgCostPerKm = fleets.reduce((sum, f) => sum + f.avgCostPerKm, 0) / fleets.length;

    return {
      totalFleetVehicles: totalVehicles,
      activeSessions,
      todayCost: todayCost || 4850,
      weeklySpend: weeklySpend || 32500,
      currentGridWindow: await this.getCurrentGridWindow(),
      totalCreditsEarned: totalCredits,
      avgCostPerKm,
      totalStations: stations.length,
    };
  }

  // ONDC Marketplace Methods
  async getCreditListings(filters?: { creditType?: string; orderType?: string; status?: string }): Promise<CreditListing[]> {
    let listings = Array.from(this.creditListings.values());
    
    if (filters?.creditType) {
      listings = listings.filter(l => l.creditType === filters.creditType);
    }
    if (filters?.orderType) {
      listings = listings.filter(l => l.orderType === filters.orderType);
    }
    if (filters?.status) {
      listings = listings.filter(l => l.status === filters.status);
    }
    
    return listings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getCreditListing(id: string): Promise<CreditListing | undefined> {
    return this.creditListings.get(id);
  }

  async createCreditListing(listing: InsertCreditListing): Promise<CreditListing> {
    const id = randomUUID();
    const now = new Date();
    const newListing: CreditListing = {
      ...listing,
      id,
      createdAt: now.toISOString(),
      ondcRefId: `ONDC-${Date.now().toString(36).toUpperCase()}-${id.slice(0, 4).toUpperCase()}`,
    };
    this.creditListings.set(id, newListing);
    return newListing;
  }

  async updateCreditListingStatus(id: string, status: string): Promise<CreditListing | undefined> {
    const listing = this.creditListings.get(id);
    if (!listing) return undefined;
    
    const updatedListing = { ...listing, status: status as CreditListing["status"] };
    this.creditListings.set(id, updatedListing);
    return updatedListing;
  }

  async getCreditTransactions(fleetId?: string): Promise<CreditTransaction[]> {
    let transactions = Array.from(this.creditTransactions.values());
    
    if (fleetId) {
      transactions = transactions.filter(t => t.buyerFleetId === fleetId || t.sellerFleetId === fleetId);
    }
    
    return transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createCreditTransaction(transaction: InsertCreditTransaction): Promise<CreditTransaction> {
    const id = randomUUID();
    const now = new Date();
    const newTransaction: CreditTransaction = {
      ...transaction,
      id,
      createdAt: now.toISOString(),
      settledAt: null,
      ondcTxnId: `TXN-${Date.now().toString(36).toUpperCase()}-${id.slice(0, 4).toUpperCase()}`,
    };
    this.creditTransactions.set(id, newTransaction);
    return newTransaction;
  }

  async getMarketplaceStats(): Promise<MarketplaceStats> {
    const listings = Array.from(this.creditListings.values()).filter(l => l.status === "open");
    const transactions = Array.from(this.creditTransactions.values());
    
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const recentTransactions = transactions.filter(t => new Date(t.createdAt) >= dayAgo);
    
    const volume24h = recentTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const allPrices = listings.map(l => l.pricePerCredit);
    const avgPrice = allPrices.length > 0 ? allPrices.reduce((a, b) => a + b, 0) / allPrices.length : 0;
    
    const priceByType: Record<string, number> = {};
    ["off-peak-bonus", "green-energy", "efficiency-bonus"].forEach(type => {
      const typeListings = listings.filter(l => l.creditType === type);
      if (typeListings.length > 0) {
        priceByType[type] = typeListings.reduce((sum, l) => sum + l.pricePerCredit, 0) / typeListings.length;
      }
    });
    
    return {
      totalListings: listings.length,
      totalVolume24h: volume24h,
      avgPricePerCredit: avgPrice,
      priceByType,
    };
  }
}

export const storage = new MemStorage();
