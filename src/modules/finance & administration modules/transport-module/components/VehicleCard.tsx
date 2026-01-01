import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Vehicle } from "../types";
import { getVehicleStatusColor, calculateOccupancyRate, formatDate } from "../lib/utils";
import { Bus, MapPin, Calendar, AlertTriangle } from "lucide-react";

interface VehicleCardProps {
  vehicle: Vehicle;
  onClick?: () => void;
}

export const VehicleCard = ({ vehicle, onClick }: VehicleCardProps) => {
  const occupancyRate = calculateOccupancyRate(vehicle.currentOccupancy, vehicle.capacity);
  const maintenanceDue = new Date(vehicle.nextMaintenance) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bus className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">{vehicle.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{vehicle.registrationNumber}</p>
            </div>
          </div>
          <Badge className={getVehicleStatusColor(vehicle.status)}>
            {vehicle.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Make & Model</p>
            <p className="font-medium">{vehicle.make} {vehicle.model}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Year</p>
            <p className="font-medium">{vehicle.year}</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Occupancy</span>
            <span className="font-medium">{vehicle.currentOccupancy}/{vehicle.capacity} ({occupancyRate}%)</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </div>

        {vehicle.gpsEnabled && vehicle.currentLocation && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{vehicle.currentLocation}</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">Next Maintenance:</span>
          <span className={maintenanceDue ? "text-red-600 font-medium" : "font-medium"}>
            {formatDate(vehicle.nextMaintenance)}
          </span>
          {maintenanceDue && <AlertTriangle className="h-4 w-4 text-red-600" />}
        </div>

        <div className="pt-2 border-t">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Mileage: {vehicle.mileage.toLocaleString()} km</span>
            <span className="capitalize">Condition: <span className="font-medium text-foreground">{vehicle.condition}</span></span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
