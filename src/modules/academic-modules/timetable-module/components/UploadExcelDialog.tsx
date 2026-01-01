import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SchoolLevel } from "../types/timetable";
import { Upload, FileSpreadsheet, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UploadExcelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: SchoolLevel;
}

export const UploadExcelDialog = ({ open, onOpenChange, level }: UploadExcelDialogProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    
    // Simulate upload and parsing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Excel File Uploaded Successfully",
      description: `Timetable data parsed and imported for ${level} level.`,
    });
    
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
            Upload an Excel file containing timetable data for {level} level.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <div className="flex flex-col items-center gap-3">
              {selectedFile ? (
                <>
                  <CheckCircle className="h-12 w-12 text-success" />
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
              <li>Column headers: Class, Subject, Teacher, Time, Classroom, Day</li>
              <li>Time format: HH:MM - HH:MM (e.g., 08:00 - 09:00)</li>
              <li>Days: Monday, Tuesday, Wednesday, Thursday, Friday</li>
              <li>All fields are required</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            Cancel
          </Button>
          <Button 
            onClick={handleUpload} 
            disabled={!selectedFile || isUploading}
            className="bg-primary hover:bg-primary/90 gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload & Import
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
