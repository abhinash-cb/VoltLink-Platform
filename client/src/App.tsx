import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/navigation";
import { RoleProvider } from "@/contexts/role-context";
// import Dashboard from "@/pages/dashboard";
import ChargingNetwork from "@/pages/charging-network";
import FleetEconomics from "@/pages/fleet-economics";
import DecisionIntelligence from "@/pages/decision-intelligence";
import EnergyCredits from "@/pages/energy-credits";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* <Route path="/" component={Dashboard} /> */}
      <Route path="/" component={ChargingNetwork} />
      <Route path="/network" component={ChargingNetwork} />
      <Route path="/economics" component={FleetEconomics} />
      <Route path="/decisions" component={DecisionIntelligence} />
      <Route path="/credits" component={EnergyCredits} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoleProvider>
          <div className="min-h-screen bg-background grid-lines">
            <Navigation />
            <Router />
          </div>
        </RoleProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
