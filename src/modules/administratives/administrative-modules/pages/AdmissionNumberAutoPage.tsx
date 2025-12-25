import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Settings2, Wand2, Save, RefreshCw, Eye, Copy, Hash } from "lucide-react";

interface AdmissionFormatConfig {
  prefix: string;
  includeYear: boolean;
  yearFormat: "full" | "short";
  includeSeparator: boolean;
  separator: string;
  digitCount: number;
  suffix: string;
  startingNumber: number;
  includeClassCode: boolean;
  classCodePosition: "before" | "after";
}

interface GeneratedNumber {
  id: string;
  studentName: string;
  admissionNumber: string;
  class: string;
  generatedAt: string;
}

const CLASSES = ["Nursery 1", "Nursery 2", "Nursery 3", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];

const CLASS_CODES: Record<string, string> = {
  "Nursery 1": "N1",
  "Nursery 2": "N2",
  "Nursery 3": "N3",
  "Grade 1": "G1",
  "Grade 2": "G2",
  "Grade 3": "G3",
  "Grade 4": "G4",
  "Grade 5": "G5",
  "Grade 6": "G6",
};

const DEFAULT_CONFIG: AdmissionFormatConfig = {
  prefix: "ADM",
  includeYear: true,
  yearFormat: "full",
  includeSeparator: true,
  separator: "/",
  digitCount: 4,
  suffix: "",
  startingNumber: 1,
  includeClassCode: false,
  classCodePosition: "after",
};

export default function AdmissionNumberAutoPage() {
  const [config, setConfig] = useState<AdmissionFormatConfig>(() => {
    const saved = localStorage.getItem("admissionNumberConfig");
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });

  const [currentNumber, setCurrentNumber] = useState(() => {
    const saved = localStorage.getItem("admissionCurrentNumber");
    return saved ? parseInt(saved) : 1;
  });

  const [previewClass, setPreviewClass] = useState("Grade 1");
  const [studentName, setStudentName] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [generatedNumbers, setGeneratedNumbers] = useState<GeneratedNumber[]>(() => {
    const saved = localStorage.getItem("generatedAdmissionNumbers");
    return saved ? JSON.parse(saved) : [];
  });

  // Save config to localStorage
  useEffect(() => {
    localStorage.setItem("admissionNumberConfig", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("admissionCurrentNumber", currentNumber.toString());
  }, [currentNumber]);

  useEffect(() => {
    localStorage.setItem("generatedAdmissionNumbers", JSON.stringify(generatedNumbers));
  }, [generatedNumbers]);

  const generateAdmissionNumber = (forClass: string, number: number): string => {
    const parts: string[] = [];
    const sep = config.includeSeparator ? config.separator : "";

    // Prefix
    if (config.prefix) {
      parts.push(config.prefix);
    }

    // Year
    if (config.includeYear) {
      const year = new Date().getFullYear();
      parts.push(config.yearFormat === "full" ? year.toString() : year.toString().slice(-2));
    }

    // Class code (before position)
    if (config.includeClassCode && config.classCodePosition === "before") {
      parts.push(CLASS_CODES[forClass] || "XX");
    }

    // Sequential number with padding
    const paddedNumber = number.toString().padStart(config.digitCount, "0");
    parts.push(paddedNumber);

    // Class code (after position)
    if (config.includeClassCode && config.classCodePosition === "after") {
      parts.push(CLASS_CODES[forClass] || "XX");
    }

    // Suffix
    if (config.suffix) {
      parts.push(config.suffix);
    }

    return parts.join(sep);
  };

  const previewNumber = generateAdmissionNumber(previewClass, currentNumber);

  const handleGenerate = () => {
    if (!studentName.trim() || !selectedClass) {
      toast.error("Please enter student name and select class");
      return;
    }

    const admissionNumber = generateAdmissionNumber(selectedClass, currentNumber);
    
    const newEntry: GeneratedNumber = {
      id: Date.now().toString(),
      studentName: studentName.trim(),
      admissionNumber,
      class: selectedClass,
      generatedAt: new Date().toISOString(),
    };

    setGeneratedNumbers([newEntry, ...generatedNumbers]);
    setCurrentNumber(currentNumber + 1);
    setStudentName("");
    setSelectedClass("");
    toast.success(`Admission number generated: ${admissionNumber}`);
  };

  const handleCopyNumber = (number: string) => {
    navigator.clipboard.writeText(number);
    toast.success("Copied to clipboard");
  };

  const handleSaveConfig = () => {
    localStorage.setItem("admissionNumberConfig", JSON.stringify(config));
    toast.success("Configuration saved successfully");
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    toast.success("Configuration reset to defaults");
  };

  const handleResetCounter = () => {
    setCurrentNumber(config.startingNumber);
    toast.success(`Counter reset to ${config.startingNumber}`);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-primary/10">
          <Wand2 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Auto-Generated Admission Number</h1>
          <p className="text-muted-foreground">Customize and automatically generate admission numbers</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Configuration Panel */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Format Configuration
            </CardTitle>
            <CardDescription>Customize how admission numbers are generated for your school</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Prefix & Suffix */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prefix">Prefix</Label>
                <Input
                  id="prefix"
                  placeholder="e.g., ADM, STU"
                  value={config.prefix}
                  onChange={(e) => setConfig({ ...config, prefix: e.target.value.toUpperCase() })}
                />
                <p className="text-xs text-muted-foreground">Text at the beginning</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="suffix">Suffix</Label>
                <Input
                  id="suffix"
                  placeholder="e.g., NG, SC"
                  value={config.suffix}
                  onChange={(e) => setConfig({ ...config, suffix: e.target.value.toUpperCase() })}
                />
                <p className="text-xs text-muted-foreground">Text at the end (optional)</p>
              </div>
            </div>

            <Separator />

            {/* Year Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Year</Label>
                  <p className="text-xs text-muted-foreground">Add current year to the number</p>
                </div>
                <Switch
                  checked={config.includeYear}
                  onCheckedChange={(checked) => setConfig({ ...config, includeYear: checked })}
                />
              </div>
              {config.includeYear && (
                <div className="space-y-2 ml-4">
                  <Label>Year Format</Label>
                  <Select
                    value={config.yearFormat}
                    onValueChange={(value: "full" | "short") => setConfig({ ...config, yearFormat: value })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full (2024)</SelectItem>
                      <SelectItem value="short">Short (24)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <Separator />

            {/* Separator Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Separator</Label>
                  <p className="text-xs text-muted-foreground">Add separator between parts</p>
                </div>
                <Switch
                  checked={config.includeSeparator}
                  onCheckedChange={(checked) => setConfig({ ...config, includeSeparator: checked })}
                />
              </div>
              {config.includeSeparator && (
                <div className="space-y-2 ml-4">
                  <Label>Separator Character</Label>
                  <Select
                    value={config.separator}
                    onValueChange={(value) => setConfig({ ...config, separator: value })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="/">/  (Forward slash)</SelectItem>
                      <SelectItem value="-">-  (Hyphen)</SelectItem>
                      <SelectItem value="_">_  (Underscore)</SelectItem>
                      <SelectItem value=".">. (Dot)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <Separator />

            {/* Class Code Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Class Code</Label>
                  <p className="text-xs text-muted-foreground">Add class identifier (e.g., G1, N2)</p>
                </div>
                <Switch
                  checked={config.includeClassCode}
                  onCheckedChange={(checked) => setConfig({ ...config, includeClassCode: checked })}
                />
              </div>
              {config.includeClassCode && (
                <div className="space-y-2 ml-4">
                  <Label>Class Code Position</Label>
                  <Select
                    value={config.classCodePosition}
                    onValueChange={(value: "before" | "after") => setConfig({ ...config, classCodePosition: value })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="before">Before Number</SelectItem>
                      <SelectItem value="after">After Number</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <Separator />

            {/* Number Settings */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="digitCount">Number of Digits</Label>
                <Select
                  value={config.digitCount.toString()}
                  onValueChange={(value) => setConfig({ ...config, digitCount: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 digits (01-99)</SelectItem>
                    <SelectItem value="3">3 digits (001-999)</SelectItem>
                    <SelectItem value="4">4 digits (0001-9999)</SelectItem>
                    <SelectItem value="5">5 digits (00001-99999)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="startingNumber">Starting Number</Label>
                <Input
                  id="startingNumber"
                  type="number"
                  min={1}
                  value={config.startingNumber}
                  onChange={(e) => setConfig({ ...config, startingNumber: parseInt(e.target.value) || 1 })}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSaveConfig} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                Save Configuration
              </Button>
              <Button variant="outline" onClick={handleResetConfig}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview & Generate Panel */}
        <div className="space-y-6">
          {/* Preview Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Live Preview
              </CardTitle>
              <CardDescription>See how your admission number will look</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Preview Class</Label>
                <Select value={previewClass} onValueChange={setPreviewClass}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="p-4 rounded-lg bg-primary/10 text-center">
                <p className="text-2xl font-bold text-primary font-mono">{previewNumber}</p>
                <p className="text-xs text-muted-foreground mt-2">Next number: #{currentNumber}</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => handleCopyNumber(previewNumber)}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Preview
              </Button>
            </CardContent>
          </Card>

          {/* Generate Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="h-5 w-5" />
                Generate Number
              </CardTitle>
              <CardDescription>Assign number to a student</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="genStudentName">Student Name</Label>
                <Input
                  id="genStudentName"
                  placeholder="Enter student name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} className="w-full">
                <Wand2 className="h-4 w-4 mr-2" />
                Generate & Assign
              </Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={handleResetCounter}>
                Reset Counter
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Generated Numbers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Generated Admission Numbers</CardTitle>
          <CardDescription>History of automatically generated numbers</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Admission Number</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Generated At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {generatedNumbers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No numbers generated yet
                  </TableCell>
                </TableRow>
              ) : (
                generatedNumbers.slice(0, 10).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.studentName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">{entry.admissionNumber}</Badge>
                    </TableCell>
                    <TableCell>{entry.class}</TableCell>
                    <TableCell>{new Date(entry.generatedAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopyNumber(entry.admissionNumber)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
