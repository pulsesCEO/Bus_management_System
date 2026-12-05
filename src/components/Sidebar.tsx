import React from 'react';
import {
  BarChart3,
  Bell,
  Bus,
  CheckSquare,
  Compass,
  CreditCard,
  GitFork,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plug,
  Truck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../types';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'live-tracking', label: 'Live Tracking', icon: <Compass className="w-4 h-4" /> },
  { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
  { id: 'routes-stops', label: 'Routes & Stops', icon: <GitFork className="w-4 h-4" /> },
  { id: 'vehicles', label: 'Vehicles', icon: <Bus className="w-4 h-4" /> },
  { id: 'drivers', label: 'Drivers', icon: <UserCheck className="w-4 h-4" /> },
  { id: 'trips', label: 'Trips', icon: <Truck className="w-4 h-4" /> },
  { id: 'attendance', label: 'Attendance', icon: <CheckSquare className="w-4 h-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  { id: 'integrations', label: 'Integrations', icon: <Plug className="w-4 h-4" /> },
  { id: 'fees', label: 'Fees', icon: <CreditCard className="w-4 h-4" /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const content = (
    <div className="w-[228px] h-full bg-[#F3F6FB] border-r border-slate-200/80 flex flex-col justify-between py-5 px-3.5 shrink-0">
      <div>
        {/* Brand Lockup */}
        <div className="flex items-center justify-between px-2 mb-6">
          <button
            type="button"
            onClick={() => {
              onSelectNav('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] flex items-center justify-center text-amber-400 shadow-sm shrink-0">
              <MapPin className="w-4 h-4 hidden" />
              <Bus className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[16px] leading-tight text-slate-900">
              SchoolBus
              <br />
              Manager
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-0.5" aria-label="Primary Sidebar Navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                <span className={active ? 'text-amber-400' : 'text-slate-500'}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout */}
      <div className="pt-4 border-t border-slate-200/70">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sticky Sidebar */}
      <aside className="hidden md:block sticky top-0 h-screen shrink-0">{content}</aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
