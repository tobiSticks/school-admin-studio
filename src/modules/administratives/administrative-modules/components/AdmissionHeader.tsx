import { GraduationCap } from "lucide-react";

const AdmissionHeader = () => {
  return (
    <header className="bg-header text-header-foreground py-6 px-8 rounded-t-lg">
      <div className="flex items-center gap-4">
        <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SchoolName</h1>
          <p className="text-sm opacity-90 mt-1">Admission & Enrollment</p>
        </div>
      </div>
    </header>
  );
};

export default AdmissionHeader;
