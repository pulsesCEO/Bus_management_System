export type UserRole =
  | 'School Admin'
  | 'Dispatcher'
  | 'Driver'
  | 'Attendant'
  | 'Accountant'
  | 'Parent';

export type NavSection =
  | 'dashboard'
  | 'live-tracking'
  | 'students'
  | 'routes-stops'
  | 'vehicles'
  | 'drivers'
  | 'trips'
  | 'attendance'
  | 'notifications'
  | 'integrations'
  | 'fees'
  | 'reports';

export type BusStatus = 'on-route' | 'delayed' | 'idle';

export interface LiveBus {
  id: string;
  code: string;
  regNo: string;
  routeCode: string;
  routeName: string;
  driverName: string;
  nextStop: string;
  etaMinutes: number;
  speedKmh: number;
  occupancy: number;
  capacity: number;
  status: BusStatus;
  scheduledTime: string;
  actualTime: string;
  heading: string;
  
  // NEW: Real GPS Coordinates for Leaflet Map
  lat?: number; 
  lng?: number;
  
  // OLD: Keep these as optional so old code doesn't break, but we won't use them for the real map
  mapX?: number; 
  mapY?: number; 
}

export interface FleetAlert {
  id: string;
  type: 'sos' | 'overspeed' | 'delay' | 'sms-failed';
  title: string;
  busCode: string;
  description: string;
  timestamp: string;
  actionLabel: 'CALL' | 'WARN' | 'VIEW' | 'RETRY';
  resolved: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  admissionNo: string;
  grade: string;
  section: string;
  guardianName: string;
  whatsappNumber: string;
  route: string;
  pickupStop: string;
  rfidTag: string;
  rfidActive: boolean;
  whatsappOptIn: boolean;
  feeStatus: 'Paid' | 'Pending' | 'Overdue';
  avatarColor: string;
  initials: string;
  boardingStatus: 'Boarded' | 'Dropped' | 'Waiting' | 'Absent';
  lastScanTime?: string;
}

export interface RouteStop {
  id: string;
  order: number;
  name: string;
  landmark: string;
  pickupTime: string;
  geofenceMeters: number;
  studentCount: number;
  isTerminal?: boolean;
  
  // NEW: Real GPS Coordinates
  lat?: number;
  lng?: number;
  
  // OLD: Optional now
  mapX?: number;
  mapY?: number; 
}

export interface TransitRoute {
  id: string;
  code: string;
  name: string;
  shift: 'Both' | 'Morning' | 'Evening';
  busCode: string;
  driverName: string;
  enrolledSeats: number;
  totalSeats: number;
  distanceKm: number;
  estMinutes: number;
  autoSync: boolean;
  stops: RouteStop[];
}

export type DocHealth = 'valid' | 'expiring' | 'expired';

export interface VehicleRecord {
  id: string;
  regNo: string;
  type: 'BUS' | 'MINIBUS' | 'VAN';
  makeModel: string;
  capacity: number;
  imei: string;
  assignedRoute: string;
  insuranceStatus: DocHealth;
  fitnessStatus: DocHealth;
  permitStatus: DocHealth;
  status: 'Active' | 'In Maintenance';
  mileageKm: number;
}

export interface StaffMember {
  id: string;
  staffCode: string;
  name: string;
  role: 'Driver' | 'Attendant';
  phone: string;
  kinLabel: string;
  assignedUnit: string;
  assignedRoute: string;
  busReg: string;
  badgeNumber: string;
  licenseNumber: string;
  licenseExpiryDays: number;
  licenseStatus: 'Valid' | 'Expiring' | 'Cleared';
  docFileName: string;
  docLocation: string;
  policeBackground: string;
  eyeFitness: string;
  substanceScreening: string;
  experience: string;
  liveSpeedKmh: number;
  headingNote: string;
  avatarBg: string;
  initials: string;
}

export interface FeeLedgerItem {
  id: string;
  studentName: string;
  admissionNo: string;
  guardianName: string;
  phone: string;
  routeName: string;
  term: string;
  amountInr: number;
  dueDate: string;
  status: 'Overdue' | 'Pending' | 'Paid';
  lastReminded?: string;
}

export interface NotificationLog {
  id: string;
  channel: 'WhatsApp' | 'SMS';
  recipient: string;
  studentName: string;
  category: 'Boarding' | 'Delay Alert' | 'SOS' | 'Fee Reminder';
  message: string;
  timestamp: string;
  status: 'Delivered' | 'Failed';
}

export interface IntegrationItem {
  id: string;
  name: string;
  provider: string;
  category: string;
  status: 'Connected' | 'Action Required';
  lastSync: string;
  endpoint: string;
  description: string;
}