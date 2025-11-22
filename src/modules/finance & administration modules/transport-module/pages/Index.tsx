import { useState } from "react";
import { TransportProvider, useTransport } from "../contexts/TransportContext";
import { StatCard } from "@/modules/finance & administration modules/hostel-boarding-module/components/StatCard";
import { VehicleCard } from "../components/VehicleCard";
import { RouteCard } from "../components/RouteCard";
import { DriverCard } from "../components/DriverCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bus,
  Users,
  MapPin,
  TrendingUp,
  Search,
  Plus,
  Wrench,
  Fuel,
  FileText,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency, formatDate, getMaintenanceStatusColor, getTripStatusColor } from "../lib/utils";

const TransportDashboardContent = () => {
  const {
    vehicles,
    routes,
    drivers,
    students,
    maintenanceRecords,
    fuelLogs,
    tripLogs,
    statistics,
  } = useTransport();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRoutes = routes.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDrivers = drivers.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.phoneNumber.includes(searchQuery)
  );

  const recentMaintenanceRecords = maintenanceRecords.slice(0, 5);
  const recentFuelLogs = fuelLogs.slice(0, 5);
  const recentTripLogs = tripLogs.slice(0, 5);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transport Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage vehicles, routes, drivers, and student transportation
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Quick Actions
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Vehicles"
            value={statistics.totalVehicles}
            icon={Bus}
            description={`${statistics.activeVehicles} active`}
            trend={`${Math.round((statistics.activeVehicles / statistics.totalVehicles) * 100)}% operational`}
          />
          <StatCard
            title="Active Routes"
            value={statistics.activeRoutes}
            icon={MapPin}
            description={`${statistics.totalStudents} students`}
            trend={`${statistics.averageOccupancy}% avg. occupancy`}
          />
          <StatCard
            title="Available Drivers"
            value={statistics.availableDrivers}
            icon={Users}
            description={`${statistics.totalDrivers} total drivers`}
            trend={`${statistics.onTimePercentage}% on-time rate`}
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(statistics.monthlyRevenue)}
            icon={TrendingUp}
            description={`Expenses: ${formatCurrency(statistics.monthlyExpenses)}`}
            trend={`Net: ${formatCurrency(statistics.monthlyRevenue - statistics.monthlyExpenses)}`}
          />
        </div>

        {/* Alerts */}
        {statistics.maintenanceDue > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="flex items-center gap-3 p-4">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="font-medium text-yellow-900">
                  {statistics.maintenanceDue} vehicle(s) due for maintenance
                </p>
                <p className="text-sm text-yellow-700">Check maintenance schedule to avoid service disruption</p>
              </div>
              <Button variant="outline" size="sm">View</Button>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vehicles, routes, or drivers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
            <TabsTrigger value="drivers">Drivers</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bus className="h-5 w-5" />
                    Active Vehicles
                  </CardTitle>
                  <CardDescription>Currently on the road</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {vehicles.filter(v => v.status === "active").map((vehicle) => (
                    <div key={vehicle.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{vehicle.name}</p>
                        <p className="text-sm text-muted-foreground">{vehicle.currentLocation || "On route"}</p>
                      </div>
                      <Badge className="bg-green-50 text-green-600">Active</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Recent Trip Logs
                  </CardTitle>
                  <CardDescription>Latest transportation activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentTripLogs.map((trip) => (
                    <div key={trip.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{trip.routeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {trip.driverName} • {trip.shift}
                        </p>
                      </div>
                      <Badge className={getTripStatusColor(trip.status)}>
                        {trip.status}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5" />
                    Maintenance Schedule
                  </CardTitle>
                  <CardDescription>Upcoming and ongoing maintenance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentMaintenanceRecords.map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{record.vehicleName}</p>
                        <p className="text-sm text-muted-foreground">{record.description}</p>
                      </div>
                      <Badge className={getMaintenanceStatusColor(record.status)}>
                        {record.status}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Fuel className="h-5 w-5" />
                    Recent Fuel Logs
                  </CardTitle>
                  <CardDescription>Latest fuel consumption records</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentFuelLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{log.vehicleName}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.quantity}L • {formatDate(log.date)}
                        </p>
                      </div>
                      <p className="font-semibold">{formatCurrency(log.cost)}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Vehicles Tab */}
          <TabsContent value="vehicles">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          </TabsContent>

          {/* Routes Tab */}
          <TabsContent value="routes">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredRoutes.map((route) => (
                <RouteCard key={route.id} route={route} />
              ))}
            </div>
          </TabsContent>

          {/* Drivers Tab */}
          <TabsContent value="drivers">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredDrivers.map((driver) => (
                <DriverCard key={driver.id} driver={driver} />
              ))}
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Transport Students</CardTitle>
                <CardDescription>Students using school transportation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {student.class} • Route: {routes.find(r => r.id === student.routeId)?.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(student.monthlyFee)}</p>
                        <Badge
                          className={
                            student.paymentStatus === "paid"
                              ? "bg-green-50 text-green-600"
                              : student.paymentStatus === "pending"
                              ? "bg-yellow-50 text-yellow-600"
                              : "bg-red-50 text-red-600"
                          }
                        >
                          {student.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Maintenance Tab */}
          <TabsContent value="maintenance">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Records</CardTitle>
                <CardDescription>Vehicle maintenance history and schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {maintenanceRecords.map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-medium">{record.vehicleName}</p>
                        <p className="text-sm text-muted-foreground">{record.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {record.serviceProvider} • {record.technician}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(record.cost)}</p>
                        <Badge className={getMaintenanceStatusColor(record.status)}>
                          {record.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(record.scheduledDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Trip Logs</CardTitle>
                <CardDescription>Daily transportation trip records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {tripLogs.map((trip) => (
                    <div key={trip.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-medium">{trip.routeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {trip.driverName} • {trip.vehicleName}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(trip.date)} • {trip.shift} shift • {trip.startTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={getTripStatusColor(trip.status)}>
                          {trip.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {trip.studentsPickedUp} picked up
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fuel Logs</CardTitle>
                <CardDescription>Fuel consumption and costs tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {fuelLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-medium">{log.vehicleName}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.quantity}L @ {formatCurrency(log.pricePerLiter)}/L
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {log.station} • {formatDate(log.date)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-lg">{formatCurrency(log.cost)}</p>
                        <p className="text-xs text-muted-foreground">
                          Mileage: {log.mileage.toLocaleString()} km
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const TransportIndex = () => {
  return (
    <TransportProvider>
      <TransportDashboardContent />
    </TransportProvider>
  );
};

export default TransportIndex;
