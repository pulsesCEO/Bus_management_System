import React, { useState } from 'react';
import {
  CheckSquare,
  Download,
  GraduationCap,
  MessageSquare,
  Nfc,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { StudentProfile } from '../types';

interface StudentsViewProps {
  students: StudentProfile[]; 
    routes: any[]; 
  onSaveStudent: (student: StudentProfile) => void;
  onDeleteStudent: (id: string) => void;
  onToast: (msg: string) => void;
}

const ROUTE_CHOICES = [
  'Route 04 - Maple Valley',
  'Route 01 - North Oakridge',
  'Route 07 - Westlake Express',
  'Route 12 - Downtown Loop',
  'Route 14 - Palm Meadows Express',
];

const CLASS_CHOICES = [
  'Grade 4 - A',
  'Grade 5 - B',
  'Grade 6 - A',
  'Grade 7 - A',
  'Grade 8 - B',
  'Grade 9 - C',
];

export const StudentsView: React.FC<StudentsViewProps> = ({
  students, 
    routes,
  onSaveStudent,
  onDeleteStudent,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [routeFilter, setRouteFilter] = useState('All Routes');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(students[0]?.id || null);

  const [formName, setFormName] = useState(students[0]?.name || '');
  const [formAdm, setFormAdm] = useState(students[0]?.admissionNo || '');
  const [formGrade, setFormGrade] = useState(students[0]?.grade || 'Grade 5 - B');
  const [formGuardian, setFormGuardian] = useState(students[0]?.guardianName || '');
  const [formWhatsapp, setFormWhatsapp] = useState(students[0]?.whatsappNumber || '');
  const [formRoute, setFormRoute] = useState(students[0]?.route || ROUTE_CHOICES[0]);
  const [formStop, setFormStop] = useState(students[0]?.pickupStop || '');
  const [formRfid, setFormRfid] = useState(students[0]?.rfidTag || 'RF-9970-K1');

  const openForEdit = (stu: StudentProfile) => {
    setEditingId(stu.id);
    setFormName(stu.name);
    setFormAdm(stu.admissionNo);
    setFormGrade(stu.grade);
    setFormGuardian(stu.guardianName);
    setFormWhatsapp(stu.whatsappNumber);
    setFormRoute(stu.route);
    setFormStop(stu.pickupStop);
    setFormRfid(stu.rfidTag);
    setDrawerOpen(true);
  };

  const openForNew = () => {
    setEditingId(null);
    setFormName('');
    setFormAdm(`ADM-2026-${Math.floor(1000 + Math.random() * 8999)}`);
    setFormGrade('Grade 5 - B');
    setFormGuardian('');
    setFormWhatsapp('+1 (555) ');
    setFormRoute(ROUTE_CHOICES[0]);
    setFormStop('');
    setFormRfid(`RF-${Math.floor(1000 + Math.random() * 8999)}-X1`);
    setDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formGuardian.trim()) {
      onToast('Please enter both student name and guardian name.');
      return;
    }
    const existing = students.find((s) => s.id === editingId);
    const sectionParts = formGrade.replace('Grade ', '');
    const initials = formName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const payload: StudentProfile = {
      id: existing ? existing.id : `stu-${Date.now()}`,
      name: formName.trim(),
      admissionNo: formAdm.trim(),
      grade: formGrade,
      section: sectionParts,
      guardianName: formGuardian.trim(),
      whatsappNumber: formWhatsapp.trim(),
      route: formRoute,
      pickupStop: formStop.trim() || 'Main Gate',
      rfidTag: formRfid.trim(),
      rfidActive: existing ? existing.rfidActive : true,
      whatsappOptIn: existing ? existing.whatsappOptIn : true,
      feeStatus: existing ? existing.feeStatus : 'Paid',
      avatarColor: existing ? existing.avatarColor : '#0F172A',
      initials: initials || 'ST',
      boardingStatus: existing ? existing.boardingStatus : 'Waiting',
    };

    onSaveStudent(payload);
    setDrawerOpen(false);
    onToast(existing ? `Updated ${payload.name}'s profile.` : `Added ${payload.name} to directory.`);
  };

  const filtered = students.filter((s) => {
    const matchesRoute = routeFilter === 'All Routes' || s.route === routeFilter;
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.admissionNo.toLowerCase().includes(q) ||
      s.rfidTag.toLowerCase().includes(q) ||
      s.guardianName.toLowerCase().includes(q);
    return matchesRoute && matchesQuery;
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((s) => s.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    const header = 'Name,Admission No,Class,Guardian,WhatsApp,Route,Stop,RFID,Fee Status\n';
    const rows = filtered
      .map(
        (s) =>
          `"${s.name}","${s.admissionNo}","${s.grade}","${s.guardianName}","${s.whatsappNumber}","${s.route}","${s.pickupStop}","${s.rfidTag}","${s.feeStatus}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students-master.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Student directory CSV downloaded.');
  };

  return (
    <div className="relative space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-mono text-[10px] font-bold tracking-wider uppercase">
              DIRECTORY
            </span>
            <span className="font-mono text-slate-500">/</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {1242 + students.length} Active Profiles
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-900 mt-1">
            Students Master
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage student transport profiles, guardian WhatsApp/SMS contacts, and RFID cards
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openForNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-xs font-semibold text-white shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              TOTAL ENROLLED
            </div>
            <div className="font-display font-bold text-2xl text-slate-900 mt-1 tabular-nums">
              {(1242 + students.length).toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EFF4FB] text-slate-700 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              RFID CARDS ACTIVE
            </div>
            <div className="font-display font-bold text-2xl text-slate-900 mt-1 tabular-nums">
              1,194
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Nfc className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              WHATSAPP OPT-IN
            </div>
            <div className="font-display font-bold text-2xl text-slate-900 mt-1 tabular-nums">
              98.4%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              BULK ACTIONS
            </div>
            <div className="font-display font-bold text-sm text-slate-900 mt-1.5 tabular-nums">
              {selectedIds.length} selected
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onToast(
                selectedIds.length > 0
                  ? `Sent WhatsApp schedule update to ${selectedIds.length} guardians.`
                  : 'Select students in the table to send batch updates.'
              )
            }
            className="w-10 h-10 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center cursor-pointer"
            title="Send batch alert"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Directory Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by student name, Adm #, RFID card, or guardian..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F4F7FC] border border-slate-200/80 text-xs text-slate-800 outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#F4F7FC] border border-slate-200/80 text-xs font-medium text-slate-700 outline-none cursor-pointer"
            >
              <option value="All Routes">All Routes</option>
             {routes.map((r) => (
                  <option key={r.id} value={r.name}> {/* We use name here for the UI */}
                    {r.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-3 w-8">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    aria-label="Select all students"
                    className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer ${
                      selectedIds.length === filtered.length && filtered.length > 0
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selectedIds.length === filtered.length && filtered.length > 0 && (
                      <CheckSquare className="w-3 h-3" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-3">STUDENT</th>
                <th className="py-3 px-3">CLASS</th>
                <th className="py-3 px-3">GUARDIAN &amp; WHATSAPP/SMS</th>
                <th className="py-3 px-3">ASSIGNED ROUTE &amp; STOP</th>
                <th className="py-3 px-3">RFID TAG</th>
                <th className="py-3 px-3">FEES</th>
                <th className="py-3 pl-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((stu) => {
                const checked = selectedIds.includes(stu.id);
                return (
                  <tr
                    key={stu.id}
                    onClick={() => openForEdit(stu)}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                  >
                    <td
                      className="py-3.5 pr-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOne(stu.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        className="w-4 h-4 rounded accent-[#0F172A] cursor-pointer"
                      />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: stu.avatarColor }}
                          className="w-9 h-9 rounded-full text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                        >
                          {stu.initials}
                        </div>
                        <div>
                          <div className="font-display font-semibold text-slate-900">
                            {stu.name}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {stu.admissionNo}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#EFF4FB] font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                        {stu.section}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-800">{stu.guardianName}</div>
                      <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        <MessageSquare className="w-3 h-3 text-sky-600 shrink-0" />
                        <span>{stu.whatsappNumber}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-900">{stu.route}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Stop · {stu.pickupStop}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono text-[11px] text-slate-700">{stu.rfidTag}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                          stu.feeStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : stu.feeStatus === 'Overdue'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {stu.feeStatus}
                      </span>
                    </td>
                    <td
                      className="py-3.5 pl-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openForEdit(stu)}
                          aria-label={`Edit ${stu.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteStudent(stu.id);
                            onToast(`Removed ${stu.name} from active directory.`);
                          }}
                          aria-label={`Delete ${stu.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="tabular-nums">
            Showing <strong className="text-slate-800">1–{filtered.length}</strong> of{' '}
            <strong className="text-slate-800">1,248</strong> students
          </span>
          <button
            type="button"
            onClick={openForNew}
            className="text-xs font-semibold text-slate-800 hover:underline cursor-pointer"
          >
            + Quick Add Profile
          </button>
        </div>
      </div>

      {/* Right Slide-Over Drawer: Add / Edit Student */}
      {drawerOpen && (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-[390px] bg-white shadow-2xl border-l border-slate-200 flex flex-col">
          {/* Dark Drawer Header */}
          <div className="bg-[#0B111E] text-white px-6 py-5 flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400">
                STUDENT PROFILE
              </div>
              <h2 className="font-display font-bold text-xl mt-0.5">Add / Edit Student</h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close drawer"
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                FULL NAME
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  ADMISSION NO
                </label>
                <input
                  type="text"
                  value={formAdm}
                  onChange={(e) => setFormAdm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  CLASS
                </label>
                <select
                  value={formGrade}
                  onChange={(e) => setFormGrade(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#EDF2FA] text-xs font-medium text-slate-900 outline-none cursor-pointer"
                >
                  {CLASS_CHOICES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                GUARDIAN NAME
              </label>
              <input
                type="text"
                value={formGuardian}
                onChange={(e) => setFormGuardian(e.target.value)}
                placeholder="Priya Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                WHATSAPP NUMBER
              </label>
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formWhatsapp}
                  onChange={(e) => setFormWhatsapp(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#EDF2FA] font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                ROUTE
              </label>
              <select
                value={formRoute}
                onChange={(e) => setFormRoute(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] text-xs font-medium text-slate-900 outline-none cursor-pointer"
              >
             {routes.map((r) => (
                  <option key={r.id} value={r.name}> {/* We use name here for the UI */}
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                PICKUP STOP
              </label>
              <input
                type="text"
                value={formStop}
                onChange={(e) => setFormStop(e.target.value)}
                placeholder="Oakwood Park Gate"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                RFID CARD TAG
              </label>
              <input
                type="text"
                value={formRfid}
                onChange={(e) => setFormRfid(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2FA] font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0B111E] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
              >
                Save Student
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
