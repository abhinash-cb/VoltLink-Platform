import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  MapPin, 
  TrendingUp, 
  Brain, 
  Coins,
  Zap,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { GridTimeIndicator } from "@/components/ui/pricing-badge";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/network", label: "Charging Network", icon: MapPin },
  { path: "/economics", label: "Fleet Economics", icon: TrendingUp },
  { path: "/decisions", label: "Decision Intelligence", icon: Brain },
  { path: "/credits", label: "Energy Credits", icon: Coins },
];

export function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/50 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer" data-testid="link-logo">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-xl font-black tracking-tight text-white">VOLTLINK</span>
                  <span className="hidden sm:block text-[10px] uppercase tracking-widest text-cyan-400">
                    Grid-Aware Intelligence
                  </span>
                </div>
              </div>
            </Link>

            <div className="hidden lg:flex items-center">
              <div className="flex items-center border border-white/10 rounded-lg overflow-hidden">
                {navItems.map((item, idx) => {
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
                        <span className="hidden xl:inline">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <GridTimeIndicator className="hidden md:flex" />
              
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
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}
    </>
  );
}
