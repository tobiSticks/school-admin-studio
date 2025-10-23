import { Badge } from "@/components/ui/badge";
import { AttendanceStatus } from "../type/attendance";

interface StatusBadgeProps {
  status: AttendanceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<AttendanceStatus, "default" | "destructive" | "secondary"> = {
    Present: "default",
    Absent: "destructive",
    Late: "secondary",
    "Excused Absence": "secondary",
  };

  return (
    <Badge variant={variants[status]} className="font-medium">
      {status}
    </Badge>
  );
}
