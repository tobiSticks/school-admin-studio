import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { HostelBlock } from "../types";
import { calculateOccupancyRate } from "../lib/utils";
import { Building2, Users, Bed, Layers } from "lucide-react";

interface BlockViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  block: HostelBlock | null;
}

export const BlockViewDialog = ({ open, onOpenChange, block }: BlockViewDialogProps) => {
  if (!block) return null;
  const rate = calculateOccupancyRate(block.currentOccupancy, block.capacity);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            {block.name}
          </DialogTitle>
          <DialogDescription>Block Code: {block.code}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{block.currentOccupancy}/{block.capacity}</p>
                <p className="text-xs text-muted-foreground">Occupancy ({rate}%)</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              <Bed className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{block.occupiedRooms}/{block.totalRooms}</p>
                <p className="text-xs text-muted-foreground">Rooms Used</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{block.floors}</p>
                <p className="text-xs text-muted-foreground">Floors</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              <Badge variant={block.gender === "male" ? "default" : "secondary"}>{block.gender}</Badge>
            </div>
          </div>
          {(block.matron || block.patron) && (
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground">Matron/Patron</p>
              <p className="font-medium">{block.matron || block.patron}</p>
            </div>
          )}
          {block.description && (
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground">Description</p>
              <p className="text-sm">{block.description}</p>
            </div>
          )}
          {block.facilities.length > 0 && (
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Facilities</p>
              <div className="flex flex-wrap gap-1">
                {block.facilities.map((f, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{f}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
