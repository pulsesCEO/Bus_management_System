import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Pencil,
  PhoneCall,
  Send,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react';
import { BusStatus, FleetAlert, LiveBus, NavSection } from '../types';
import { BengaluruMap } from './BengaluruMap';
// 1. IMPORT THE LIVE TRACKING HOOK
import { useLiveTracking } from '../hooks/useLiveTracking';

interface DashboardViewProps {
  buses: LiveBus[];
  alerts: FleetAlert[];
  onResolveAlert: (id: string) => void;
  onBroadcastAlert: (title: string, message: string, channel: 'WhatsApp' | 'SMS' | 'Both') => void;
  onRemindAllFees: () => void;
  onNavigate: (nav: NavSection) => void;
  onToast: (msg: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  buses,
  alerts,
  onResolveAlert,
  onBroadcastAlert,
  onRemindAllFees,
  onNavigate,
  onToast,
}) => {
  // 2. USE THE HOOK TO GET REAL-TIME DATA
  const liveBuses = useLiveTracking(buses);

  const [mapFilter, setMapFilter] = useState<'all' | BusStatus>('all');
  // Make sure selectedBusId defaults to the first live bus, or a fallback
  const [selectedBusId, setSelectedBusId] = useState<string>(liveBuses[0]?.id || 'bus-104');
  const [tripQuery, setTripQuery] = useState('');
  const [showTripFilter, setShowTripFilter] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('Morning Shift Traffic Advisory');
  const [broadcastMessage, setBroadcastMessage] = useState(
    'Heavy traffic reported near Silk Board & Outer Ring Road. Buses on R-09 and R-12 may run 10 mins late.'
  );
  const [broadcastChannel, setBroadcastChannel] = useState<'WhatsApp' | 'SMS' | 'Both'>('Both');
  const [callModalBus, setCallModalBus] = useState<FleetAlert | null>(null);

  // 3. USE liveBuses INSTEAD OF buses
  const filteredMapBuses =
    mapFilter === 'all' ? liveBuses : liveBuses.filter((b) => b.status === mapFilter);

  const filteredTrips = liveBuses.filter((b) => {
    if (!tripQuery.trim()) return true;
    const q = tripQuery.toLowerCase();
    return (
      b.routeName.toLowerCase().includes(q) ||
      b.regNo.toLowerCase().includes(q) ||
      b.driverName.toLowerCase().includes(q)
    );
  });

  const handleExportShiftLog = () => {
    const header = 'Route,Vehicle,Driver,Scheduled,Actual,Occupancy,Status\n';
    const rows = liveBuses
      .map(
        (b) =>
          `"${b.routeName}","${b.regNo}","${b.driverName}","${b.scheduledTime}","${b.actualTime}","${b.occupancy}/${b.capacity}","${b.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oakridge-morning-shift-log.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Morning shift telemetry CSV exported.');
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    onBroadcastAlert(broadcastTitle, broadcastMessage, broadcastChannel);
    setBroadcastOpen(false);
  };

  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="space-y-5">
      {/* Context Shift Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100/90 text-sky-900 font-mono text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            LIVE DISPATCH ACTIVE
          </span>
          <span className="font-mono text-xs text-slate-600 tracking-wide">
            TERM 02 · MORNING SHIFT · 07:42 AM IST
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportShiftLog}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Shift Log</span>
          </button>
          <button
            type="button"
            onClick={() => setBroadcastOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Broadcast Alert</span>
          </button>
        </div>
      </div>

      {/* 5-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1: Total Transport Students */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 leading-snug">
              TOTAL TRANSPORT
              <br />
              STUDENTS
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] leading-none text-slate-900 tabular-nums">
              1,240
            </span>
            <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 font-mono text-[10px] font-semibold tabular-nums">
              +18
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">98.2% RFID tagged</span>
            <svg viewBox="0 0 64 20" className="w-14 h-5 shrink-0" aria-hidden="true">
              <polyline
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="2,16 14,13 26,15 38,8 50,9 62,3"
              />
            </svg>
          </div>
        </div>

        {/* KPI 2: Active Buses Now */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              ACTIVE BUSES NOW
            </span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Bus className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="font-display font-bold text-[26px] leading-none text-slate-900 tabular-nums">
              18<span className="text-sm font-medium text-slate-400">/20</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-semibold whitespace-nowrap">
              2 Idle
            </span>
          </div>
          <div className="mt-4 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-[#0F172A] rounded-full" style={{ width: '90%' }} />
          </div>
        </div>

        {/* KPI 3: On-Time Performance */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 leading-snug">
              ON-TIME
              <br />
              PERFORMANCE
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] leading-none text-slate-900 tabular-nums">
              96.4%
            </span>
            <span className="font-mono text-[11px] font-semibold text-sky-600 tabular-nums">
              +1.2%
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 tabular-nums">Avg variance: 1.4m</span>
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="none" stroke="#E2E8F0" strokeWidth="3" />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeDasharray="52 57"
                strokeLinecap="round"
                transform="rotate(-90 12 12)"
              />
            </svg>
          </div>
        </div>

        {/* KPI 4: WhatsApp/SMS Delivery */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 leading-snug">
              WHATSAPP/SMS
              <br />
              DELIVERY
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="font-display font-bold text-[26px] leading-none text-slate-900 tabular-nums">
              98.8%
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-mono text-[10px] font-semibold leading-tight">
              14
              <br />
              Failed
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 tabular-nums">1,182 sent today</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
          </div>
        </div>

        {/* KPI 5: Dark Hero Card - Outstanding Fees */}
        <div className="bg-[#0B111E] text-white rounded-2xl border border-slate-800 p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              OUTSTANDING FEES
            </span>
            <span className="w-7 h-7 rounded-lg bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="font-display font-bold text-[26px] leading-none text-white tabular-nums">
              ₹1,42,500
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 leading-tight">
              38 accounts
              <br />
              overdue
            </span>
            <button
              type="button"
              onClick={onRemindAllFees}
              className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 cursor-pointer text-right leading-tight"
            >
              REMIND
              <br />
              ALL
            </button>
          </div>
        </div>
      </div>

      {/* Middle 2-Column Split: Live Fleet Map + Real-Time Alert Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Live Fleet Map (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                01 · TELEMATICS
              </div>
              <h2 className="font-display font-bold text-lg text-slate-900">Live Fleet Map</h2>
            </div>

            {/* Map Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All (20)', dot: '' },
                  { id: 'on-route', label: 'On Route (15)', dot: 'bg-sky-500' },
                  { id: 'delayed', label: 'Delayed (3)', dot: 'bg-amber-500' },
                  { id: 'idle', label: 'Idle (2)', dot: 'bg-slate-400' },
                ] as const
              ).map((tab) => {
                const active = mapFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMapFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-[#F1F5F9] text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {tab.dot && <span className={`w-2 h-2 rounded-full ${tab.dot}`} />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <BengaluruMap
            mode="fleet"
            buses={filteredMapBuses}
            selectedBusId={selectedBusId}
            onSelectBus={setSelectedBusId}
            className="flex-1 min-h-[310px]"
          />
        </div>

        {/* Right: Real-Time Alert Feed (5 cols) */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                02 · INCIDENT STREAM
              </div>
              <h2 className="font-display font-bold text-lg text-slate-900">
                Real-Time Alert Feed
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-rose-100 text-rose-700 font-mono text-[10px] font-bold tracking-wider uppercase whitespace-nowrap">
              {activeAlertsCount} ACTIVE
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[340px] pr-1">
            {alerts.map((alert) => {
              const isSos = alert.type === 'sos';
              const isOverspeed = alert.type === 'overspeed';
              const isDelay = alert.type === 'delay';
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 transition-opacity ${
                    alert.resolved ? 'opacity-50' : ''
                  } ${
                    isSos
                      ? 'bg-[#FFF5F5] border-rose-200/80'
                      : 'bg-[#F4F7FC] border-slate-200/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSos
                          ? 'bg-rose-600 text-white'
                          : isOverspeed
                          ? 'bg-rose-100 text-rose-600'
                          : isDelay
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSos ? (
                        <span className="font-mono text-[10px] font-bold">SOS</span>
                      ) : isOverspeed ? (
                        <ShieldAlert className="w-4 h-4" />
                      ) : (
                        <AlertTriangle className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display font-bold text-[13px] text-slate-900">
                          {alert.title}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            isSos ? 'text-rose-700' : 'text-slate-600'
                          }`}
                        >
                          {alert.busCode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {alert.description}
                      </p>
                      <div className="font-mono text-[10px] text-slate-400 mt-1.5 tabular-nums">
                        {alert.timestamp}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (alert.actionLabel === 'CALL') {
                        setCallModalBus(alert);
                      } else if (alert.actionLabel === 'VIEW') {
                        const target = liveBuses.find((b) => b.code === alert.busCode);
                        if (target) setSelectedBusId(target.id);
                        onToast(`Focused telemetry map on ${alert.busCode}`);
                      } else {
                        onResolveAlert(alert.id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider uppercase shrink-0 cursor-pointer transition-colors ${
                      isSos
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200'
                    }`}
                  >
                    {alert.resolved ? 'DONE' : alert.actionLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Today's Active Trips Roster */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              03 · FLEET ROSTER
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Today&apos;s Active Trips
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {showTripFilter && (
              <input
                type="text"
                value={tripQuery}
                onChange={(e) => setTripQuery(e.target.value)}
                placeholder="Type route, reg no, or driver..."
                className="px-3 py-1.5 rounded-xl bg-[#F4F7FC] border border-slate-200 text-xs text-slate-800 outline-none focus:border-slate-400"
              />
            )}
            <button
              type="button"
              onClick={() => setShowTripFilter((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span>Filter route, vehicle, driver.</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">ROUTE</th>
                <th className="py-3 px-4">VEHICLE</th>
                <th className="py-3 px-4">DRIVER</th>
                <th className="py-3 px-4">SCHEDULED VS ACTUAL</th>
                <th className="py-3 px-4">OCCUPANCY</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 pl-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTrips.map((bus) => {
                const occPct = Math.round((bus.occupancy / bus.capacity) * 100);
                const isDelayed = bus.status === 'delayed';
                const isIdle = bus.status === 'idle';
                return (
                  <tr
                    key={bus.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-3.5 pr-4 font-display font-semibold text-slate-900">
                      {bus.routeName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 tabular-nums">
                      {bus.regNo}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{bus.driverName}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      <span className="text-slate-700">{bus.scheduledTime} / </span>
                      <span
                        className={
                          isDelayed
                            ? 'text-amber-700 font-semibold'
                            : isIdle
                            ? 'text-slate-400'
                            : 'text-sky-700 font-medium'
                        }
                      >
                        {bus.actualTime}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden shrink-0">
                          <div
                            className={`h-full rounded-full ${
                              isDelayed
                                ? 'bg-amber-400'
                                : isIdle
                                ? 'bg-slate-300'
                                : 'bg-[#0F172A]'
                            }`}
                            style={{ width: `${occPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-slate-700 tabular-nums">
                          {bus.occupancy}/{bus.capacity}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${
                          isDelayed
                            ? 'bg-amber-100 text-amber-800'
                            : isIdle
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {bus.status === 'on-route'
                          ? 'ON ROUTE'
                          : bus.status === 'delayed'
                          ? 'DELAYED'
                          : 'IDLE'}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <div className="inline-flex items-center gap-2 text-slate-400">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBusId(bus.id);
                            onToast(`Map centered on ${bus.regNo} (${bus.routeName})`);
                          }}
                          aria-label={`Inspect ${bus.regNo} on map`}
                          className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('routes-stops')}
                          aria-label={`Edit route for ${bus.regNo}`}
                          className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Broadcast Alert Modal */}
      {broadcastOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                  EMERGENCY &amp; DISPATCH COMMS
                </div>
                <h3 className="font-display font-bold text-base">Broadcast Fleet Alert</h3>
              </div>
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBroadcastSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alert Subject
                </label>
                <input
                  type="text"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#EFF4FB] border border-slate-200 text-sm text-slate-900 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Both', 'WhatsApp', 'SMS'] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setBroadcastChannel(ch)}
                      className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        broadcastChannel === ch
                          ? 'bg-[#0F172A] text-white'
                          : 'bg-[#EFF4FB] text-slate-700'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message to Guardians &amp; Crew
                </label>
                <textarea
                  rows={3}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#EFF4FB] border border-slate-200 text-sm text-slate-900 outline-none resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setBroadcastOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Broadcast</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SOS Call Dispatch Modal */}
      {callModalBus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-rose-600">
                  CABIN VOICE LINK · {callModalBus.busCode}
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Connecting to Driver Rajesh K.
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {callModalBus.description} Audio bridge established via cabin cellular intercom (+91
              98765 43210).
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCallModalBus(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onResolveAlert(callModalBus.id);
                  setCallModalBus(null);
                  onToast(`SOS incident for ${callModalBus.busCode} verified & marked resolved.`);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Verify Safe &amp; Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};