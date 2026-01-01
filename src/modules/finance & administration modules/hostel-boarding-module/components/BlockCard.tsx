import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Users, Bed, Eye, Edit } from "lucide-react";
import { HostelBlock } from "../types";
import { calculateOccupancyRate } from "../lib/utils";

interface BlockCardProps {
  block: HostelBlock;
  onView: (block: HostelBlock) => void;
  onEdit: (block: HostelBlock) => void;
}

export const BlockCard = ({ block, onView, onEdit }: BlockCardProps) => {
  const occupancyRate = calculateOccupancyRate(block.currentOccupancy, block.capacity);
  
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary flex-shrink-0" />
              <CardTitle className="text-base md:text-lg truncate">{block.name}</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{block.code}</p>
          </div>
          <Badge variant={block.gender === "male" ? "default" : "secondary"}>
            {block.gender}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="font-medium">{block.currentOccupancy}/{block.capacity}</p>
              <p className="text-xs text-muted-foreground">Occupancy</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Bed className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="font-medium">{block.occupiedRooms}/{block.totalRooms}</p>
              <p className="text-xs text-muted-foreground">Rooms</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Occupancy Rate</span>
            <span className="font-medium">{occupancyRate}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </div>

        {block.matron && (
          <div className="text-sm">
            <p className="text-muted-foreground">Matron/Patron</p>
            <p className="font-medium">{block.matron || block.patron}</p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={() => onView(block)} className="flex-1">
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button size="sm" variant="outline" onClick={() => onEdit(block)} className="flex-1">
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
