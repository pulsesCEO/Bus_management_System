import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  User,
} from 'lucide-react';
import { SCHOOLS } from '../data/mockData';
import { FleetAlert, NavSection, UserRole } from '../types';

interface TopBarProps {
  selectedSchool: string;
  onChangeSchool: (school: string) => void;
  globalQuery: string;
  onChangeGlobalQuery: (q: string) => void;
  alerts: FleetAlert[];
  userRole: UserRole;
  userEmail: string;
  onSelectNav: (nav: NavSection) => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  selectedSchool,
  onChangeSchool,
  globalQuery,
  onChangeGlobalQuery,
  alerts,
  userRole,
  userEmail,
  onSelectNav,
  onOpenMobileMenu,
  onLogout,
}) => {
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const shortRole =
    userRole === 'School Admin' ? 'Admin' : userRole;

  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-7 py-3 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + School Selector + Global Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* School Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setSchoolOpen((o) => !o);
              setAlertsOpen(false);
              setProfileOpen(false);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EEF2F9] hover:bg-slate-200/70 text-xs sm:text-[13px] font-medium text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
            <span className="truncate max-w-[180px] sm:max-w-none">{selectedSchool}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          </button>

          {schoolOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-40">
              {SCHOOLS.map((school) => (
                <button
                  key={school}
                  type="button"
                  onClick={() => {
                    onChangeSchool(school);
                    setSchoolOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    school === selectedSchool
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {school}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Global Search Input */}
        <div className="relative hidden md:block flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => onChangeGlobalQuery(e.target.value)}
            placeholder="Search students, routes, vehicles..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200/80 focus:border-slate-400 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-colors"
          />
          {globalQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-lg p-2 z-40 space-y-1">
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Quick Jump
              </div>
              <button
                type="button"
                onClick={() => onSelectNav('students')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Search &ldquo;{globalQuery}&rdquo; in Students Master
              </button>
              <button
                type="button"
                onClick={() => onSelectNav('vehicles')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Search &ldquo;{globalQuery}&rdquo; in Vehicles &amp; Fleet
              </button>
              <button
                type="button"
                onClick={() => onSelectNav('routes-stops')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Search &ldquo;{globalQuery}&rdquo; in Routes &amp; Stops
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Alert Bell + Login Screen Switcher + Profile Dropdown */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-500" />
          <span>Login Screen</span>
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((o) => !o);
              setSchoolOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Open alert notifications"
            className="relative p-2 rounded-xl hover:bg-slate-200/60 text-slate-700 transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-display font-bold text-xs text-slate-900">
                  Live Incident Stream
                </span>
                <span className="text-[10px] font-mono font-semibold text-rose-600">
                  {activeAlerts.length} ACTIVE
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {activeAlerts.slice(0, 4).map((al) => (
                  <div key={al.id} className="py-2.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">
                        {al.title} · <span className="font-mono">{al.busCode}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {al.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAlertsOpen(false);
                  onSelectNav('notifications');
                }}
                className="w-full mt-2 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                Open Notification Center
              </button>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setAlertsOpen(false);
              setSchoolOpen(false);
            }}
            className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
              <User className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
              {shortRole}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-40">
              <div className="pb-2.5 border-b border-slate-100">
                <div className="text-xs font-bold text-slate-900">{userRole}</div>
                <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                  {userEmail}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full mt-2 flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out &amp; Switch Role</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
