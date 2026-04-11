import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SchoolLevel, TimetableEntry, LEVEL_PERIODS, DAYS } from "../types/timetable";
import { Upload, FileSpreadsheet, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";

interface UploadExcelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: SchoolLevel;
  className: string;
  arm: string;
  term: string;
  academicYear: string;
  schoolId: string | null;
  onBatchInsert: (entries: Omit<TimetableEntry, "id" | "created_at" | "updated_at">[]) => Promise<boolean | undefined>;
}

export const UploadExcelDialog = ({ open, onOpenChange, level, className, arm, term, academicYear, schoolId, onBatchInsert }: UploadExcelDialogProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !schoolId) return;
    setIsUploading(true);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

      if (rows.length === 0) {
        toast({ title: "Empty File", description: "No data found in the Excel file.", variant: "destructive" });
        setIsUploading(false);
        return;
      }

      const periods = LEVEL_PERIODS[level];
      const entries: Omit<TimetableEntry, "id" | "created_at" | "updated_at">[] = [];

      // Add break slots
      for (const day of DAYS) {
        for (const slot of periods.filter(p => p.is_break)) {
          entries.push({
            school_id: schoolId,
            class_name: className,
            arm,
            level,
            day_of_week: day,
            period_number: slot.period_number,
            start_time: slot.start_time,
            end_time: slot.end_time,
            subject: null,
            teacher_name: null,
            classroom: null,
            term,
            academic_year: academicYear,
            is_break: true,
            break_label: slot.break_label || "Break",
            created_by: null,
          });
        }
      }

      // Parse rows: expect columns Day, Subject, Teacher, Time (HH:MM - HH:MM), Classroom
      for (const row of rows) {
        const day = row["Day"] || row["day"];
        const subject = row["Subject"] || row["subject"];
        const teacher = row["Teacher"] || row["teacher"];
        const time = row["Time"] || row["time"];
        const classroom = row["Classroom"] || row["classroom"] || row["Room"] || row["room"];

        if (!day || !subject || !time) continue;

        // Parse time to find matching period
        const timeParts = time.split("-").map((t: string) => t.trim());
        if (timeParts.length < 2) continue;
        const startTime = timeParts[0];

        const matchedSlot = periods.find(p => !p.is_break && p.start_time === startTime);
        if (!matchedSlot) continue;

        const validDay = DAYS.find(d => d.toLowerCase() === day.toLowerCase());
        if (!validDay) continue;

        entries.push({
          school_id: schoolId,
          class_name: className,
          arm,
          level,
          day_of_week: validDay,
          period_number: matchedSlot.period_number,
          start_time: matchedSlot.start_time,
          end_time: matchedSlot.end_time,
          subject,
          teacher_name: teacher || null,
          classroom: classroom || null,
          term,
          academic_year: academicYear,
          is_break: false,
          break_label: null,
          created_by: null,
        });
      }

      const success = await onBatchInsert(entries);
      if (success) {
        toast({
          title: "Excel File Imported",
          description: `${entries.filter(e => !e.is_break).length} periods imported for ${className} Arm ${arm}.`,
        });
      }
    } catch (err) {
      toast({ title: "Import Failed", description: "Could not parse Excel file. Check the format.", variant: "destructive" });
    }

    setIsUploading(false);
    setSelectedFile(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Excel Timetable
          </DialogTitle>
          <DialogDescription>
            Upload an Excel file for {className} Arm {arm} ({term}, {academicYear}).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <div className="flex flex-col items-center gap-3">
              {selectedFile ? (
                <>
                  <CheckCircle className="h-12 w-12 text-green-500" />
                  <div>
                    <p className="font-medium text-foreground">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground mb-1">Choose Excel file</p>
                    <p className="text-sm text-muted-foreground">
                      Supported formats: .xlsx, .xls
                    </p>
                  </div>
                </>
              )}
              <Input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="max-w-xs cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg border border-border">
            <p className="text-sm font-medium text-foreground mb-2">Excel Format Requirements:</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Column headers: Day, Subject, Teacher, Time, Classroom</li>
              <li>Time format: HH:MM - HH:MM (e.g., 08:00 - 08:40)</li>
              <li>Days: Monday, Tuesday, Wednesday, Thursday, Friday</li>
              <li>Day and Subject are required; Teacher and Classroom are optional</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading || !schoolId}
            className="gap-2"
          >
            {isUploading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Importing...</>
            ) : (
              <><Upload className="h-4 w-4" />Upload & Import</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
