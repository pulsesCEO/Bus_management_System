import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { StaffMember } from '../types';
import { BengaluruMap } from './BengaluruMap';

interface DriversViewProps {
  staff: StaffMember[];
  onAddStaff: (member: StaffMember) => void;
  onToast: (msg: string) => void;
}

export const DriversView: React.FC<DriversViewProps> = ({
  staff,
  onAddStaff,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [roleTab, setRoleTab] = useState<'All Roles' | 'Driver' | 'Attendant'>('All Roles');
  const [expiringOnly, setExpiringOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(staff[1]?.id || staff[0]?.id);
  const [inspectorVisible, setInspectorVisible] = useState(true);
  const [page, setPage] = useState(1);

  const [docPreviewMember, setDocPreviewMember] = useState<StaffMember | null>(null);
  const [waModalMember, setWaModalMember] = useState<StaffMember | null>(null);
  const [waMessage, setWaMessage] = useState(
    'Please acknowledge morning shift route check-in and confirm breathalyzer log.'
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'Driver' | 'Attendant'>('Driver');
  const [newPhone, setNewPhone] = useState('+91 98450 ');
  const [newUnit, setNewUnit] = useState('Bus #08');

  const filtered = staff.filter((m) => {
    const matchRole = roleTab === 'All Roles' || m.role === roleTab;
    const matchExp = !expiringOnly || m.licenseStatus === 'Expiring';
    const q = query.toLowerCase();
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.staffCode.toLowerCase().includes(q) ||
      m.licenseNumber.toLowerCase().includes(q);
    return matchRole && matchExp && matchQ;
  });

  const activeMember = staff.find((m) => m.id === selectedId) || staff[0];

  const handleExportCsv = () => {
    const header = 'Staff Code,Name,Role,Phone,Assigned Unit,Route,License\n';
    const rows = filtered
      .map(
        (m) =>
          `"${m.staffCode}","${m.name}","${m.role}","${m.phone}","${m.assignedUnit}","${m.assignedRoute}","${m.licenseNumber}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oakridge-staff-registry.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Exported staff registry CSV.');
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const initials = newName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const created: StaffMember = {
      id: `stf-${Date.now()}`,
      staffCode:
        newRole === 'Driver'
          ? `DRV-${Math.floor(115 + Math.random() * 80)}`
          : `ATT-${Math.floor(205 + Math.random() * 80)}`,
      name: newName.trim(),
      role: newRole,
      phone: newPhone.trim(),
      kinLabel: 'Kin: Primary Emergency Contact',
      assignedUnit: newUnit,
      assignedRoute: 'R-06 · Indiranagar',
      busReg: 'KA-01-SB-4031',
      badgeNumber: `Badge #KA-${Math.floor(5000 + Math.random() * 4000)}`,
      licenseNumber: `DL-04202100${Math.floor(100 + Math.random() * 899)}`,
      licenseExpiryDays: 365,
      licenseStatus: 'Valid',
      docFileName: 'VERIFIED_CREDENTIALS.pdf',
      docLocation: 'Indiranagar · 1.2 MB',
      policeBackground: 'Clean Record',
      eyeFitness: '6/6 Standard',
      substanceScreening: 'Passed (Feb 2026)',
      experience: '8 Yrs Transit',
      liveSpeedKmh: 0,
      headingNote: 'Depot Standby',
      avatarBg: '#0F172A',
      initials: initials || 'ST',
    };
    onAddStaff(created);
    setSelectedId(created.id);
    setAddModalOpen(false);
    setNewName('');
    onToast(`Added ${created.name} (${created.staffCode}) to staff registry.`);
  };

  return (
    <div className="space-y-5">
      {/* Header & Top Action Strip */}
      <div className="space-y-3">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            FLEET OPERATIONS &gt; <span className="text-slate-700">STAFF REGISTRY</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900">
              Drivers &amp; Attendants Master
            </h1>
            <span className="px-2.5 py-1 rounded-md bg-[#E6EEF9] font-mono text-[10px] font-bold tracking-wider text-slate-700 uppercase">
              OAKRIDGE TRANSPORT DEPOT
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Staff CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onToast('Bulk import template validated. Ready for CSV drop.')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk Import</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Driver / Attendant</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              TOTAL ACTIVE STAFF
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EFF4FB] text-slate-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] text-slate-900 tabular-nums">
              {staff.length + 22}
            </span>
            <span className="text-xs text-slate-500">personnel</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            <strong className="text-slate-900">22</strong> Drivers ·{' '}
            <strong className="text-slate-900">6</strong> Attendants
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              VERIFIED &amp; ON-DUTY
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] text-slate-900 tabular-nums">
              18
            </span>
            <span className="text-xs text-slate-500">on route</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
            <span>Morning Shift Active</span>
            <strong className="text-slate-900 tabular-nums">64% Utilization</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              LICENSE / MEDICAL ALERTS
            </span>
            <span className="w-7 h-7 rounded-lg bg-amber-100/80 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] text-slate-900 tabular-nums">
              3
            </span>
            <span className="text-xs text-slate-500">expiring soon</span>
          </div>
          <div className="mt-2 text-xs text-amber-700 font-medium">
            Requires renewal within 30 days
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              WHATSAPP SOS TELEMATICS
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EFF4FB] text-slate-700 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display font-bold text-[26px] text-slate-900 tabular-nums">
              100%
            </span>
            <span className="text-xs text-slate-500">connected</span>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            All 28 linked for emergency broadcast
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[230px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Driver name, staff ID, license..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/70 text-xs text-slate-800 outline-none focus:border-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9]">
            {(
              [
                { id: 'All Roles', label: 'All Roles' },
                { id: 'Driver', label: 'Drivers (22)' },
                { id: 'Attendant', label: 'Attendants (6)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRoleTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  roleTab === t.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpiringOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              expiringOnly
                ? 'bg-amber-400 text-slate-950'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Expiring Docs (3)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRoleTab('All Roles');
              setExpiringOnly(false);
            }}
            title="Reset filters"
            className="p-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split: Staff Table + Right Active Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Staff Directory Table */}
        <div
          className={`${
            inspectorVisible ? 'xl:col-span-8' : 'xl:col-span-12'
          } bg-white rounded-2xl border border-slate-200/80 p-5`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-3">STAFF MEMBER</th>
                  <th className="py-3 px-3">CONTACT INFO</th>
                  <th className="py-3 px-3">ASSIGNED UNIT</th>
                  <th className="py-3 pl-3">LICENSE / COMPLIANCE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((m) => {
                  const isSelected = activeMember?.id === m.id;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => {
                        setSelectedId(m.id);
                        setInspectorVisible(true);
                      }}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F4F7FC]' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <div
                            style={{ backgroundColor: m.avatarBg }}
                            className="w-9 h-9 rounded-full text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                          >
                            {m.initials}
                          </div>
                          <div>
                            <div className="font-display font-bold text-slate-900">{m.name}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono text-[10px] text-slate-500">
                                {m.staffCode}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold ${
                                  m.role === 'Driver'
                                    ? 'bg-[#0F172A] text-white'
                                    : 'bg-amber-400 text-slate-950'
                                }`}
                              >
                                {m.role}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5 font-mono text-slate-800 tabular-nums">
                          <span>{m.phone}</span>
                          <MessageSquare className="w-3 h-3 text-amber-500 shrink-0" />
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{m.kinLabel}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-display font-semibold text-slate-900">
                          {m.assignedUnit}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{m.assignedRoute}</div>
                      </td>

                      <td className="py-3.5 pl-3">
                        <div className="font-mono text-slate-800 font-semibold">
                          {m.licenseNumber}
                        </div>
                        <span
                          className={`inline-flex mt-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                            m.licenseStatus === 'Expiring'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          {m.licenseStatus === 'Expiring'
                            ? `Expires in ${m.licenseExpiryDays}d`
                            : m.licenseStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{filtered.length}</strong> of{' '}
              <strong className="text-slate-800">28</strong> staff members across{' '}
              <strong className="text-slate-800">18</strong> operational routes
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                Prev
              </button>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold cursor-pointer ${
                    page === n
                      ? 'bg-[#0F172A] text-white'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(3, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right: Active Staff Inspector */}
        {inspectorVisible && activeMember && (
          <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-700">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>ACTIVE INSPECTOR</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToast(`Opened profile editor for ${activeMember.name}`)}
                  className="p-1.5 rounded-lg bg-[#F4F7FC] text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorVisible(false)}
                  className="p-1.5 rounded-lg bg-[#F4F7FC] text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Staff Profile Header */}
            <div className="flex items-start gap-3.5">
              <div
                style={{ backgroundColor: activeMember.avatarBg }}
                className="w-12 h-12 rounded-xl text-white font-display font-bold text-base flex items-center justify-center shrink-0"
              >
                {activeMember.initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-lg text-slate-900 truncate">
                    {activeMember.name}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-[#0F172A] text-white font-mono text-[10px] font-semibold">
                    {activeMember.role}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                  ID: {activeMember.staffCode} · {activeMember.badgeNumber}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {activeMember.assignedUnit} ({activeMember.busReg}) · {activeMember.assignedRoute}
                </div>
              </div>
            </div>

            {/* License Alert Box */}
            {activeMember.licenseStatus === 'Expiring' ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3.5 flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Driver License Renewal Due
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    License expires in <strong>{activeMember.licenseExpiryDays} days</strong>.
                    Commercial transport endorsement must be submitted to avoid route pause.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-sky-50 border border-sky-200/70 p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    All Compliance Records Active
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    RTO commercial endorsement valid for {activeMember.licenseExpiryDays} days.
                  </p>
                </div>
              </div>
            )}

            {/* Digital Locker Archive */}
            <div className="rounded-xl bg-[#F4F7FC] border border-slate-200/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  DIGITAL LOCKER ARCHIVE
                </span>
                <button
                  type="button"
                  onClick={() => setDocPreviewMember(activeMember)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-900 hover:underline cursor-pointer"
                >
                  <span>View Original</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
              <div className="bg-white rounded-lg border border-slate-200/80 p-2.5 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EFF4FB] text-slate-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-slate-900 truncate">
                    {activeMember.docFileName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Verified by RTO · {activeMember.docLocation}
                  </div>
                </div>
              </div>
            </div>

            {/* 2x2 Verification Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#F4F7FC] p-3">
                <div className="text-[10px] text-slate-500">Police Background</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  <span>{activeMember.policeBackground}</span>
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F7FC] p-3">
                <div className="text-[10px] text-slate-500">Annual Eye Fitness</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Eye className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  <span>{activeMember.eyeFitness}</span>
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F7FC] p-3">
                <div className="text-[10px] text-slate-500">Substance Screening</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  <span>{activeMember.substanceScreening}</span>
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F7FC] p-3">
                <div className="text-[10px] text-slate-500">Experience</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Award className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  <span>{activeMember.experience}</span>
                </div>
              </div>
            </div>

            {/* Live Telematics Feed Mini Map */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Live Telematics Feed</span>
                <span className="font-mono font-bold text-amber-700 tabular-nums">
                  Speed: {activeMember.liveSpeedKmh} km/h
                </span>
              </div>
              <BengaluruMap
                mode="mini"
                miniCaption={activeMember.headingNote}
                className="h-[130px]"
              />
            </div>

            {/* Action Footer Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => setWaModalMember(activeMember)}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Direct WhatsApp Dispatch</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onToast(`Initiated call to ${activeMember.kinLabel} (${activeMember.phone})`)
                  }
                  className="py-2 px-3 rounded-xl bg-[#F4F7FC] hover:bg-slate-200/70 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Kin</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToast(`Opened relief driver assignment for ${activeMember.assignedUnit}.`)
                  }
                  className="py-2 px-3 rounded-xl bg-[#F4F7FC] hover:bg-slate-200/70 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Assign Sub</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Departmental Protocol Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start gap-4">
        <div className="w-9 h-9 rounded-xl bg-[#EFF4FB] text-slate-700 flex items-center justify-center shrink-0">
          <Briefcase className="w-4 h-4" />
        </div>
        <div className="space-y-1.5">
          <div className="font-display font-bold text-sm text-slate-900">
            Departmental Transport Protocol 2025
          </div>
          <p className="text-xs text-slate-500">
            Daily breathalyzer check-ins are logged electronically via mobile kiosk prior to route
            commencement.
          </p>
          <div className="font-mono text-xs text-slate-600 pt-1">
            Auto-sync with Parivahan RTO API:{' '}
            <strong className="text-slate-900">Active</strong> · Last full sync: 14 mins ago
          </div>
        </div>
      </div>

      {/* Digital Locker Document Preview Modal */}
      {docPreviewMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase text-amber-400">
                  DIGITAL LOCKER VERIFICATION
                </div>
                <h3 className="font-display font-bold text-base">
                  {docPreviewMember.docFileName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDocPreviewMember(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-[#F4F7FC] border border-slate-200 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Holder Name</span>
                  <span className="font-bold text-slate-900">{docPreviewMember.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">License / Badge</span>
                  <span className="font-mono font-bold text-slate-900">
                    {docPreviewMember.licenseNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Issuing Authority</span>
                  <span className="text-slate-800">Karnataka Parivahan RTO</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Verification Status</span>
                  <span className="text-emerald-700 font-semibold">Cryptographically Signed</span>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDocPreviewMember(null)}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Direct WhatsApp Dispatch Modal */}
      {waModalMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                WhatsApp Dispatch → {waModalMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setWaModalMember(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="font-mono text-xs text-slate-600">
                To: {waModalMember.phone} ({waModalMember.assignedUnit})
              </div>
              <textarea
                rows={3}
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF4FB] text-sm text-slate-900 outline-none resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWaModalMember(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToast(`WhatsApp dispatch sent to ${waModalMember.name}.`);
                    setWaModalMember(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Send Dispatch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Driver / Attendant Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Register Driver / Attendant</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Karthik Gowda"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-sm text-slate-900 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as 'Driver' | 'Attendant')}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs font-medium text-slate-900 outline-none"
                  >
                    <option value="Driver">Driver</option>
                    <option value="Attendant">Attendant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Unit
                  </label>
                  <input
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile / WhatsApp Number
                </label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF4FB] font-mono text-xs text-slate-900 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
