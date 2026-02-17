import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Room } from "../types";
import { formatCurrency, getStatusColor } from "../lib/utils";
import { BedDouble, Users } from "lucide-react";

interface RoomViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
}

export const RoomViewDialog = ({ open, onOpenChange, room }: RoomViewDialogProps) => {
  if (!room) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BedDouble className="h-5 w-5 text-primary" />
            Room {room.roomNumber}
          </DialogTitle>
          <DialogDescription>{room.blockName} - Floor {room.floor}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex gap-2 flex-wrap">
            <Badge className={getStatusColor(room.status)} variant="secondary">{room.status}</Badge>
            <Badge variant="outline">{room.type}</Badge>
            <Badge variant="outline">{formatCurrency(room.feePerTerm)}/term</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground">Occupancy</p>
              <p className="font-medium">{room.occupancy}/{room.capacity} beds</p>
            </div>
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground">Available</p>
              <p className="font-medium">{room.capacity - room.occupancy} beds</p>
            </div>
          </div>
          {room.facilities.length > 0 && (
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Facilities</p>
              <div className="flex flex-wrap gap-1">
                {room.facilities.map((f, i) => <Badge key={i} variant="outline" className="text-xs">{f}</Badge>)}
              </div>
            </div>
          )}
          {room.beds.length > 0 && (
            <div className="p-3 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Beds</p>
              <div className="space-y-2">
                {room.beds.map(bed => (
                  <div key={bed.id} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
                    <span>Bed {bed.bedNumber}</span>
                    <div className="flex items-center gap-2">
                      {bed.studentName && <span className="text-muted-foreground">{bed.studentName}</span>}
                      <Badge className={`${getStatusColor(bed.status)} text-xs`} variant="secondary">{bed.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
