import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/navigation";
import { RoleProvider, useRole, type UserRole } from "@/contexts/role-context";
// import Dashboard from "@/pages/dashboard";
import ChargingNetwork from "@/pages/charging-network";
import FleetEconomics from "@/pages/fleet-economics";
import DecisionIntelligence from "@/pages/decision-intelligence";
import EnergyCredits from "@/pages/energy-credits";
import NotFound from "@/pages/not-found";

function RoleBasedHome() {
  const { role } = useRole();
  if (role === "cpo") {
    return <Redirect to="/network" />;
  }
  return <Redirect to="/economics" />;
}

function ProtectedRoute({ 
  component: Component, 
  allowedRoles 
}: { 
  component: React.ComponentType; 
  allowedRoles: UserRole[] 
}) {
  const { role } = useRole();
  if (!allowedRoles.includes(role)) {
    return <RoleBasedHome />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* <Route path="/" component={Dashboard} /> */}
      <Route path="/" component={RoleBasedHome} />
      <Route path="/network">
        {() => <ProtectedRoute component={ChargingNetwork} allowedRoles={["cpo"]} />}
      </Route>
      <Route path="/economics">
        {() => <ProtectedRoute component={FleetEconomics} allowedRoles={["fleet_owner"]} />}
      </Route>
      <Route path="/decisions">
        {() => <ProtectedRoute component={DecisionIntelligence} allowedRoles={["fleet_owner"]} />}
      </Route>
      <Route path="/credits">
        {() => <ProtectedRoute component={EnergyCredits} allowedRoles={["fleet_owner"]} />}
      </Route>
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
