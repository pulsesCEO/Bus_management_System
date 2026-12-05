import React, { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { DriversView } from './components/DriversView';
import { LoginScreen } from './components/LoginScreen';
import { authFetch, resolveToken, clearToken } from "./client";
import { useVehicles } from './hooks/useVehicles'; 
import { useDrivers } from './hooks/useDrivers'; 
import { useRoutes } from './hooks/useRoutes'; 
import { useLiveTracking } from './hooks/useLiveTracking';
import { useTrips } from './hooks/useTrips'; 
import { useAttendance } from './hooks/useAttendance';
import { useFees } from './hooks/useFees';
import { useReports } from './hooks/useReports'; // <-- Imported

import {
  AttendanceView,
  FeesView,
  IntegrationsView,
  LiveTrackingView,
  NotificationsView,
  ReportsView,
  TripsView,
} from './components/OperationsViews';
import { RoutesStopsView } from './components/RoutesStopsView';
import { Sidebar } from './components/Sidebar';
import { StudentsView } from './components/StudentsView';
import { TopBar } from './components/TopBar';
import { VehiclesView } from './components/VehiclesView';
import {
  INITIAL_ALERTS,
  INITIAL_FEE_LEDGER,
  INITIAL_INTEGRATIONS,
  INITIAL_LIVE_BUSES,
  INITIAL_ROUTES,
  INITIAL_STAFF,
  SCHOOLS,
} from './data/mockData';
import {
  FeeLedgerItem,
  FleetAlert,
  IntegrationItem,
  LiveBus,
  NavSection,
  NotificationLog,
  StaffMember,
  StudentProfile,
  TransitRoute,
  UserRole,
} from './types';

export default function App() {
  // 1. Auth & Layout State
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(resolveToken()));
  const [userRole, setUserRole] = useState<UserRole>('School Admin');
  const [userEmail, setUserEmail] = useState('admin@oakridge.edu');
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [selectedSchool, setSelectedSchool] = useState(SCHOOLS[0]);
  const [globalQuery, setGlobalQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 2. Toast State
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((current) => (current === msg ? null : current));
    }, 3600);
  };

  // 3. Custom Hooks
  const { vehicles, handleSaveVehicle, handleToggleMaintenance, handleDeleteVehicle } = useVehicles(showToast);
  const { drivers, handleSaveDriver, handleDeleteDriver } = useDrivers(showToast);
  const { routes, handleSaveRoute } = useRoutes(showToast); 
  const { trips, handleSaveTrip } = useTrips(showToast);
  const { attendanceLogs, handleMarkAttendance } = useAttendance(showToast); 
  const { fees, handleAddFee, handleMarkPaid } = useFees(showToast);
  const { summary } = useReports(showToast); // <-- Added Reports Hook

  // 4. Other Domain State
  const [buses] = useState<LiveBus[]>(INITIAL_LIVE_BUSES);
  const [alerts, setAlerts] = useState<FleetAlert[]>(INITIAL_ALERTS);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [feeLedger, setFeeLedger] = useState<FeeLedgerItem[]>(INITIAL_FEE_LEDGER);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [dbRoutes, setDbRoutes] = useState<any[]>([]);

  const liveBuses = useLiveTracking(buses);

  // FETCH STUDENTS
  useEffect(() => {
    authFetch("/api/bus/students")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const formattedStudents: StudentProfile[] = data.map((dbStudent: any) => {
          const initials = dbStudent.name
            ? dbStudent.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
            : 'ST';

          return {
            id: String(dbStudent.id),
            name: dbStudent.name || 'Unknown',
            admissionNo: dbStudent.admissionNo || 'N/A',
            grade: dbStudent.standardId ? `Grade ${dbStudent.standardId}` : 'Grade 1',
            section: dbStudent.section || 'A',
            guardianName: dbStudent.guardianName || 'N/A',
            whatsappNumber: dbStudent.whatsappNumber || 'N/A',
            route: dbStudent.routeName || 'Not Assigned',
            pickupStop: dbStudent.pickupStopName || 'Not Assigned',
            rfidTag: dbStudent.rfidTag || '',
            rfidActive: dbStudent.rfidActive ?? true,
            whatsappOptIn: dbStudent.whatsappOptIn ?? true,
            feeStatus: dbStudent.feeStatus || 'Paid',
            boardingStatus: dbStudent.boardingStatus || 'Waiting',
            lastScanTime: dbStudent.lastScanTime || undefined,
            avatarColor: '#0F172A',
            initials: initials,
          };
        });
        setStudents(formattedStudents);
      })
      .catch((error) => {
        console.error("Error fetching students:", error);
        showToast("Error connecting to database. Is Spring Boot running?");
      });
  }, []);

  // FETCH ROUTES
  useEffect(() => {
    authFetch("/api/bus/routes")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setDbRoutes(data))
      .catch((err) => console.error("Error fetching routes", err));
  }, []);

  const handleLogin = (role: UserRole, identifier: string) => {
    if (!resolveToken()) {
      showToast("Please open this app from the School Management app first.");
      return;
    }
    setUserRole(role);
    setUserEmail(identifier);
    setIsAuthenticated(true);
    setActiveNav('dashboard');
    showToast(`Signed in as ${role} (${identifier})`);
  };

  const handleLogout = () => {
    clearToken();
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
  };

  const handleResolveAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    );
    showToast('Incident alert acknowledged and marked resolved.');
  };

  const handleBroadcastAlert = async (
    title: string,
    message: string,
    channel: 'WhatsApp' | 'SMS' | 'Both'
  ) => {
    try {
      await authFetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: 'All Active Route Guardians',
          recipientPhone: 'GROUP_BROADCAST',
          recipientType: 'Group',
          channel: channel === 'SMS' ? 'SMS' : 'WhatsApp',
          message: `${title}: ${message}`,
        }),
      });
      showToast(`Broadcast sent via ${channel} to guardians.`);
    } catch (error) {
      showToast('Failed to send broadcast alert.');
    }
  }; 

  const handleRemindAllFees = async () => {
    try {
      await authFetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: '38 Overdue Fee Guardians',
          recipientPhone: 'OVERDUE_GROUP',
          recipientType: 'Group',
          channel: 'WhatsApp',
          message: 'Term 02 Transport Fee payment reminder with instant UPI link dispatched.',
        }),
      });
      showToast('WhatsApp fee reminders dispatched to overdue accounts.');
    } catch (error) {
      showToast('Failed to dispatch fee reminders.');
    }
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] flex">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          selectedSchool={selectedSchool}
          onChangeSchool={(s) => {
            setSelectedSchool(s);
            showToast(`Switched workspace to ${s}`);
          }}
          globalQuery={globalQuery}
          onChangeGlobalQuery={setGlobalQuery}
          alerts={alerts}
          userRole={userRole}
          userEmail={userEmail}
          onSelectNav={(nav) => {
            setActiveNav(nav);
            setGlobalQuery('');
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={handleLogout}
        />

        {/* Compact Page Strip for Narrow Previews (<768px) */}
        <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'live-tracking', label: 'Live Tracking' },
              { id: 'students', label: 'Students' },
              { id: 'routes-stops', label: 'Routes & Stops' },
              { id: 'vehicles', label: 'Vehicles' },
              { id: 'drivers', label: 'Drivers' },
              { id: 'trips', label: 'Trips' },
              { id: 'attendance', label: 'Attendance' },
              { id: 'notifications', label: 'Notifications' },
              { id: 'integrations', label: 'Integrations' },
              { id: 'fees', label: 'Fees' },
              { id: 'reports', label: 'Reports' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveNav(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === tab.id
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-[#F1F5F9] text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-amber-100 text-amber-900 cursor-pointer"
          >
            Login Screen
          </button>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {activeNav === 'dashboard' && (
            <DashboardView
              buses={buses}
              alerts={alerts}
              onResolveAlert={handleResolveAlert}
              onBroadcastAlert={handleBroadcastAlert}
              onRemindAllFees={handleRemindAllFees}
              onNavigate={setActiveNav}
              onToast={showToast}
            />
          )}

          {activeNav === 'students' && (
            <StudentsView
              students={students}
              routes={dbRoutes}
              onSaveStudent={(stu) => {
                setStudents((prev) => {
                  const exists = prev.some((s) => s.id === stu.id);
                  return exists
                    ? prev.map((s) => (s.id === stu.id ? stu : s))
                    : [stu, ...prev];
                });

                authFetch(`/api/bus/students/${stu.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    section: stu.section,
                    rfidTag: stu.rfidTag,
                  }),
                })
                  .then((res) => {
                    if (res.ok) showToast("Student saved to database!");
                    else if (res.status === 404)
                      showToast("Student not in your school (blocked)");
                    else showToast(`Save failed: HTTP ${res.status}`);
                  })
                  .catch((err) => console.error("Failed to save", err));
              }}
              onDeleteStudent={(id) =>
                setStudents((prev) => prev.filter((s) => s.id !== id))
              }
              onToast={showToast}
            />
          )}

          {activeNav === 'routes-stops' && (
            <RoutesStopsView
              routes={routes} 
              onUpdateRoute={handleSaveRoute} 
              onAddRoute={handleSaveRoute} 
              onDeleteRoute={(id) => {
                // You can implement delete logic here later
              }}
              onToast={showToast}
            />
          )}

          {activeNav === 'vehicles' && (
            <VehiclesView
              vehicles={vehicles}
              onSaveVehicle={handleSaveVehicle}
              onToggleMaintenance={handleToggleMaintenance}
              onDeleteVehicle={handleDeleteVehicle}
              onToast={showToast}
            />
          )}

          {activeNav === 'drivers' && (
            <DriversView
              staff={drivers}
              onAddStaff={(member: StaffMember) => {
                const driverData = {
                  id: member.id,
                  name: member.name,
                  phone: member.phone,
                  licenseNo: member.licenseNumber,
                  assignedVehicle: member.assignedUnit,
                  status: 'Active',
                };
                handleSaveDriver(driverData);
              }}
              onToast={showToast}
            />
          )}

          {activeNav === 'live-tracking' && (
            <LiveTrackingView 
              buses={buses}
              routes={routes} 
              onToast={showToast} 
            />
          )}

          {activeNav === 'trips' && (
             <TripsView 
              trips={trips} 
              vehicles={vehicles} 
              drivers={drivers}   
              routes={routes}     
              onSaveTrip={handleSaveTrip} 
              onToast={showToast} 
            />
           )}  

          {activeNav === 'attendance' && (
            <AttendanceView
              students={students}
              attendanceLogs={attendanceLogs} 
              onToggleBoarding={(id, status) => {
                const student = students.find((s) => s.id === id);
                if (student) {
                  handleMarkAttendance(id, student.name, status);
                }
              }}
              onToast={showToast}
            />
          )}  

          {activeNav === 'notifications' && (
            <NotificationsView onToast={showToast} />
          )}
          
          {activeNav === 'integrations' && (
            <IntegrationsView
              items={integrations}
              onTestSync={(id) => {
                setIntegrations((prev) =>
                  prev.map((item) =>
                    item.id === id
                      ? { ...item, status: 'Connected', lastSync: 'Just now' }
                      : item
                  )
                );
                showToast('Integration endpoint responded 200 OK · Synced.');
              }}
            />
          )}

          {activeNav === 'fees' && (
            <FeesView
              fees={fees} 
              students={students}
              onAddFee={handleAddFee}
              onMarkPaid={handleMarkPaid}
              onRemindAll={() => showToast('Reminders sent to all overdue accounts.')}
              onToast={showToast}
            />
          )}

          {activeNav === 'reports' && (
            <ReportsView 
              summary={summary} 
              vehicles={vehicles} 
              onToast={showToast} 
            />
          )}
        </main>
      </div>

      {/* Floating Feedback Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B111E] text-white border border-slate-700/80 shadow-xl rounded-xl px-4 py-3 flex items-center gap-3 max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-medium">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}