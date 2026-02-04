import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertCreditListingSchema, insertCreditTransactionSchema, orderStatusSchema } from "@shared/schema";

const pricingUpdateSchema = z.object({
  peakPrice: z.number().min(0),
  offPeakPrice: z.number().min(0),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Dashboard Stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Stations
  app.get("/api/stations", async (req, res) => {
    try {
      const stations = await storage.getStations();
      res.json(stations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stations" });
    }
  });

  app.get("/api/stations/:id", async (req, res) => {
    try {
      const station = await storage.getStation(req.params.id);
      if (!station) {
        return res.status(404).json({ error: "Station not found" });
      }
      res.json(station);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch station" });
    }
  });

  app.patch("/api/stations/:id/pricing", async (req, res) => {
    try {
      const parseResult = pricingUpdateSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid pricing data", details: parseResult.error.errors });
      }
      const { peakPrice, offPeakPrice } = parseResult.data;
      const station = await storage.getStation(req.params.id);
      if (!station) {
        return res.status(404).json({ error: "Station not found" });
      }
      const newBasePrice = (peakPrice / 1.3 + offPeakPrice / 0.7) / 2;
      const updatedStation = await storage.updateStationPricing(req.params.id, newBasePrice);
      res.json(updatedStation);
    } catch (error) {
      res.status(500).json({ error: "Failed to update station pricing" });
    }
  });

  // Chargers
  app.get("/api/chargers", async (req, res) => {
    try {
      const stationId = req.query.stationId as string | undefined;
      const chargers = await storage.getChargers(stationId);
      res.json(chargers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chargers" });
    }
  });

  // Fleets
  app.get("/api/fleets", async (req, res) => {
    try {
      const fleets = await storage.getFleets();
      res.json(fleets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fleets" });
    }
  });

  app.get("/api/fleets/:id", async (req, res) => {
    try {
      const fleet = await storage.getFleet(req.params.id);
      if (!fleet) {
        return res.status(404).json({ error: "Fleet not found" });
      }
      res.json(fleet);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fleet" });
    }
  });

  app.get("/api/fleets/:id/economics", async (req, res) => {
    try {
      const economics = await storage.getFleetEconomics(req.params.id);
      if (!economics) {
        return res.status(404).json({ error: "Fleet economics not found" });
      }
      res.json(economics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fleet economics" });
    }
  });

  // Vehicles
  app.get("/api/vehicles", async (req, res) => {
    try {
      const fleetId = req.query.fleetId as string | undefined;
      const vehicles = await storage.getVehicles(fleetId);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.get("/api/vehicles/:id", async (req, res) => {
    try {
      const vehicle = await storage.getVehicle(req.params.id);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });

  app.get("/api/vehicles/:id/economics", async (req, res) => {
    try {
      const economics = await storage.getVehicleEconomics(req.params.id);
      if (!economics) {
        return res.status(404).json({ error: "Vehicle economics not found" });
      }
      res.json(economics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle economics" });
    }
  });

  // Sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const filters = {
        vehicleId: req.query.vehicleId as string | undefined,
        stationId: req.query.stationId as string | undefined,
        status: req.query.status as string | undefined,
      };
      const sessions = await storage.getSessions(filters);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  // Grid Pricing
  app.get("/api/grid/pricing-windows", async (req, res) => {
    try {
      const windows = await storage.getGridPricingWindows();
      res.json(windows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pricing windows" });
    }
  });

  app.get("/api/grid/current", async (req, res) => {
    try {
      const currentWindow = await storage.getCurrentGridWindow();
      res.json({ currentWindow });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch current grid window" });
    }
  });

  // Decision Intelligence
  app.get("/api/decisions/recommend", async (req, res) => {
    try {
      const vehicleId = req.query.vehicleId as string | undefined;
      const energyNeeded = req.query.energyNeeded 
        ? parseFloat(req.query.energyNeeded as string) 
        : 25;
      const recommendations = await storage.getRecommendations(vehicleId, energyNeeded);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  app.post("/api/decisions/recommend", async (req, res) => {
    try {
      const { vehicleId, energyNeeded } = req.body;
      const recommendations = await storage.getRecommendations(vehicleId, energyNeeded || 25);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  app.get("/api/decisions/compare", async (req, res) => {
    try {
      const energyNeeded = req.query.energyNeeded 
        ? parseFloat(req.query.energyNeeded as string) 
        : 25;
      
      const currentWindow = await storage.getCurrentGridWindow();
      const peakPrice = 15.6;
      const offPeakPrice = 10.5;
      
      const currentPrice = currentWindow === "peak" ? peakPrice : offPeakPrice;
      const alternatePrice = currentWindow === "peak" ? offPeakPrice : peakPrice;
      
      const comparison = {
        chargeNow: {
          gridWindow: currentWindow,
          pricePerKwh: currentPrice,
          estimatedCost: currentPrice * energyNeeded,
          waitTime: 0,
        },
        chargeWait: {
          gridWindow: currentWindow === "peak" ? "off-peak" : "peak",
          pricePerKwh: alternatePrice,
          estimatedCost: alternatePrice * energyNeeded,
          waitTime: currentWindow === "peak" ? 180 : 60,
        },
        recommendation: currentWindow === "peak" ? "wait" : "now",
        potentialSavings: Math.abs(currentPrice - alternatePrice) * energyNeeded,
      };
      
      res.json(comparison);
    } catch (error) {
      res.status(500).json({ error: "Failed to compare scenarios" });
    }
  });

  // Energy Credits
  app.get("/api/credits", async (req, res) => {
    try {
      const fleetId = req.query.fleetId as string | undefined;
      const credits = await storage.getCredits(fleetId || undefined);
      res.json(credits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch credits" });
    }
  });

  app.get("/api/credits/fleet/:id", async (req, res) => {
    try {
      const credits = await storage.getFleetCredits(req.params.id);
      res.json(credits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fleet credits" });
    }
  });

  // ONDC Marketplace - Credit Listings
  app.get("/api/marketplace/listings", async (req, res) => {
    try {
      const filters = {
        creditType: req.query.creditType as string | undefined,
        orderType: req.query.orderType as string | undefined,
        status: req.query.status as string | undefined,
      };
      const listings = await storage.getCreditListings(filters);
      res.json(listings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch marketplace listings" });
    }
  });

  app.get("/api/marketplace/listings/:id", async (req, res) => {
    try {
      const listing = await storage.getCreditListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listing" });
    }
  });

  app.post("/api/marketplace/listings", async (req, res) => {
    try {
      const parseResult = insertCreditListingSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid listing data", details: parseResult.error.errors });
      }
      const listing = await storage.createCreditListing(parseResult.data);
      res.status(201).json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  app.patch("/api/marketplace/listings/:id/status", async (req, res) => {
    try {
      const statusResult = orderStatusSchema.safeParse(req.body.status);
      if (!statusResult.success) {
        return res.status(400).json({ error: "Invalid status", details: statusResult.error.errors });
      }
      const listing = await storage.updateCreditListingStatus(req.params.id, statusResult.data);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to update listing status" });
    }
  });

  // ONDC Marketplace - Transactions
  app.get("/api/marketplace/transactions", async (req, res) => {
    try {
      const fleetId = req.query.fleetId as string | undefined;
      const transactions = await storage.getCreditTransactions(fleetId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/marketplace/transactions", async (req, res) => {
    try {
      const parseResult = insertCreditTransactionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid transaction data", details: parseResult.error.errors });
      }
      const transaction = await storage.createCreditTransaction(parseResult.data);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  // ONDC Marketplace - Stats
  app.get("/api/marketplace/stats", async (req, res) => {
    try {
      const stats = await storage.getMarketplaceStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch marketplace stats" });
    }
  });

  return httpServer;
}
