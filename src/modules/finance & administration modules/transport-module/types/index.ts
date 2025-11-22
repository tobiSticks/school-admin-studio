export type VehicleStatus = "active" | "maintenance" | "inactive" | "out-of-service";
export type VehicleType = "bus" | "van" | "coaster" | "mini-bus";
export type DriverStatus = "available" | "on-trip" | "off-duty" | "on-leave";
export type MaintenanceStatus = "scheduled" | "in-progress" | "completed" | "overdue";
export type TripStatus = "scheduled" | "in-progress" | "completed" | "cancelled";
export type RouteShift = "morning" | "afternoon" | "both";

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  capacity: number;
  currentOccupancy: number;
  status: VehicleStatus;
  driverId: string;
  routeId: string;
  fuelType: string;
  lastMaintenance: string;
  nextMaintenance: string;
  insuranceExpiry: string;
  roadWorthinessExpiry: string;
  gpsEnabled: boolean;
  currentLocation?: string;
  mileage: number;
  condition: "excellent" | "good" | "fair" | "poor";
}

export interface Route {
  id: string;
  name: string;
  code: string;
  description: string;
  shift: RouteShift;
  startTime: string;
  endTime: string;
  stops: RouteStop[];
  vehicleId: string;
  driverId: string;
  distance: number; // in kilometers
  estimatedDuration: number; // in minutes
  studentsAssigned: number;
  status: "active" | "inactive";
  fee: number;
}

export interface RouteStop {
  id: string;
  name: string;
  address: string;
  landmark: string;
  arrivalTime: string;
  studentsCount: number;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Driver {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  licenseNumber: string;
  licenseExpiry: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  experience: number; // years
  status: DriverStatus;
  rating: number;
  assignedVehicleId?: string;
  assignedRouteId?: string;
  photo?: string;
  totalTrips: number;
  onTimePercentage: number;
}

export interface TransportStudent {
  id: string;
  studentId: string;
  name: string;
  class: string;
  routeId: string;
  stopId: string;
  parentName: string;
  parentPhone: string;
  emergencyContact: string;
  homeAddress: string;
  shift: RouteShift;
  monthlyFee: number;
  paymentStatus: "paid" | "pending" | "overdue";
  pickupTime: string;
  dropTime: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  vehicleName: string;
  type: "routine" | "repair" | "inspection" | "emergency";
  description: string;
  scheduledDate: string;
  completedDate?: string;
  status: MaintenanceStatus;
  cost: number;
  serviceProvider: string;
  technician: string;
  notes: string;
  nextServiceDue?: string;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  vehicleName: string;
  date: string;
  quantity: number; // liters
  cost: number;
  pricePerLiter: number;
  station: string;
  mileage: number;
  driverId: string;
  driverName: string;
  receiptNumber: string;
}

export interface TripLog {
  id: string;
  vehicleId: string;
  vehicleName: string;
  routeId: string;
  routeName: string;
  driverId: string;
  driverName: string;
  date: string;
  shift: RouteShift;
  startTime: string;
  endTime?: string;
  status: TripStatus;
  studentsPickedUp: number;
  studentsDroppedOff: number;
  startMileage: number;
  endMileage?: number;
  incidents?: string;
  notes?: string;
}

export interface TransportStatistics {
  totalVehicles: number;
  activeVehicles: number;
  totalDrivers: number;
  availableDrivers: number;
  totalRoutes: number;
  activeRoutes: number;
  totalStudents: number;
  studentsOnBoard: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  averageOccupancy: number;
  onTimePercentage: number;
  maintenanceDue: number;
  fuelConsumption: number;
}
