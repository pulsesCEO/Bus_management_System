// import React, { useState } from 'react';
import React, { useState, useEffect } from 'react';  
import { getReportsSummary } from '../data/busApi';
import { 
  getNotificationsFromBackend, 
  sendNotificationToBackend, 
  retryNotificationInBackend 
} from '../data/busApi';

import {
  Activity,
  BarChart3,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  MessageSquare,
  Nfc,
  Plug,
  RefreshCw,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  FeeLedgerItem,
  IntegrationItem,
  LiveBus,
  NotificationLog,
  StudentProfile,
} from '../types';
import { BengaluruMap } from './BengaluruMap';

/* 1. LIVE TRACKING VIEW */
export const LiveTrackingView: React.FC<{
  buses: LiveBus[];
  routes?: any[]; // Added routes prop
  onToast: (msg: string) => void;
}> = ({ buses, routes = [], onToast }) => {
  const [selectedId, setSelectedId] = useState(buses[0]?.id || 'bus-104');
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.id || '');
  const [viewMode, setViewMode] = useState<'fleet' | 'route'>('fleet');

  const activeBus = buses.find((b) => b.id === selectedId) || buses[0];
  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            GPS TELEMETRY / SUB-SECOND STREAM
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Live Fleet Tracking
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Toggle between Fleet and Route view */}
          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('fleet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'fleet' ? 'bg-[#0F172A] text-white' : 'text-slate-600'
              }`}
            >
              Live Fleet
            </button>
            <button
              type="button"
              onClick={() => setViewMode('route')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'route' ? 'bg-[#0F172A] text-white' : 'text-slate-600'
              }`}
            >
              Route Stops
            </button>
          </div>
          
          <button
            type="button"
            onClick={() => onToast(`Refreshed GPS ping for ${buses.length} active units.`)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Telemetry</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Sidebar List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
          {viewMode === 'fleet' ? (
            <>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-1">
                ACTIVE TRANSPONDERS ({buses.length})
              </div>
              {buses.map((bus) => {
                const active = bus.id === activeBus?.id;
                return (
                  <button
                    key={bus.id}
                    type="button"
                    onClick={() => setSelectedId(bus.id)}
                    className={`w-full text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8FAFC] text-slate-900 border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs">{bus.regNo}</span>
                      <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                        active ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-100 text-sky-800'
                      }`}>
                        {bus.speedKmh} km/h
                      </span>
                    </div>
                    <div className={`text-xs font-semibold mt-1.5 ${active ? 'text-white' : 'text-slate-800'}`}>
                      {bus.routeName} · {bus.driverName}
                    </div>
                  </button>
                );
              })}
            </>
          ) : (
            <>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-1">
                SAVED ROUTES ({routes.length})
              </div>
              {routes.map((rt) => {
                const active = rt.id === activeRoute?.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setSelectedRouteId(rt.id)}
                    className={`w-full text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8FAFC] text-slate-900 border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs">{rt.code}</span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        {rt.stops.length} Stops
                      </span>
                    </div>
                    <div className={`text-xs font-semibold mt-1.5 ${active ? 'text-white' : 'text-slate-800'}`}>
                      {rt.name}
                    </div>
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* Right Map Area */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col">
          {viewMode === 'fleet' ? (
            <BengaluruMap
              mode="fleet"
              buses={buses}
              selectedBusId={selectedId}
              onSelectBus={setSelectedId}
              className="flex-1 min-h-[460px]"
            />
          ) : (
            <BengaluruMap
              mode="route"
              routeStops={activeRoute?.stops || []}
              corridorLabel={`${activeRoute?.distanceKm || 0} km Corridor`}
              stopsCountLabel={`${activeRoute?.stops.length || 0} Stops`}
              className="flex-1 min-h-[460px]"
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* 2. TRIPS VIEW */
export const TripsView: React.FC<{
  trips: any[];
  vehicles: any[]; // <-- Added
  drivers: any[];  // <-- Added
  routes: any[];   // <-- Added
  onSaveTrip: (trip: any) => void;
  onToast: (msg: string) => void;
}> = ({ trips, vehicles, drivers, routes, onSaveTrip, onToast }) => {
  const [shift, setShift] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');
  const [isModalOpen, setIsModalOpen] = useState(false); 

  // Form State
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [newShift, setNewShift] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');
  const [scheduledTime, setScheduledTime] = useState('07:00 AM');
  const [nextStop, setNextStop] = useState('Origin Bay');

  const filteredTrips = trips.filter((t) => t.shift === shift);

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRoute || !selectedVehicle || !selectedDriver) {
      onToast("Please select a Route, Vehicle, and Driver");
      return;
    }

    const newTrip = {
      id: `trip-${Date.now()}`,
      routeName: selectedRoute,
      vehicleRegNo: selectedVehicle,
      driverName: selectedDriver,
      shift: newShift,
      status: 'ON-ROUTE',
      scheduledTime,
      nextStop,
      boardedStudents: 0,
      totalStudents: 40, // Default capacity
    };

    onSaveTrip(newTrip);
    setIsModalOpen(false);
    setShift(newShift); // Switch to the tab where the trip was created
    onToast("Trip scheduled successfully!");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            DISPATCH LOG / SHIFT TIMELINE
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Daily Trips &amp; Schedules
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200">
            {(['Morning', 'Afternoon', 'Evening'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShift(s)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  shift === s ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                }`}
              >
                {s} Shift
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            + Add Trip
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTrips.length === 0 && (
          <div className="col-span-full p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl">
            <p className="text-slate-500 font-semibold">No trips found for {shift} shift.</p>
            <p className="text-xs text-slate-400 mt-2">Click "+ Add Trip" to schedule one.</p>
          </div>
        )}

        {filteredTrips.map((trip) => (
          <div
            key={trip.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold text-slate-500">
                  {shift.toUpperCase()} · {trip.vehicleRegNo}
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 mt-0.5">
                  {trip.routeName}
                </h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase ${
                  trip.status === 'DELAYED'
                    ? 'bg-amber-100 text-amber-800'
                    : trip.status === 'IDLE'
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-sky-50 text-sky-700'
                }`}
              >
                {trip.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8FAFC] rounded-xl p-3">
              <div>
                <div className="text-slate-400">Driver</div>
                <div className="font-semibold text-slate-900 mt-0.5">{trip.driverName}</div>
              </div>
              <div>
                <div className="text-slate-400">Next Stop</div>
                <div className="font-semibold text-slate-900 mt-0.5">{trip.nextStop}</div>
              </div>
              <div>
                <div className="text-slate-400">Scheduled</div>
                <div className="font-mono text-slate-800 mt-0.5 tabular-nums">
                  {trip.scheduledTime}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Boarded</div>
                <div className="font-mono text-slate-800 mt-0.5 tabular-nums">
                  {trip.boardedStudents}/{trip.totalStudents} students
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToast(`Dispatched ETA update to guardians on ${trip.routeName}.`)}
              className="w-full py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Send Guardian ETA Ping
            </button>
          </div>
        ))}
      </div>

      {/* CREATE TRIP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Schedule New Trip</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateTrip} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Route</label>
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                  required
                >
                  <option value="" disabled>Select a route...</option>
                  {routes.map(r => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Vehicle</label>
                  <select
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                    required
                  >
                    <option value="" disabled>Select vehicle...</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.regNo}>{v.regNo} ({v.type})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Driver</label>
                  <select
                    value={selectedDriver}
                    onChange={(e) => setSelectedDriver(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                    required
                  >
                    <option value="" disabled>Select driver...</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Shift</label>
                  <select
                    value={newShift}
                    onChange={(e) => setNewShift(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs font-medium text-slate-900 outline-none"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Scheduled Time</label>
                  <input
                    type="text"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Next Stop</label>
                <input
                  type="text"
                  value={nextStop}
                  onChange={(e) => setNextStop(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Trip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};



/* 3. ATTENDANCE VIEW */
export const AttendanceView: React.FC<{
  students: StudentProfile[];
  attendanceLogs: any[];
  onToggleBoarding: (studentId: string, status: StudentProfile['boardingStatus']) => void;
  onToast: (msg: string) => void;
}> = ({ students, attendanceLogs, onToggleBoarding, onToast }) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            RFID MANIFEST / DAILY LOG
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Student Boarding Attendance
          </h1>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 pr-4">STUDENT</th>
              <th className="py-3 px-2">BOARDED</th>
              <th className="py-3 px-2">DROPPED</th>
              <th className="py-3 px-2">WAITING</th>
              <th className="py-3 px-2">ABSENT</th>
              <th className="py-3 pl-4">CURRENT STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {students.map((stu) => {
              const dbLog = attendanceLogs.find((log) => log.studentId === stu.id);
              
              return (
                <tr key={stu.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4">
                    <div className="font-display font-semibold text-slate-900">{stu.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">{stu.admissionNo}</div>
                  </td>
                  
                  {/* Separate Time Columns */}
                  <td className="py-3.5 px-2 font-mono text-slate-600 tabular-nums">
                    {dbLog?.boardedTime || '--:--'}
                  </td>
                  <td className="py-3.5 px-2 font-mono text-slate-600 tabular-nums">
                    {dbLog?.droppedTime || '--:--'}
                  </td>
                  <td className="py-3.5 px-2 font-mono text-slate-600 tabular-nums">
                    {dbLog?.waitingTime || '--:--'}
                  </td>
                  <td className="py-3.5 px-2 font-mono text-slate-600 tabular-nums">
                    {dbLog?.absentTime || '--:--'}
                  </td>

                  {/* Buttons */}
                  <td className="py-3.5 pl-4">
                    <div className="inline-flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-xl">
                      {(['Boarded', 'Dropped', 'Waiting', 'Absent'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            onToggleBoarding(stu.id, st);
                            onToast(`${stu.name} marked ${st}. Guardian notified.`);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                            dbLog?.status === st
                              ? st === 'Absent'
                                ? 'bg-rose-600 text-white'
                                : st === 'Waiting'
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-[#0F172A] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};



/* 4. NOTIFICATIONS VIEW */
/* 4. NOTIFICATIONS VIEW */
export const NotificationsView: React.FC<{
  // We can keep onToast for UI feedback
  onToast: (msg: string) => void; 
}> = ({ onToast }) => {
  const [msg, setMsg] = useState('');
  const [channel, setChannel] = useState<'WhatsApp' | 'SMS'>('WhatsApp');
  
  // NEW: State for real backend data
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // NEW: Fetch logs from your backend when the component loads
  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      // Replace with your actual backend URL
      const response = await fetch('http://localhost:5000/api/notifications'); 
      const data = await response.json();
      
      // Map backend format to your frontend NotificationLog type
      const formattedLogs = data.map((item: any) => ({
        id: item.id,
        channel: item.channel,
        recipient: item.recipientPhone, // Map DB field to UI field
        timestamp: new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        message: item.message,
        status: item.status,
      }));
      
      setLogs(formattedLogs);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
      onToast("Failed to load notification history.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // NEW: Send message to backend
  const handleDispatch = async () => {
    if (!msg.trim()) return;
    
    try {
      // In a real app, you would select a route or group here. 
      // For this quick broadcast, we are sending to a generic group.
      const payload = {
        recipientName: "All Route Guardians",
        recipientPhone: "GROUP_BROADCAST", 
        recipientType: "Group",
        channel: channel,
        message: msg.trim(),
      };

      const response = await fetch('http://localhost:5000/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        onToast(`Broadcast sent via ${channel}!`);
        setMsg(''); // Clear input
        fetchLogs(); // Refresh the list immediately
      } else {
        onToast("Failed to send broadcast.");
      }
    } catch (error) {
      console.error(error);
      onToast("Error sending message.");
    }
  };

  // NEW: Retry failed message
  const handleRetry = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/notifications/retry/${id}`, {
        method: 'PUT'
      });
      if (response.ok) {
        onToast("Message retried successfully.");
        fetchLogs(); // Refresh list
      }
    } catch (error) {
      onToast("Failed to retry message.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          MESSAGING GATEWAY / WHATSAPP &amp; SMS
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
          Parent &amp; Crew Notifications
        </h1>
      </div>

      {/* Quick Composer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-center gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#F1F5F9]">
          {(['WhatsApp', 'SMS'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                channel === ch ? 'bg-[#0F172A] text-white' : 'text-slate-600'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Compose quick broadcast to all route guardians..."
          className="flex-1 min-w-[220px] px-4 py-2 rounded-xl bg-[#F4F7FC] border border-slate-200/80 text-xs text-slate-900 outline-none"
        />
        <button
          type="button"
          onClick={handleDispatch} // <-- Changed to new function
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Dispatch</span>
        </button>
      </div>

      {/* Delivery Log */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 min-h-[200px]">
        {isLoading ? (
          <div className="text-center text-slate-500 text-sm py-10">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="text-center text-slate-500 text-sm py-10">No notifications sent yet.</div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#0F172A] text-white font-mono text-[10px] font-bold">
                    {log.channel}
                  </span>
                  <span className="font-semibold text-slate-900">{log.recipient}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {log.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{log.message}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold ${
                    log.status === 'Delivered'
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {log.status}
                </span>
                {log.status === 'Failed' && (
                  <button
                    type="button"
                    onClick={() => handleRetry(log.id)} // <-- Changed to new function
                    className="px-3 py-1 rounded-lg bg-[#0F172A] text-white font-mono text-[10px] font-bold cursor-pointer"
                  >
                    RETRY
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* 5. INTEGRATIONS VIEW */
export const IntegrationsView: React.FC<{
  items: IntegrationItem[];
  onTestSync: (id: string) => void;
}> = ({ items, onTestSync }) => {
  return (
    <div className="space-y-5">
      <div>
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          HARDWARE &amp; API ECOSYSTEM
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
          Telematics &amp; Platform Integrations
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF4FB] text-slate-800 flex items-center justify-center shrink-0">
                  <Plug className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {item.category}
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">{item.name}</h3>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold whitespace-nowrap ${
                  item.status === 'Connected'
                    ? 'bg-sky-100 text-sky-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.status}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] text-slate-500">
                Last sync: {item.lastSync}
              </span>
              <button
                type="button"
                onClick={() => onTestSync(item.id)}
                className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Ping Endpoint
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 6. FEES VIEW */
/* 6. FEES VIEW */
export const FeesView: React.FC<{
  fees: any[];
  students: StudentProfile[]; 
  onAddFee: (fee: any) => void;
  onMarkPaid: (id: string) => void;
  onRemindAll: () => void;
  onToast: (msg: string) => void;
}> = ({ fees, students, onAddFee, onMarkPaid, onRemindAll, onToast }) => {
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState(''); 

  // NEW: Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 

  // Form State
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [admissionNo, setAdmissionNo] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [routeName, setRouteName] = useState('');
  const [amountInr, setAmountInr] = useState(3500);
  const [dueDate, setDueDate] = useState('2026-12-31');

  // Calculates totals dynamically
  const outstandingBalance = fees.filter(f => f.status !== 'Paid').reduce((sum, f) => sum + f.amountInr, 0);
  const collectedTerm = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amountInr, 0);
  const overdueCount = fees.filter(f => f.status === 'Overdue').length;

  // Filtering Logic
  const filteredFees = fees.filter((fee) => {
    const query = searchQuery.toLowerCase();
    return (
      fee.studentName?.toLowerCase().includes(query) ||
      fee.admissionNo?.toLowerCase().includes(query) ||
      fee.guardianName?.toLowerCase().includes(query) ||
      fee.phone?.includes(query)
    );
  });

  // NEW: Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredFees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredFees.length / itemsPerPage);

  // SMART AUTO-FILL
  const handleStudentSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const studentId = e.target.value;
    setSelectedStudentId(studentId);
    
    const student = students.find(s => s.id === studentId);
    if (student) {
      setAdmissionNo(student.admissionNo);
      setGuardianName(student.guardianName);
      setPhone(student.whatsappNumber);
      setRouteName(student.route !== 'Not Assigned' ? student.route : 'Unassigned');
    }
  };

  const handleCreateFee = (e: React.FormEvent) => {
    e.preventDefault();
    
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const newFee = {
      id: `fee-${Date.now()}`,
      studentName: student.name,
      admissionNo,
      guardianName,
      phone,
      routeName,
      amountInr: Number(amountInr),
      dueDate,
      status: 'Pending',
    };
    
    onAddFee(newFee);
    setIsModalOpen(false);
    
    // Reset form
    setSelectedStudentId('');
    setAdmissionNo('');
    setGuardianName('');
    setPhone('');
    setRouteName('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            BILLING &amp; COLLECTIONS / TERM 02
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Transport Fee Ledger
          </h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* SEARCH BAR */}
          <div className="relative w-full sm:w-64 md:w-72">
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 transition-all"
            />
          </div>

          <button
            type="button"
            onClick={onRemindAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Remind All Overdue</span>
          </button>
          
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            + Add Fee Invoice
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0B111E] text-white rounded-2xl p-5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            OUTSTANDING BALANCE
          </div>
          <div className="font-display font-bold text-3xl mt-1.5 tabular-nums">
            ₹{outstandingBalance.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-amber-400 mt-1">{overdueCount} overdue accounts</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            COLLECTED THIS TERM
          </div>
          <div className="font-display font-bold text-3xl text-slate-900 mt-1.5 tabular-nums">
            ₹{collectedTerm.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-sky-700 mt-1">Database synced</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            TOTAL INVOICES
          </div>
          <div className="font-display font-bold text-3xl text-slate-900 mt-1.5 tabular-nums">
            {fees.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">UPI &amp; Card enabled</div>
        </div>
      </div>  

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 pr-4">STUDENT</th>
              <th className="py-3 px-4">GUARDIAN</th>
              <th className="py-3 px-4">ROUTE</th>
              <th className="py-3 px-4">AMOUNT</th>
              <th className="py-3 px-4">DUE DATE</th>
              <th className="py-3 px-4">STATUS</th>
              <th className="py-3 pl-4 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {/* Map over currentItems for pagination */}
            {currentItems.map((fee) => (
              <tr key={fee.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 pr-4">
                  <div className="font-display font-semibold text-slate-900">{fee.studentName}</div>
                  <div className="font-mono text-[11px] text-slate-500">{fee.admissionNo}</div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="text-slate-800">{fee.guardianName}</div>
                  <div className="font-mono text-[11px] text-slate-500">{fee.phone}</div>
                </td>
                <td className="py-3.5 px-4 text-slate-700">{fee.routeName}</td>
                <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tabular-nums">
                  ₹{fee.amountInr.toLocaleString('en-IN')}
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">{fee.dueDate}</td>
                <td className="py-3.5 px-4">
                  <span className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold ${
                    fee.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' :
                    fee.status === 'Overdue' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {fee.status}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-right">
                  {fee.status !== 'Paid' ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToast(`Sent WhatsApp UPI payment link to ${fee.guardianName}.`)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Remind
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkPaid(fee.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                    </span>
                  )}
                </td>
              </tr>
            ))}
            
            {filteredFees.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                  {searchQuery 
                    ? `No fee records found matching "${searchQuery}"` 
                    : 'No fee records found. Click "+ Add Fee Invoice" to create one.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* PAGINATION CONTROLS */}
        {filteredFees.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 pt-4 border-t border-slate-100 gap-4">
            <div className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-900">{indexOfFirstItem + 1}</span> to <span className="font-semibold text-slate-900">{Math.min(indexOfLastItem, filteredFees.length)}</span> of <span className="font-semibold text-slate-900">{filteredFees.length}</span> entries
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 cursor-pointer"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer ${
                      currentPage === page 
                        ? 'bg-[#0F172A] text-white' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE FEE MODAL (WITH AUTO-FILL) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Create Fee Invoice</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleCreateFee} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student</label>
                <select 
                  value={selectedStudentId} 
                  onChange={handleStudentSelect} 
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs font-medium text-slate-900 outline-none" 
                  required
                >
                  <option value="" disabled>Choose a student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.admissionNo})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Name</label>
                  <input type="text" value={guardianName} readOnly className="w-full px-3 py-2 rounded-lg bg-slate-100 text-xs text-slate-600 outline-none cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input type="text" value={phone} readOnly className="w-full px-3 py-2 rounded-lg bg-slate-100 text-xs text-slate-600 outline-none cursor-not-allowed" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Route Name</label>
                <input type="text" value={routeName} readOnly className="w-full px-3 py-2 rounded-lg bg-slate-100 text-xs text-slate-600 outline-none cursor-not-allowed" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (₹)</label>
                  <input type="number" value={amountInr} onChange={(e) => setAmountInr(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs outline-none" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs outline-none" required />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer">Generate Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* 7. REPORTS VIEW */
/* 7. REPORTS VIEW */
export const ReportsView: React.FC<{
  summary: any;
  vehicles: any[]; 
  onToast: (msg: string) => void;
}> = ({ summary, vehicles = [], onToast }) => {
  
  const [selectedBus, setSelectedBus] = useState<string>('all');
  const [localSummary, setLocalSummary] = useState<any>(summary);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    // If 'all' is selected, just use the summary passed from App.tsx
    if (selectedBus === 'all') {
      setLocalSummary(summary); 
      setIsFetching(false);
      return;
    }

    // Otherwise, fetch from backend
    setIsFetching(true);
    console.log("Fetching reports for bus ID:", selectedBus);

    getReportsSummary(selectedBus)
      .then((data: any) => {
        console.log("Data received from backend:", data); 
        setLocalSummary(data); 
        setIsFetching(false);
      })
      .catch((err) => {
        console.error("Error fetching bus report:", err); 
        onToast("Failed to load bus-specific report");
        setIsFetching(false);
      });
  }, [selectedBus, summary, onToast]);

  // If the summary hasn't loaded yet, show a loading state
  if (!localSummary) {
    return <div className="p-10 text-center text-slate-500">Calculating analytics from database...</div>;
  }

  const reports = [
    {
      title: 'Fee Collection Rate',
      metric: `${localSummary.feeCollectionRate}%`,
      detail: `₹${localSummary.totalCollected?.toLocaleString('en-IN')} collected out of ₹${localSummary.totalBilled?.toLocaleString('en-IN')} billed`,
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      title: 'Trip Punctuality',
      metric: `${localSummary.punctualityRate}%`,
      detail: `On-time dispatch performance across ${localSummary.totalTrips} scheduled trips`,
      icon: <Clock className="w-5 h-5" />,
    },
    {
      title: 'Fleet Compliance Audit',
      metric: `${localSummary.complianceRate}%`,
      detail: `Valid RTO documents (Insurance, Fitness, Permit) across ${localSummary.totalVehicles} vehicles`,
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      title: 'Student Attendance Rate',
      metric: `${localSummary.attendanceRate}%`,
      detail: 'Calculated from today\'s active RFID boarding scans',
      icon: <Activity className="w-5 h-5" />,
    },
  ];

  const exportReport = (title: string) => {
    const csv = `Report,Generated,Value,Details\n"${title}","${new Date().toISOString()}","${reports.find(r => r.title === title)?.metric}","${reports.find(r => r.title === title)?.detail}"`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Downloaded "${title}" report CSV.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            COMPLIANCE &amp; ANALYTICS
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1 flex items-center gap-3">
            Fleet Reports &amp; Audits
            {isFetching && (
              <span className="text-sm font-medium text-amber-500 animate-pulse bg-amber-50 px-2 py-1 rounded-md">
                Updating...
              </span>
            )}
          </h1>
        </div>

        {/* Filter by Vehicle Dropdown */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Filter by Vehicle:</label>
          <select
            value={selectedBus}
            onChange={(e) => setSelectedBus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 outline-none cursor-pointer"
          >
            <option value="all">All Buses (Fleet)</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.regNo} {v.type ? `(${v.type})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((rep) => (
          <div
            key={rep.title}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FB] text-slate-800 flex items-center justify-center">
                {rep.icon}
              </div>
              <span className="font-display font-bold text-2xl text-slate-900 tabular-nums">
                {rep.metric}
              </span>
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-slate-900">{rep.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{rep.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => exportReport(rep.title)}
              className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV Report</span>
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-slate-900">
              Board Transport Compliance Dossier
            </div>
            <div className="text-xs text-slate-500">
              Includes Parivahan RTO logs, RFID boarding totals, and fee collection summary.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => exportReport('Board Compliance Dossier')}
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          Generate Full Pack
        </button>
      </div>
    </div>
  );
};