import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Driver } from "../types";
import { getDriverStatusColor, formatDate } from "../lib/utils";
import { User, Phone, Star, Award, Calendar } from "lucide-react";

interface DriverCardProps {
  driver: Driver;
  onClick?: () => void;
}

export const DriverCard = ({ driver, onClick }: DriverCardProps) => {
  const licenseExpiring = new Date(driver.licenseExpiry) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">{driver.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Phone className="h-3 w-3 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">{driver.phoneNumber}</p>
              </div>
            </div>
          </div>
          <Badge className={getDriverStatusColor(driver.status)}>
            {driver.status.replace("-", " ")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="font-medium">{driver.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">rating</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{driver.experience} years exp.</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Total Trips</p>
            <p className="font-medium">{driver.totalTrips.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground">On-Time</p>
            <p className="font-medium">{driver.onTimePercentage}%</p>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">License:</span>
            <span className="font-medium">{driver.licenseNumber}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Expires:</span>
            <span className={licenseExpiring ? "text-red-600 font-medium" : "font-medium"}>
              {formatDate(driver.licenseExpiry)}
            </span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground pt-2 border-t">
          <p>Emergency: {driver.emergencyContact}</p>
          <p>{driver.emergencyPhone}</p>
        </div>
      </CardContent>
    </Card>
  );
};
