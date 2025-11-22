import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Route } from "../types";
import { formatCurrency, formatTime } from "../lib/utils";
import { MapPin, Users, Clock, Navigation } from "lucide-react";

interface RouteCardProps {
  route: Route;
  onClick?: () => void;
}

export const RouteCard = ({ route, onClick }: RouteCardProps) => {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-base font-semibold">{route.name}</CardTitle>
              <Badge variant="outline" className="text-xs">{route.code}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{route.description}</p>
          </div>
          <Badge className={route.status === "active" ? "bg-green-50 text-green-600" : "bg-gray-50 text-gray-600"}>
            {route.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Shift</p>
              <p className="font-medium capitalize">{route.shift}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Students</p>
              <p className="font-medium">{route.studentsAssigned}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{route.stops.length} stops</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {route.stops.map((stop, index) => (
              <Badge key={stop.id} variant="secondary" className="text-xs">
                {index + 1}. {stop.name}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm pt-2 border-t">
          <div className="flex items-center gap-2">
            <Navigation className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{route.distance} km</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">~{route.estimatedDuration} min</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-sm text-muted-foreground">Monthly Fee</span>
          <span className="font-semibold text-primary">{formatCurrency(route.fee)}</span>
        </div>
      </CardContent>
    </Card>
  );
};
