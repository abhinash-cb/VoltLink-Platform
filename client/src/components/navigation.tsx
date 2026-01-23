import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Network, 
  Coins,
  Zap,
  Menu,
  X,
  User,
  ChevronDown,
  Building2,
  Truck,
  LogOut,
  Settings,
  Car,
  Activity
} from "lucide-react";
import { useState } from "react";
import { useRole, type UserRole } from "@/contexts/role-context";

const allNavItems = [
  // { path: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["cpo"] as UserRole[] },
  { path: "/network", label: "My Network", icon: Network, roles: ["cpo"] as UserRole[] },
  { path: "/decisions", label: "Fleet Status", icon: Activity, roles: ["fleet_owner"] as UserRole[] },
  { path: "/economics", label: "My Fleets", icon: Car, roles: ["fleet_owner"] as UserRole[] },
  { path: "/credits", label: "Energy Credits", icon: Coins, roles: ["fleet_owner"] as UserRole[] },
];

export function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { role, setRole, userName, userEmail } = useRole();

  const navItems = allNavItems.filter(item => item.roles.includes(role));

  const roleInfo = {
    cpo: { label: "CPO", icon: Building2, color: "text-cyan-400" },
    fleet_owner: { label: "Fleet Owner", icon: Truck, color: "text-emerald-400" }
  };

  return (
    <>
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/50 border-b border-white/10"
      >
        <div className="w-full px-4 sm:px-8 lg:px-14">
          <div className="flex items-center justify-between h-16">
            <Link href={role === "cpo" ? "/network" : "/decisions"}>
              <div className="flex items-center gap-3 cursor-pointer" data-testid="link-logo">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 opacity-80 blur-sm" />
                  <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center border border-cyan-400/30">
                    <Zap className="w-5 h-5 text-white drop-shadow-lg" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-black tracking-tight text-white leading-none">VOLTLINK</span>
                  <span className="hidden sm:block text-[10px] font-medium tracking-[0.2em] text-cyan-400/70 mt-0.5">
                    GRID-AWARE INTELLIGENCE
                  </span>
                </div>
              </div>
            </Link>

            <div className="hidden lg:flex items-center">
              <div className="flex items-center border border-white/10 rounded-lg overflow-hidden">
                {navItems.map((item) => {
                  const isActive = location === item.path;
                  return (
                    <Link key={item.path} href={item.path}>
                      <div
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all cursor-pointer",
                          "border-r border-white/10 last:border-r-0",
                          isActive 
                            ? "bg-white/10 text-white" 
                            : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                        data-testid={`link-nav-${item.path.replace('/', '') || 'home'}`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="hidden xl:inline uppercase text-sm tracking-[0.15em]">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                  data-testid="button-profile-menu"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-sm font-medium">{userName}</div>
                    <div className={cn("text-sm uppercase tracking-wider", roleInfo[role].color)}>
                      {roleInfo[role].label}
                    </div>
                  </div>
                  <ChevronDown className={cn(
                    "w-4 h-4 text-white/60 transition-transform",
                    profileMenuOpen && "rotate-180"
                  )} />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-64 rounded-lg bg-black/90 backdrop-blur-xl border border-white/10 shadow-xl overflow-hidden"
                      data-testid="dropdown-profile"
                    >
                      <div className="p-4 border-b border-white/10">
                        <div className="text-sm font-medium text-white">{userName}</div>
                        <div className="text-sm text-white/50">{userEmail}</div>
                      </div>

                      <div className="p-2">
                        <div className="px-2 py-1.5 text-sm uppercase tracking-widest text-white/40">
                          Switch Role
                        </div>
                        <button
                          onClick={() => { setRole("cpo"); setProfileMenuOpen(false); }}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all",
                            role === "cpo" 
                              ? "bg-cyan-500/20 text-cyan-400" 
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                          )}
                          data-testid="button-switch-cpo"
                        >
                          <Building2 className="w-4 h-4" />
                          <span>CPO</span>
                          {role === "cpo" && (
                            <span className="ml-auto text-sm bg-cyan-500/30 px-2 py-0.5 rounded-full">Active</span>
                          )}
                        </button>
                        <button
                          onClick={() => { setRole("fleet_owner"); setProfileMenuOpen(false); }}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all",
                            role === "fleet_owner" 
                              ? "bg-emerald-500/20 text-emerald-400" 
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                          )}
                          data-testid="button-switch-fleet"
                        >
                          <Truck className="w-4 h-4" />
                          <span>Fleet Owner</span>
                          {role === "fleet_owner" && (
                            <span className="ml-auto text-sm bg-emerald-500/30 px-2 py-0.5 rounded-full">Active</span>
                          )}
                        </button>
                      </div>

                      <div className="p-2 border-t border-white/10">
                        <button
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-white/70 hover:bg-white/5 hover:text-white transition-all"
                          data-testid="button-settings"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Settings</span>
                        </button>
                        <button
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-red-400 hover:bg-red-500/10 transition-all"
                          data-testid="button-logout"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white"
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed top-16 left-0 right-0 z-40 backdrop-blur-xl bg-black/90 border-b border-white/10 lg:hidden"
        >
          <div className="p-4 space-y-2">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <div
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer",
                      isActive 
                        ? "bg-white/10 text-white" 
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="uppercase text-sm tracking-[0.15em]">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}

      {profileMenuOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setProfileMenuOpen(false)}
        />
      )}
    </>
  );
}
