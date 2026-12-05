import React, { useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Bus,
  Check,
  CheckSquare,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Truck,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { QUICK_DEMO_ACCOUNTS } from '../data/mockData';
import { UserRole } from '../types';

interface LoginScreenProps {
  onLogin: (role: UserRole, identifier: string) => void;
}

const ROLE_OPTIONS: { role: UserRole; icon: React.ReactNode }[] = [
  { role: 'School Admin', icon: <ShieldCheck className="w-4 h-4" /> },
  { role: 'Dispatcher', icon: <Compass className="w-4 h-4" /> },
  { role: 'Driver', icon: <Bus className="w-4 h-4" /> },
  { role: 'Attendant', icon: <UserCheck className="w-4 h-4" /> },
  { role: 'Accountant', icon: <Wallet className="w-4 h-4" /> },
  { role: 'Parent', icon: <Users className="w-4 h-4" /> },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('School Admin');
  const [identifier, setIdentifier] = useState('admin@fleetguardian.edu');
  const [password, setPassword] = useState('Oakridge@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(selectedRole, identifier.trim() || 'admin@fleetguardian.edu');
  };

  const handleQuickDemo = (role: UserRole, credential: string) => {
    setSelectedRole(role);
    setIdentifier(credential);
    setPassword('Oakridge@2026');
    onLogin(role, credential);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      {/* Left Dark Operational Command Panel */}
      <div className="bg-[#0B111E] text-white px-6 py-8 sm:px-10 lg:px-12 flex flex-col justify-between relative overflow-hidden">
        {/* Top Brand + System Online */}
        <div className="flex items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-400 flex items-center justify-center text-slate-950 shadow-sm shrink-0">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <div className="font-display font-bold text-lg leading-tight text-white">
                Fleet Guardian
              </div>
              <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-slate-400">
                SCHOOLBUS MANAGER
              </div>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-mono tracking-wider text-sky-300 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            SYSTEM ONLINE
          </div>
        </div>

        {/* Center Hero Transit Hub Visual + Headline */}
        <div className="my-8 space-y-6 relative z-10">
          {/* Custom Atmospheric Transit Hub Scene */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 aspect-[16/9] shadow-2xl">
            <svg
              viewBox="0 0 800 450"
              className="w-full h-full object-cover block"
              aria-label="Oakridge Transit Hub at golden hour with yellow school buses"
            >
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1B283C" />
                  <stop offset="48%" stopColor="#3B495E" />
                  <stop offset="78%" stopColor="#C47D3B" />
                  <stop offset="100%" stopColor="#F5B85C" />
                </linearGradient>
                <radialGradient id="sunGlow" cx="82%" cy="42%" r="45%">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
                  <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#1B283C" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="asphaltGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E2533" />
                  <stop offset="100%" stopColor="#0D121D" />
                </linearGradient>
                <linearGradient id="busBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>

              {/* Sky & Sunset Glow */}
              <rect width="800" height="270" fill="url(#skyGrad)" />
              <rect width="800" height="270" fill="url(#sunGlow)" />

              {/* Distant City Silhouette */}
              <path
                d="M0 240 L0 190 L40 190 L40 175 L80 175 L80 210 L130 210 L130 165 L180 165 L180 205 L240 205 L240 155 L310 155 L310 215 L800 215 L800 240 Z"
                fill="#182234"
                opacity="0.7"
              />

              {/* Transit Hub Canopy Terminal */}
              <polygon points="180,155 580,120 620,175 180,195" fill="#111827" />
              <polygon points="180,195 620,175 620,183 180,202" fill="#F59E0B" opacity="0.65" />
              <rect x="205" y="195" width="12" height="75" fill="#0F172A" />
              <rect x="335" y="186" width="12" height="84" fill="#0F172A" />
              <rect x="465" y="179" width="12" height="91" fill="#0F172A" />
              <rect x="575" y="175" width="12" height="95" fill="#0F172A" />
              <text
                x="335"
                y="174"
                fill="#E2E8F0"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="13"
                fontWeight="700"
                letterSpacing="3"
              >
                TRANSIT HUB
              </text>

              {/* Warm Canopy Lights */}
              <ellipse cx="265" cy="198" rx="34" ry="8" fill="#FDE68A" opacity="0.5" />
              <ellipse cx="400" cy="192" rx="34" ry="8" fill="#FDE68A" opacity="0.5" />
              <ellipse cx="525" cy="186" rx="34" ry="8" fill="#FDE68A" opacity="0.5" />

              {/* Tarmac / Parking Bays */}
              <rect y="265" width="800" height="185" fill="url(#asphaltGrad)" />
              <g stroke="#FBBF24" strokeWidth="2" opacity="0.45">
                <line x1="120" y1="350" x2="230" y2="290" />
                <line x1="250" y1="365" x2="350" y2="295" />
                <line x1="385" y1="380" x2="470" y2="300" />
                <line x1="520" y1="395" x2="590" y2="305" />
              </g>

              {/* Row of Yellow School Buses in Perspective */}
              {[
                { x: 195, y: 245, scale: 0.78 },
                { x: 295, y: 252, scale: 0.85 },
                { x: 405, y: 260, scale: 0.93 },
                { x: 528, y: 268, scale: 1.02 },
                { x: 658, y: 274, scale: 1.08 },
              ].map((b, idx) => (
                <g key={idx} transform={`translate(${b.x}, ${b.y}) scale(${b.scale})`}>
                  {/* Shadow */}
                  <ellipse cx="42" cy="74" rx="48" ry="9" fill="#050811" opacity="0.7" />
                  {/* Bus Body */}
                  <rect x="0" y="10" width="84" height="58" rx="8" fill="url(#busBody)" />
                  <rect x="6" y="18" width="72" height="22" rx="4" fill="#1E293B" />
                  {/* Windshield reflection */}
                  <polygon points="10,20 38,20 26,38 10,38" fill="#38BDF8" opacity="0.22" />
                  {/* Grille & Headlights */}
                  <rect x="24" y="47" width="36" height="12" rx="2" fill="#1F2937" />
                  <circle cx="13" cy="53" r="4.5" fill="#FEF08A" />
                  <circle cx="71" cy="53" r="4.5" fill="#FEF08A" />
                  {/* Wheels */}
                  <rect x="8" y="64" width="14" height="10" rx="3" fill="#090D16" />
                  <rect x="62" y="64" width="14" height="10" rx="3" fill="#090D16" />
                  {/* Roof beacon */}
                  <rect x="34" y="5" width="16" height="5" rx="2" fill="#F59E0B" />
                </g>
              ))}
            </svg>

            {/* Scrim & Overlay Pills */}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B111E]/95 via-[#0B111E]/40 to-transparent" />
            <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A]/90 border border-slate-700/80 text-xs font-medium text-slate-100 backdrop-blur">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="tabular-nums">99.98% Fleet Uptime</span>
              </div>
              <div className="px-2.5 py-1 rounded-md bg-[#0F172A]/90 border border-slate-700/80 font-mono text-[11px] text-sky-300 tracking-wider">
                GPS + RFID
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-amber-400">
              MISSION-CRITICAL PUPIL TRANSIT
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl leading-[1.12] tracking-tight text-white max-w-lg text-balance">
              Every mile accounted for. Every student safe.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg">
              Unified command center for school transport administrators, dispatchers, drivers,
              attendants, accountants, and parents.
            </p>
          </div>

          {/* 3 Compact Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            <div className="rounded-xl bg-[#131C2E] border border-slate-800/90 p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div className="font-display font-semibold text-sm text-white">Live GPS Tracking</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Sub-second vehicle telemetry, geofencing &amp; ETA.
              </p>
            </div>
            <div className="rounded-xl bg-[#131C2E] border border-slate-800/90 p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <BellRing className="w-4 h-4" />
              </div>
              <div className="font-display font-semibold text-sm text-white">WhatsApp &amp; SMS</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated boarding, arrival &amp; delay alerts.
              </p>
            </div>
            <div className="rounded-xl bg-[#131C2E] border border-slate-800/90 p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <CheckSquare className="w-4 h-4" />
              </div>
              <div className="font-display font-semibold text-sm text-white">
                Attendance &amp; Fees
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Digital manifest rosters &amp; automated billing.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Compliance Metadata */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800/70 text-xs text-slate-400 font-mono">
          <span>ISO 27001 · COPPA &amp; FERPA Compliant</span>
          <span>v4.8.2</span>
        </div>
      </div>

      {/* Right Workspace Sign-In Panel */}
      <div className="bg-[#F5F7FB] px-6 py-10 sm:px-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-[460px] space-y-5">
          {/* Main Sign-In Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-7 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-xl text-slate-900">
                  Sign in to your workspace
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Select your operational role and enter your credentials.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap shrink-0">
                {selectedRole}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Role Selector Grid */}
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  SELECT ROLE
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map(({ role, icon }) => {
                    const active = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className={`flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#0B111E] text-white shadow-sm'
                            : 'bg-[#EFF4FB] text-slate-700 hover:bg-slate-200/70'
                        }`}
                      >
                        {icon}
                        <span>{role}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email / Phone */}
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@fleetguardian.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#EFF4FB] border border-transparent focus:border-slate-400 focus:bg-white text-sm text-slate-900 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#EFF4FB] border border-transparent focus:border-slate-400 focus:bg-white text-sm text-slate-900 outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me + Forgot */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <button
                  type="button"
                  onClick={() => setRememberMe((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                      rememberMe ? 'bg-[#0B111E] text-white' : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {rememberMe && <Check className="w-3 h-3" />}
                  </span>
                  <span>Remember me</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForgotSent(true)}
                  className="text-amber-700 hover:text-amber-800 font-medium cursor-pointer"
                >
                  {forgotSent ? 'Reset link dispatched' : 'Forgot password?'}
                </button>
              </div>

              {/* Primary Sign In CTA */}
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#0B111E] hover:bg-slate-800 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Demo Login Card */}
          <div className="bg-[#EEF2F9] rounded-2xl border border-slate-200/70 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-slate-900">
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Quick Demo Login</span>
              </div>
              <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                1-CLICK FILL
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.label}
                  type="button"
                  onClick={() => handleQuickDemo(acct.role, acct.credential)}
                  className="group bg-white hover:bg-slate-50 border border-slate-200/80 hover:border-slate-300 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-800 truncate">
                      {acct.label}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                      {acct.credential}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
