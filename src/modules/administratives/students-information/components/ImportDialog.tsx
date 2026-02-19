import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle, X, Download } from "lucide-react";
import { toast } from "sonner";

interface ImportRow {
  firstName: string;
  lastName: string;
  middleName: string;
  gender: string;
  dateOfBirth: string;
  className: string;
  department: string;
  admissionNumber: string;
  phone: string;
  email: string;
  [key: string]: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (rows: ImportRow[]) => void;
}

const REQUIRED_FIELDS = ['firstName', 'lastName', 'gender', 'className', 'department', 'admissionNumber'];

const TEMPLATE_HEADERS = [
  'firstName', 'lastName', 'middleName', 'gender', 'dateOfBirth',
  'className', 'department', 'admissionNumber', 'phone', 'email',
  'address', 'nationality', 'stateOfOrigin', 'religion', 'previousSchool'
];

const ImportDialog = ({ open, onOpenChange, onImport }: ImportDialogProps) => {
  const [step, setStep] = useState<'upload' | 'preview' | 'result'>('upload');
  const [parsedRows, setParsedRows] = useState<ImportRow[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep('upload');
    setParsedRows([]);
    setErrors([]);
    setFileName('');
  };

  const handleClose = (val: boolean) => {
    if (!val) reset();
    onOpenChange(val);
  };

  const downloadTemplate = () => {
    const csv = TEMPLATE_HEADERS.join(',') + '\nJohn,Doe,Chukwuemeka,Male,2008-04-20,SS2A,Science,ADM/2025/001,08012345678,john@school.edu,15 Victoria Island Lagos,Nigerian,Anambra,Christianity,Green Valley Academy';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = (text: string): ImportRow[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    return lines.slice(1).filter(l => l.trim()).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const row: any = {};
      headers.forEach((h, i) => { row[h] = values[i] || ''; });
      return row as ImportRow;
    });
  };

  const validate = (rows: ImportRow[]): ValidationError[] => {
    const errs: ValidationError[] = [];
    rows.forEach((row, i) => {
      REQUIRED_FIELDS.forEach(field => {
        if (!row[field]?.trim()) {
          errs.push({ row: i + 1, field, message: `${field} is required` });
        }
      });
      if (row.gender && !['Male', 'Female'].includes(row.gender)) {
        errs.push({ row: i + 1, field: 'gender', message: 'Gender must be Male or Female' });
      }
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        errs.push({ row: i + 1, field: 'email', message: 'Invalid email format' });
      }
    });
    return errs;
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCSV(text);
      if (rows.length === 0) {
        toast.error('No data found in file');
        return;
      }
      const validationErrors = validate(rows);
      setParsedRows(rows);
      setErrors(validationErrors);
      setStep('preview');
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const confirmImport = () => {
    const validRows = parsedRows.filter((_, i) => !errors.some(e => e.row === i + 1));
    if (validRows.length === 0) {
      toast.error('No valid rows to import');
      return;
    }
    onImport(validRows);
    setStep('result');
    toast.success(`Successfully imported ${validRows.length} students`);
  };

  const errorRows = new Set(errors.map(e => e.row));
  const validCount = parsedRows.length - errorRows.size;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Import Students {step === 'preview' && `- Preview (${fileName})`}
            {step === 'result' && '- Complete'}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6">
          {step === 'upload' && (
            <div className="space-y-6">
              <div
                className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/50 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="font-medium">Click to upload or drag and drop</p>
                <p className="text-sm text-muted-foreground mt-1">CSV files supported (.csv)</p>
                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                <div>
                  <p className="font-medium text-sm">Need a template?</p>
                  <p className="text-xs text-muted-foreground">Download our CSV template with correct headers</p>
                </div>
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-1" /> Download Template
                </Button>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">Required fields:</p>
                <p>{REQUIRED_FIELDS.join(', ')}</p>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-4">
              <div className="flex gap-3">
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-300">
                  <CheckCircle className="h-3 w-3 mr-1" /> Valid: {validCount}
                </Badge>
                {errors.length > 0 && (
                  <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-300">
                    <AlertTriangle className="h-3 w-3 mr-1" /> Errors: {errorRows.size} rows
                  </Badge>
                )}
                <Badge variant="outline">Total: {parsedRows.length}</Badge>
              </div>

              {errors.length > 0 && (
                <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3">
                  <p className="text-sm font-medium text-destructive mb-2">Validation Errors (these rows will be skipped):</p>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {errors.slice(0, 10).map((err, i) => (
                      <p key={i} className="text-xs text-destructive">Row {err.row}: {err.field} - {err.message}</p>
                    ))}
                    {errors.length > 10 && <p className="text-xs text-destructive">...and {errors.length - 10} more</p>}
                  </div>
                </div>
              )}

              <ScrollArea className="h-[40vh]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Adm No.</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedRows.map((row, i) => {
                      const hasError = errorRows.has(i + 1);
                      return (
                        <TableRow key={i} className={hasError ? 'bg-destructive/5' : ''}>
                          <TableCell className="text-xs text-muted-foreground">{i + 1}</TableCell>
                          <TableCell className="text-sm font-medium">{row.lastName} {row.firstName} {row.middleName}</TableCell>
                          <TableCell className="text-sm">{row.gender}</TableCell>
                          <TableCell className="text-sm">{row.className}</TableCell>
                          <TableCell className="text-sm">{row.department}</TableCell>
                          <TableCell className="text-xs font-mono">{row.admissionNumber}</TableCell>
                          <TableCell>
                            {hasError ? (
                              <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-300">
                                <X className="h-3 w-3 mr-1" /> Error
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-300">
                                <CheckCircle className="h-3 w-3 mr-1" /> Valid
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          )}

          {step === 'result' && (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
              <p className="text-xl font-bold">Import Complete!</p>
              <p className="text-muted-foreground mt-2">{validCount} student records were successfully imported.</p>
              {errorRows.size > 0 && (
                <p className="text-sm text-destructive mt-1">{errorRows.size} rows were skipped due to errors.</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="p-6 pt-0">
          {step === 'upload' && (
            <Button variant="ghost" onClick={() => handleClose(false)}>Cancel</Button>
          )}
          {step === 'preview' && (
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('upload')}>Back</Button>
              <Button onClick={confirmImport} disabled={validCount === 0}>
                Import {validCount} Students
              </Button>
            </div>
          )}
          {step === 'result' && (
            <Button onClick={() => handleClose(false)}>Done</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
