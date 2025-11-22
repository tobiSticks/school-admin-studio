import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Vehicle,
  Route,
  Driver,
  TransportStudent,
  MaintenanceRecord,
  FuelLog,
  TripLog,
  TransportStatistics,
} from "../types";
import {
  mockVehicles,
  mockRoutes,
  mockDrivers,
  mockTransportStudents,
  mockMaintenanceRecords,
  mockFuelLogs,
  mockTripLogs,
  mockStatistics,
} from "../data/mockData";

interface TransportContextType {
  vehicles: Vehicle[];
  routes: Route[];
  drivers: Driver[];
  students: TransportStudent[];
  maintenanceRecords: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  tripLogs: TripLog[];
  statistics: TransportStatistics;
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  addRoute: (route: Route) => void;
  updateRoute: (id: string, route: Partial<Route>) => void;
  deleteRoute: (id: string) => void;
  addDriver: (driver: Driver) => void;
  updateDriver: (id: string, driver: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;
  addStudent: (student: TransportStudent) => void;
  updateStudent: (id: string, student: Partial<TransportStudent>) => void;
  deleteStudent: (id: string) => void;
  addMaintenanceRecord: (record: MaintenanceRecord) => void;
  updateMaintenanceRecord: (id: string, record: Partial<MaintenanceRecord>) => void;
  addFuelLog: (log: FuelLog) => void;
  addTripLog: (log: TripLog) => void;
  updateTripLog: (id: string, log: Partial<TripLog>) => void;
}

const TransportContext = createContext<TransportContextType | undefined>(undefined);

export const TransportProvider = ({ children }: { children: ReactNode }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [routes, setRoutes] = useState<Route[]>(mockRoutes);
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [students, setStudents] = useState<TransportStudent[]>(mockTransportStudents);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(mockMaintenanceRecords);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(mockFuelLogs);
  const [tripLogs, setTripLogs] = useState<TripLog[]>(mockTripLogs);
  const [statistics] = useState<TransportStatistics>(mockStatistics);

  const addVehicle = (vehicle: Vehicle) => {
    setVehicles([...vehicles, vehicle]);
  };

  const updateVehicle = (id: string, updatedVehicle: Partial<Vehicle>) => {
    setVehicles(vehicles.map((v) => (v.id === id ? { ...v, ...updatedVehicle } : v)));
  };

  const deleteVehicle = (id: string) => {
    setVehicles(vehicles.filter((v) => v.id !== id));
  };

  const addRoute = (route: Route) => {
    setRoutes([...routes, route]);
  };

  const updateRoute = (id: string, updatedRoute: Partial<Route>) => {
    setRoutes(routes.map((r) => (r.id === id ? { ...r, ...updatedRoute } : r)));
  };

  const deleteRoute = (id: string) => {
    setRoutes(routes.filter((r) => r.id !== id));
  };

  const addDriver = (driver: Driver) => {
    setDrivers([...drivers, driver]);
  };

  const updateDriver = (id: string, updatedDriver: Partial<Driver>) => {
    setDrivers(drivers.map((d) => (d.id === id ? { ...d, ...updatedDriver } : d)));
  };

  const deleteDriver = (id: string) => {
    setDrivers(drivers.filter((d) => d.id !== id));
  };

  const addStudent = (student: TransportStudent) => {
    setStudents([...students, student]);
  };

  const updateStudent = (id: string, updatedStudent: Partial<TransportStudent>) => {
    setStudents(students.map((s) => (s.id === id ? { ...s, ...updatedStudent } : s)));
  };

  const deleteStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const addMaintenanceRecord = (record: MaintenanceRecord) => {
    setMaintenanceRecords([...maintenanceRecords, record]);
  };

  const updateMaintenanceRecord = (id: string, updatedRecord: Partial<MaintenanceRecord>) => {
    setMaintenanceRecords(maintenanceRecords.map((m) => (m.id === id ? { ...m, ...updatedRecord } : m)));
  };

  const addFuelLog = (log: FuelLog) => {
    setFuelLogs([...fuelLogs, log]);
  };

  const addTripLog = (log: TripLog) => {
    setTripLogs([...tripLogs, log]);
  };

  const updateTripLog = (id: string, updatedLog: Partial<TripLog>) => {
    setTripLogs(tripLogs.map((t) => (t.id === id ? { ...t, ...updatedLog } : t)));
  };

  return (
    <TransportContext.Provider
      value={{
        vehicles,
        routes,
        drivers,
        students,
        maintenanceRecords,
        fuelLogs,
        tripLogs,
        statistics,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        addRoute,
        updateRoute,
        deleteRoute,
        addDriver,
        updateDriver,
        deleteDriver,
        addStudent,
        updateStudent,
        deleteStudent,
        addMaintenanceRecord,
        updateMaintenanceRecord,
        addFuelLog,
        addTripLog,
        updateTripLog,
      }}
    >
      {children}
    </TransportContext.Provider>
  );
};

export const useTransport = () => {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error("useTransport must be used within TransportProvider");
  }
  return context;
};
