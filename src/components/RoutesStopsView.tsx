import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bus,
  GripVertical,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { RouteStop, TransitRoute } from '../types';
import { BengaluruMap } from './BengaluruMap';

interface RoutesStopsViewProps {
  routes: TransitRoute[];
  onUpdateRoute: (route: TransitRoute) => void;
  onAddRoute: (route: TransitRoute) => void;
  onDeleteRoute: (id: string) => void;
  onToast: (msg: string) => void;
}

export const RoutesStopsView: React.FC<RoutesStopsViewProps> = ({
  routes,
  onUpdateRoute,
  onAddRoute,
  onDeleteRoute,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<'All Routes' | 'Both' | 'Morning' | 'Evening'>(
    'All Routes'
  );
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || 'rt-14');
  const [draggedStopId, setDraggedStopId] = useState<string | null>(null);

  // --- Create Route States ---
  const [createOpen, setCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState('RT-22');
  const [newName, setNewName] = useState('');
  const [newBus, setNewBus] = useState('BUS-16');
  const [newDriver, setNewDriver] = useState('');
  const [newShift, setNewShift] = useState<'Both' | 'Morning' | 'Evening'>('Both');
  
  // Dynamic Location States for Create Route
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');
  const [searchRouteLocation, setSearchRouteLocation] = useState('');

  // --- Add Stop States ---
  const [addStopOpen, setAddStopOpen] = useState(false);
  const [stopName, setStopName] = useState('');
  const [stopLandmark, setStopLandmark] = useState('');
  const [stopTime, setStopTime] = useState('07:42 AM');
  const [stopGeofence, setStopGeofence] = useState(150);
  const [stopStudents, setStopStudents] = useState(4);

  // Dynamic Location States for Add Stop
  const [stopLat, setStopLat] = useState('');
  const [stopLng, setStopLng] = useState('');
  const [searchStopLocation, setSearchStopLocation] = useState('');

  const selectedRoute =
    routes.find((r) => r.id === selectedRouteId) || routes[0];

  const filteredRoutes = routes.filter((r) => {
    const matchesShift = shiftFilter === 'All Routes' || r.shift === shiftFilter;
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      r.code.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.driverName.toLowerCase().includes(q) ||
      r.busCode.toLowerCase().includes(q);
    return matchesShift && matchesQuery;
  });

  // --- OpenStreetMap Search Functions ---
  const searchLocationAPI = async (searchStr: string, setLat: Function, setLng: Function) => {
    if (!searchStr.trim()) return;
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchStr)}`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        setLat(data[0].lat);
        setLng(data[0].lon);
        onToast(`Found: ${data[0].display_name.split(',')[0]}`);
      } else {
        onToast("Location not found. Try a different search.");
      }
    } catch (error) {
      console.error(error);
      onToast("Error searching for location.");
    }
  };

  const getCurrentLocation = (setLat: Function, setLng: Function) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude.toString());
          setLng(pos.coords.longitude.toString());
          onToast("GPS Location filled successfully");
        },
        (err) => onToast("Could not get GPS location. Check browser permissions.")
      );
    } else {
      onToast("Geolocation is not supported by this browser.");
    }
  };

  // --- Handlers ---
  const reorderStops = (fromIndex: number, toIndex: number) => {
    if (!selectedRoute || toIndex < 0 || toIndex >= selectedRoute.stops.length) return;
    const updated = [...selectedRoute.stops];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    const renumbered = updated.map((st, idx) => ({
      ...st,
      order: idx + 1,
    }));
    onUpdateRoute({ ...selectedRoute, stops: renumbered });
    onToast(`Reordered stops on ${selectedRoute.code}. Auto-sync updated.`);
  };

  const handleDeleteStop = (stopId: string) => {
    if (!selectedRoute) return;
    const remaining = selectedRoute.stops
      .filter((s) => s.id !== stopId)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    onUpdateRoute({ ...selectedRoute, stops: remaining });
    onToast('Stop removed from route sequence.');
  };

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLat || !newLng) {
      onToast("Please provide a route name and valid coordinates.");
      return;
    }
    
    const created: TransitRoute = {
      id: `rt-${Date.now()}`,
      code: newCode.trim() || 'RT-25',
      name: newName.trim(),
      shift: newShift,
      busCode: newBus.trim() || 'BUS-09',
      driverName: newDriver.trim() || 'Assigned Crew',
      enrolledSeats: 12,
      totalSeats: 36,
      distanceKm: 15.6,
      estMinutes: 36,
      autoSync: true,
      stops: [
        {
          id: `st-${Date.now()}-1`,
          order: 1,
          name: `${newName.trim()} Origin Bay`,
          landmark: 'Main Gate',
          pickupTime: '07:10 AM',
          geofenceMeters: 150,
          studentCount: 12,
          lat: Number(newLat), 
          lng: Number(newLng),
        },
        {
          id: `st-${Date.now()}-2`,
          order: 2,
          name: 'Terminal Bay',
          landmark: 'Main Gate',
          pickupTime: '07:46 AM',
          geofenceMeters: 250,
          studentCount: 0,
          isTerminal: true,
          // Adds a tiny offset so the pins don't overlap exactly
          lat: Number(newLat) + 0.005,
          lng: Number(newLng) + 0.005,
        },
      ],
    };
    onAddRoute(created);
    setSelectedRouteId(created.id);
    setCreateOpen(false);
    setNewName('');
    setNewLat('');
    setNewLng('');
    setSearchRouteLocation('');
    onToast(`Created ${created.code} - ${created.name}`);
  };

  const handleAddStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoute || !stopName.trim() || !stopLat || !stopLng) {
      onToast("Please provide a stop name and valid coordinates.");
      return;
    }
    
    const newStop: RouteStop = {
      id: `stop-${Date.now()}`,
      order: selectedRoute.stops.length + 1,
      name: stopName.trim(),
      landmark: stopLandmark.trim() || 'Main Road Layby',
      pickupTime: stopTime,
      geofenceMeters: stopGeofence,
      studentCount: stopStudents,
      lat: Number(stopLat), 
      lng: Number(stopLng), 
    };
    
    onUpdateRoute({
      ...selectedRoute,
      stops: [...selectedRoute.stops, newStop],
    });
    
    setAddStopOpen(false);
    setStopName('');
    setStopLandmark('');
    setStopLat('');
    setStopLng('');
    setSearchStopLocation('');
    onToast(`Added stop "${newStop.name}" to ${selectedRoute.code}`);
  };

  const totalStops = routes.reduce((acc, r) => acc + (r.stops?.length || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 text-xs">
            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-mono text-[10px] font-bold tracking-wider uppercase">
              TRANSIT NETWORK
            </span>
            <span className="font-mono text-slate-600 tabular-nums">
              {routes.length} Active Routes · {totalStops} Stops
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Routes &amp; Stops Master
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-xs font-semibold text-white shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Route</span>
        </button>
      </div>

      {/* 2-Column Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Route Selector Sidebar Card (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search route code, name, driver..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F4F7FC] border border-slate-200/70 text-xs text-slate-800 outline-none focus:border-slate-400"
            />
          </div>

          {/* Shift Filter Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['All Routes', 'Both', 'Morning', 'Evening'] as const).map((tab) => {
              const active = shiftFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setShiftFilter(tab)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-[#F1F5F9] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Route Cards */}
          <div className="space-y-2.5">
            {filteredRoutes.map((rt) => {
              const isSelected = selectedRoute?.id === rt.id;
              const pct = Math.min(100, Math.round((rt.enrolledSeats / rt.totalSeats) * 100));
              return (
                <div
                  key={rt.id}
                  onClick={() => setSelectedRouteId(rt.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedRouteId(rt.id);
                  }}
                  className={`rounded-xl p-3.5 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-slate-900 shadow-sm ring-1 ring-slate-900/10'
                      : 'bg-[#F8FAFC] border-slate-200/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {rt.code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          rt.shift === 'Morning'
                            ? 'bg-amber-100 text-amber-800'
                            : rt.shift === 'Evening'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {rt.shift}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1.5 text-slate-400"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRouteId(rt.id);
                          onToast(`Editing ${rt.code} stops below.`);
                        }}
                        aria-label={`Edit ${rt.code}`}
                        className="p-1 rounded hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteRoute(rt.id);
                          onToast(`Deleted ${rt.code}`);
                        }}
                        aria-label={`Delete ${rt.code}`}
                        className="p-1 rounded hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="font-display font-bold text-sm text-slate-900 mt-2">
                    {rt.name}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Bus className="w-3 h-3 text-slate-400" />
                      <span>
                        {rt.busCode} · {rt.driverName}
                      </span>
                    </span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {rt.enrolledSeats}/{rt.totalSeats} seats
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct > 90
                          ? 'bg-rose-600'
                          : isSelected
                          ? 'bg-amber-400'
                          : 'bg-[#0F172A]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Route Corridor & Stop Sequence (8 cols) */}
        {selectedRoute && (
          <div className="lg:col-span-8 space-y-5">
            {/* Top Route Header & Corridor Map */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-bold uppercase tracking-wider">
                      ACTIVE ROUTE
                    </span>
                    <span className="font-mono text-slate-500">
                      {selectedRoute.busCode} · {selectedRoute.driverName} ·{' '}
                      {selectedRoute.enrolledSeats}/{selectedRoute.totalSeats} Students
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-slate-900 mt-1.5">
                    Route #{selectedRoute.code.replace('RT-', '')} - {selectedRoute.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setAddStopOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>+ Add Stop</span>
                </button>
              </div>

              <BengaluruMap
                mode="route"
                routeStops={selectedRoute.stops}
                corridorLabel={`${selectedRoute.distanceKm} km Corridor · Est. ${selectedRoute.estMinutes} mins`}
                stopsCountLabel={`${selectedRoute.stops.length} Geofenced Stops`}
                className="h-[195px]"
              />
            </div>

            {/* Stop Sequence Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Stop Sequence
                  </h3>
                  <span className="text-xs text-slate-500">
                    Drag rows to reorder pickup sequence
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateRoute({ ...selectedRoute, autoSync: !selectedRoute.autoSync });
                    onToast(
                      `Auto-Sync ${!selectedRoute.autoSync ? 'enabled' : 'paused'} for ${
                        selectedRoute.code
                      }`
                    );
                  }}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                    selectedRoute.autoSync
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {selectedRoute.autoSync ? 'Auto-Sync Enabled' : 'Manual Sync'}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-3">ORDER</th>
                      <th className="py-2.5 px-3">STOP NAME</th>
                      <th className="py-2.5 px-3">LANDMARK</th>
                      <th className="py-2.5 px-3">PICKUP</th>
                      <th className="py-2.5 px-3">GEOFENCE</th>
                      <th className="py-2.5 px-3">STUDENTS</th>
                      <th className="py-2.5 pl-3 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {selectedRoute.stops.map((stop, idx) => (
                      <tr
                        key={stop.id}
                        draggable
                        onDragStart={() => setDraggedStopId(stop.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (!draggedStopId || draggedStopId === stop.id) return;
                          const fromIdx = selectedRoute.stops.findIndex(
                            (s) => s.id === draggedStopId
                          );
                          if (fromIdx !== -1) reorderStops(fromIdx, idx);
                          setDraggedStopId(null);
                        }}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 pr-3">
                          <div className="flex items-center gap-2">
                            <GripVertical className="w-3.5 h-3.5 text-slate-400 cursor-grab" />
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-bold ${
                                stop.isTerminal
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-[#0F172A] text-white'
                              }`}
                            >
                              {stop.order}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-display font-semibold text-slate-900">
                          {stop.name}
                        </td>
                        <td className="py-3.5 px-3 text-slate-500">{stop.landmark}</td>
                        <td className="py-3.5 px-3 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                          {stop.pickupTime}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-600 tabular-nums">
                          {stop.geofenceMeters}m
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold whitespace-nowrap ${
                              stop.isTerminal
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-[#EFF4FB] text-slate-700'
                            }`}
                          >
                            {stop.isTerminal ? 'Terminal' : `${stop.studentCount} Students`}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => reorderStops(idx, idx - 1)}
                              disabled={idx === 0}
                              aria-label="Move stop up"
                              className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => reorderStops(idx, idx + 1)}
                              disabled={idx === selectedRoute.stops.length - 1}
                              aria-label="Move stop down"
                              className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStop(stop.id)}
                              aria-label={`Remove ${stop.name}`}
                              className="p-1 rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Route Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Create New Transit Route</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateRoute} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Route Code
                  </label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Shift</label>
                  <select
                    value={newShift}
                    onChange={(e) =>
                      setNewShift(e.target.value as 'Both' | 'Morning' | 'Evening')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs font-medium text-slate-900 outline-none"
                  >
                    <option value="Both">Both</option>
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Route Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Sarjapur Tech Loop"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-sm text-slate-900 outline-none"
                />
              </div>

              {/* Dynamic Location Input for Route Origin */}
              <div className="p-3 bg-sky-50 border border-sky-100 rounded-xl space-y-3">
                <label className="block text-xs font-bold text-sky-900">
                  Route Origin Location
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchRouteLocation}
                    onChange={(e) => setSearchRouteLocation(e.target.value)}
                    placeholder="Search area (e.g. Kolhapur, Sangli)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => searchLocationAPI(searchRouteLocation, setNewLat, setNewLng)}
                    className="px-3 py-2 bg-sky-600 text-white rounded-lg text-xs font-bold whitespace-nowrap"
                  >
                    Search
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => getCurrentLocation(setNewLat, setNewLng)}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1"
                >
                  📍 Use my current GPS location
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Origin Lat
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Origin Lng
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Bus
                  </label>
                  <input
                    type="text"
                    value={newBus}
                    onChange={(e) => setNewBus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Driver Name
                  </label>
                  <input
                    type="text"
                    value={newDriver}
                    onChange={(e) => setNewDriver(e.target.value)}
                    placeholder="Suresh Nair"
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Stop Modal */}
      {addStopOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                Add Geofenced Stop · {selectedRoute?.code}
              </h3>
              <button
                type="button"
                onClick={() => setAddStopOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStop} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stop Name
                </label>
                <input
                  type="text"
                  value={stopName}
                  onChange={(e) => setStopName(e.target.value)}
                  placeholder="Marathahalli Spice Garden"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-sm text-slate-900 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  value={stopLandmark}
                  onChange={(e) => setStopLandmark(e.target.value)}
                  placeholder="Near Outer Ring Rd Flyover"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-sm text-slate-900 outline-none"
                />
              </div>

              {/* Dynamic Location Input for Stop */}
              <div className="p-3 bg-sky-50 border border-sky-100 rounded-xl space-y-3">
                <label className="block text-xs font-bold text-sky-900">
                  Find Coordinates Automatically
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchStopLocation}
                    onChange={(e) => setSearchStopLocation(e.target.value)}
                    placeholder="Search area (e.g. Sangli)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => searchLocationAPI(searchStopLocation, setStopLat, setStopLng)}
                    className="px-3 py-2 bg-sky-600 text-white rounded-lg text-xs font-bold whitespace-nowrap"
                  >
                    Search
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => getCurrentLocation(setStopLat, setStopLng)}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1"
                >
                  📍 Or use my current GPS location
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={stopLat}
                    onChange={(e) => setStopLat(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={stopLng}
                    onChange={(e) => setStopLng(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="text"
                    value={stopTime}
                    onChange={(e) => setStopTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Geofence (m)
                  </label>
                  <input
                    type="number"
                    value={stopGeofence}
                    onChange={(e) => setStopGeofence(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Students
                  </label>
                  <input
                    type="number"
                    value={stopStudents}
                    onChange={(e) => setStopStudents(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddStopOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Add Stop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};