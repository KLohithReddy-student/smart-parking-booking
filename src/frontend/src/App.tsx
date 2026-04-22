import { Toaster } from "@/components/ui/sonner";
import {
  BookOpen,
  Car,
  LayoutDashboard,
  ParkingSquare,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AdminTab } from "./components/AdminTab";
import { DashboardTab } from "./components/DashboardTab";
import { MyBookingsTab } from "./components/MyBookingsTab";
import { useActor } from "./hooks/useActor";
import { useAllAreas, useSeedData } from "./hooks/useQueries";

type Tab = "dashboard" | "mybookings" | "admin";

function useInitialize() {
  const { actor, isFetching } = useActor();
  const seedMutation = useSeedData();
  const seeded = useRef(false);

  useEffect(() => {
    if (!actor || isFetching || seeded.current) return;
    seeded.current = true;
    seedMutation.mutateAsync().catch(() => {
      // Seed may fail if already seeded - that's fine
    });
  }, [actor, isFetching, seedMutation]);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  useInitialize();

  const { data: areas = [] } = useAllAreas();
  const totalSlots = areas.length;

  const navTabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={15} />,
    },
    {
      id: "mybookings",
      label: "My Bookings",
      icon: <BookOpen size={15} />,
    },
    {
      id: "admin",
      label: "Admin",
      icon: <ShieldCheck size={15} />,
    },
  ];

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{
        background: "linear-gradient(180deg, #0B0F16 0%, #101826 100%)",
      }}
    >
      {/* Navigation */}
      <header className="nav-bar sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Car size={16} className="text-primary" />
            </div>
            <span className="font-display font-bold text-base tracking-widest text-foreground uppercase">
              CampusPark
            </span>
          </div>

          {/* Center Nav */}
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {navTabs.map((tab) => (
              <button
                type="button"
                key={tab.id}
                data-ocid={`nav.${tab.id}.link`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  activeTab === tab.id
                    ? "bg-secondary text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
                aria-current={activeTab === tab.id ? "page" : undefined}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Right side info */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <ParkingSquare size={14} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {totalSlots > 0 ? `${totalSlots} zones` : "Loading..."}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {activeTab === "dashboard" && <DashboardTab />}
        {activeTab === "mybookings" && <MyBookingsTab />}
        {activeTab === "admin" && <AdminTab />}
      </main>

      {/* Footer */}
      <footer className="nav-bar mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} CampusPark &middot; Smart Parking
            System
          </span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Built with &hearts; using caffeine.ai
          </a>
        </div>
      </footer>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "oklch(0.18 0.03 240)",
            border: "1px solid oklch(0.28 0.04 240)",
            color: "oklch(0.94 0.015 240)",
          },
        }}
      />
    </div>
  );
}
