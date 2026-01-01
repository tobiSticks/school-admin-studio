import { FC } from "react";
// import { Icon } from "lucide-react";
import { type LucideIcon } from "lucide-react";

interface AssignmentCardProps {
  icon: LucideIcon;
  color: string;
  title: string;
  subtitle: string;
}

export const AssignmentCard: FC<AssignmentCardProps> = ({ icon: IconComp, color, title, subtitle }) => (
  <div className="bg-white p-5 rounded-lg shadow-sm flex items-center space-x-4 hover:-translate-y-1 hover:shadow-lg transition cursor-pointer">
    <div className={`p-3 rounded-full bg-${color}-500/10`}>
      <IconComp className={`text-${color}-500`} />
    </div>
    <div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  </div>
);
