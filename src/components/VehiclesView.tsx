import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { DocHealth, VehicleRecord } from '../types';

interface VehiclesViewProps {
  vehicles: VehicleRecord[];
  onSaveVehicle: (vehicle: VehicleRecord) => void;
  onToggleMaintenance: (id: string) => void;
  onDeleteVehicle: (id: string) => void;
  onToast: (msg: string) => void;
}

const DOC_CHIP_STYLE: Record<DocHealth, string> = {
  valid: 'bg-sky-100 text-sky-800',
  expiring: 'bg-amber-100 text-amber-800',
  expired: 'bg-rose-100 text-rose-700',
};

export const VehiclesView: React.FC<VehiclesViewProps> = ({
  vehicles,
  onSaveVehicle,
  onToggleMaintenance,
  onDeleteVehicle,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL TYPES' | 'BUS' | 'VAN' | 'MINIBUS'>(
    'ALL TYPES'
  );
  const [statusFilter, setStatusFilter] = useState<'All Statuses' | 'Active' | 'In Maintenance'>(
    'All Statuses'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [regNo, setRegNo] = useState('KA-01-SB-4040');
  const [vehType, setVehType] = useState<'BUS' | 'MINIBUS' | 'VAN'>('BUS');
  const [makeModel, setMakeModel] = useState('Tata Starbus Ultra');
  const [capacity, setCapacity] = useState(42);
  const [imei, setImei] = useState('358901234568400');
  const [assignedRoute, setAssignedRoute] = useState('R-06 Indiranagar');

  const openNew = () => {
    setEditingId(null);
    setRegNo(`KA-01-SB-${Math.floor(4040 + Math.random() * 50)}`);
    setVehType('BUS');
    setMakeModel('Tata Starbus Ultra');
    setCapacity(42);
    setImei(`35890123456${Math.floor(1000 + Math.random() * 8999)}`);
    setAssignedRoute('Unassigned');
    setModalOpen(true);
  };

  const openEdit = (v: VehicleRecord) => {
    setEditingId(v.id);
    setRegNo(v.regNo);
    setVehType(v.type);
    setMakeModel(v.makeModel);
    setCapacity(v.capacity);
    setImei(v.imei);
    setAssignedRoute(v.assignedRoute);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = vehicles.find((v) => v.id === editingId);
    const record: VehicleRecord = {
      id: existing ? existing.id : `veh-${Date.now()}`,
      regNo: regNo.trim(),
      type: vehType,
      makeModel: makeModel.trim(),
      capacity,
      imei: imei.trim(),
      assignedRoute: assignedRoute.trim() || 'Unassigned',
      insuranceStatus: existing ? existing.insuranceStatus : 'valid',
      fitnessStatus: existing ? existing.fitnessStatus : 'valid',
      permitStatus: existing ? existing.permitStatus : 'valid',
      status: existing ? existing.status : 'Active',
      mileageKm: existing ? existing.mileageKm : 1200,
    };
    onSaveVehicle(record);
    setModalOpen(false);
  };

  const filtered = vehicles.filter((v) => {
    const matchType = typeFilter === 'ALL TYPES' || v.type === typeFilter;
    const matchStatus = statusFilter === 'All Statuses' || v.status === statusFilter;
    const q = query.toLowerCase();
    const matchQuery =
      !q ||
      v.regNo.toLowerCase().includes(q) ||
      v.makeModel.toLowerCase().includes(q) ||
      v.imei.toLowerCase().includes(q) ||
      v.assignedRoute.toLowerCase().includes(q);
    return matchType && matchStatus && matchQuery;
  });

  const activeCount = vehicles.filter((v) => v.status === 'Active').length + 14;
  const maintCount = vehicles.filter((v) => v.status === 'In Maintenance').length;
  const expiringCount = vehicles.filter(
    (v) =>
      v.insuranceStatus !== 'valid' ||
      v.fitnessStatus !== 'valid' ||
      v.permitStatus !== 'valid'
  ).length; 

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            FLEET OPERATIONS / <span className="text-sky-700">MASTER REGISTRY</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Vehicles &amp; Fleet Master
          </h1>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-xs font-semibold text-white shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Vehicle</span>
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              TOTAL FLEET
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display font-bold text-2xl text-slate-900 tabular-nums">
                {vehicles.length + 14}
              </span>
              <span className="text-xs text-slate-500">vehicles</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EFF4FB] text-slate-700 flex items-center justify-center">
            <Bus className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              ACTIVE
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display font-bold text-2xl text-slate-900 tabular-nums">
                {activeCount}
              </span>
              <span className="text-xs text-slate-500">on duty</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              IN MAINTENANCE
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display font-bold text-2xl text-slate-900 tabular-nums">
                {maintCount}
              </span>
              <span className="text-xs text-slate-500">in workshop</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              EXPIRING DOCS
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display font-bold text-2xl text-slate-900 tabular-nums">
                {expiringCount}
              </span>
              <span className="text-xs text-slate-500">action needed</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Reg. No, Make & Model, IMEI, or Route..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/70 text-xs text-slate-800 outline-none focus:border-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9]">
            {(['ALL TYPES', 'BUS', 'VAN', 'MINIBUS'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All Statuses' | 'Active' | 'In Maintenance')
            }
            className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-slate-700 outline-none cursor-pointer"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Active">Active</option>
            <option value="In Maintenance">In Maintenance</option>
          </select>
        </div>
      </div>

      {/* Vehicles Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 pr-4">REGISTRATION NO.</th>
              <th className="py-3 px-4">MAKE &amp; MODEL</th>
              <th className="py-3 px-4">SEATING CAPACITY</th>
              <th className="py-3 px-4">GPS DEVICE IMEI</th>
              <th className="py-3 px-4">ASSIGNED ROUTE</th>
              <th className="py-3 px-4">DOCUMENT EXPIRY ALERTS</th>
              <th className="py-3 px-4">STATUS</th>
              <th className="py-3 pl-4 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.map((veh) => (
              <tr key={veh.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 pr-4">
                  <div className="font-mono font-bold text-slate-900 tabular-nums">
                    {veh.regNo}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    {veh.type}
                  </div>
                </td>
                <td className="py-4 px-4 font-display font-medium text-slate-800">
                  {veh.makeModel}
                </td>
                <td className="py-4 px-4">
                  <div className="inline-flex items-center gap-1.5 font-mono text-slate-700 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{veh.capacity}</span>
                  </div>
                </td>
                <td className="py-4 px-4 font-mono text-slate-600 tabular-nums">{veh.imei}</td>
                <td className="py-4 px-4">
                  {veh.assignedRoute === 'Unassigned' ? (
                    <span className="italic text-slate-400">Unassigned</span>
                  ) : (
                    <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#EFF4FB] text-slate-800 font-medium">
                      {veh.assignedRoute}
                    </span>
                  )}
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        DOC_CHIP_STYLE[veh.insuranceStatus]
                      }`}
                    >
                      Insurance
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        DOC_CHIP_STYLE[veh.fitnessStatus]
                      }`}
                    >
                      Fitness
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        DOC_CHIP_STYLE[veh.permitStatus]
                      }`}
                    >
                      Permit
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                      veh.status === 'Active'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        veh.status === 'Active' ? 'bg-sky-600' : 'bg-amber-600'
                      }`}
                    />
                    {veh.status}
                  </span>
                </td>
                <td className="py-4 pl-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(veh)}
                      aria-label={`Edit ${veh.regNo}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMaintenance(veh.id);
                      }}
                      aria-label={`Toggle maintenance for ${veh.regNo}`}
                      title="Toggle Active / In Maintenance"
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteVehicle(veh.id);
                      }}
                      aria-label={`Delete ${veh.regNo}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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

      {/* Add / Edit Vehicle Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                {editingId ? 'Edit Fleet Vehicle' : 'Register New Fleet Vehicle'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registration No.
                  </label>
                  <input
                    type="text"
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={vehType}
                    onChange={(e) =>
                      setVehType(e.target.value as 'BUS' | 'MINIBUS' | 'VAN')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs font-medium text-slate-900 outline-none"
                  >
                    <option value="BUS">BUS</option>
                    <option value="MINIBUS">MINIBUS</option>
                    <option value="VAN">VAN</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Make &amp; Model
                </label>
                <input
                  type="text"
                  value={makeModel}
                  onChange={(e) => setMakeModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-sm text-slate-900 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Seating Capacity
                  </label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Route
                  </label>
                  <input
                    type="text"
                    value={assignedRoute}
                    onChange={(e) => setAssignedRoute(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GPS Device IMEI
                </label>
                <input
                  type="text"
                  value={imei}
                  onChange={(e) => setImei(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};