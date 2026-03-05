import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings2, RefreshCw, Eye, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FormBuilderSettings } from "./FormBuilderSettings";
import { supabase } from "@/integrations/supabase/client";
import { useActiveSchool } from "@/contexts/ActiveSchoolContext";

interface AdmissionNumberConfig {
  prefix: string;
  yearFormat: 'full' | 'short' | 'none';
  separator: string;
  digitCount: number;
  suffix: string;
  startingNumber: number;
  includeClassCode: boolean;
  classCodePosition: 'before' | 'after';
}

const defaultConfig: AdmissionNumberConfig = {
  prefix: 'SCH',
  yearFormat: 'short',
  separator: '/',
  digitCount: 4,
  suffix: '',
  startingNumber: 1,
  includeClassCode: false,
  classCodePosition: 'after',
};

const STORAGE_KEY = 'admissionNumberConfig';
const LAST_NUMBER_KEY = 'admissionLastNumber';

const loadConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : defaultConfig;
};

const loadLastNumber = (): number => {
  const saved = localStorage.getItem(LAST_NUMBER_KEY);
  return saved ? parseInt(saved, 10) : 0;
};

export const AdmissionSettingsTab = () => {
  const [config, setConfig] = useState<AdmissionNumberConfig>(loadConfig);
  const [previewNumber, setPreviewNumber] = useState('');
  const [lastGeneratedId, setLastGeneratedId] = useState<string | null>(null);
  const [lastSequentialNumber, setLastSequentialNumber] = useState<number>(0);
  const [totalEnrolled, setTotalEnrolled] = useState<number>(0);
  const [isLoadingLast, setIsLoadingLast] = useState(true);
  const { toast } = useToast();
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  // Fetch last generated admission number from the database
  const fetchLastAdmissionNumber = useCallback(async () => {
    if (!schoolId) return;
    setIsLoadingLast(true);
    try {
      // Get the most recently created enrolled student's auto admission number
      const { data, error } = await supabase
        .from('enrolled_students')
        .select('auto_admission_number, created_at')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0 && data[0].auto_admission_number) {
        setLastGeneratedId(data[0].auto_admission_number);
        // Extract the sequential number from the admission number
        const numMatch = data[0].auto_admission_number.match(/(\d+)(?=[^\d]*$)/);
        const lastNum = numMatch ? parseInt(numMatch[1], 10) : 0;
        setLastSequentialNumber(lastNum);
        // Persist to localStorage for AdmissionNumberSection to use
        localStorage.setItem(LAST_NUMBER_KEY, lastNum.toString());
      } else {
        setLastGeneratedId(null);
        setLastSequentialNumber(0);
        localStorage.setItem(LAST_NUMBER_KEY, '0');
      }

      // Also get total count
      const { count } = await supabase
        .from('enrolled_students')
        .select('id', { count: 'exact', head: true })
        .eq('school_id', schoolId);
      setTotalEnrolled(count || 0);
    } catch (err) {
      console.error('Error fetching last admission number:', err);
    } finally {
      setIsLoadingLast(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchLastAdmissionNumber();
  }, [fetchLastAdmissionNumber]);

  const generatePreview = (configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const nextNumber = Math.max(lastSequentialNumber + 1, configToUse.startingNumber);

    if (configToUse.prefix) parts.push(configToUse.prefix);

    if (configToUse.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (configToUse.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'before') {
      parts.push('CLS');
    }

    parts.push(nextNumber.toString().padStart(configToUse.digitCount, '0'));

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'after') {
      parts.push('CLS');
    }

    if (configToUse.suffix) parts.push(configToUse.suffix);

    return parts.join(configToUse.separator);
  };

  useEffect(() => {
    setPreviewNumber(generatePreview(config));
  }, [config, lastSequentialNumber]);

  const handleConfigChange = (field: keyof AdmissionNumberConfig, value: any) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
  };

  const handleApply = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    toast({
      title: "Admission Format Updated",
      description: "The auto-generation format has been saved and will apply to new admissions.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Admission Number Auto-Generation Format
          </CardTitle>
          <CardDescription>Configure how admission numbers are automatically generated for new students</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Last Generated ID & Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Last Generated ID</span>
                <span className="font-mono font-semibold text-sm text-foreground">
                  {isLoadingLast ? '...' : lastGeneratedId || 'No enrollments yet'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Last Sequential Number</span>
                <span className="font-mono font-semibold text-sm text-foreground">
                  {isLoadingLast ? '...' : lastSequentialNumber}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Total Enrolled Students</span>
                <span className="font-mono font-semibold text-sm text-foreground">
                  {isLoadingLast ? '...' : totalEnrolled}
                </span>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
            <Eye className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Next ID Preview:</span>
            <span className="font-mono font-semibold text-foreground">{previewNumber}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="adm-prefix">Prefix</Label>
              <Input
                id="adm-prefix"
                value={config.prefix}
                onChange={(e) => handleConfigChange('prefix', e.target.value.toUpperCase())}
                placeholder="e.g., SCH, ADM"
                maxLength={10}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-yearFormat">Year Format</Label>
              <Select
                value={config.yearFormat}
                onValueChange={(value) => handleConfigChange('yearFormat', value)}
              >
                <SelectTrigger id="adm-yearFormat">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">Full (2025)</SelectItem>
                  <SelectItem value="short">Short (25)</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-separator">Separator</Label>
              <Select
                value={config.separator === '' ? 'none' : config.separator}
                onValueChange={(value) => handleConfigChange('separator', value === 'none' ? '' : value)}
              >
                <SelectTrigger id="adm-separator">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="/">/</SelectItem>
                  <SelectItem value="-">-</SelectItem>
                  <SelectItem value="_">_</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-digitCount">Number of Digits</Label>
              <Select
                value={config.digitCount.toString()}
                onValueChange={(value) => handleConfigChange('digitCount', parseInt(value))}
              >
                <SelectTrigger id="adm-digitCount">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 digits (001)</SelectItem>
                  <SelectItem value="4">4 digits (0001)</SelectItem>
                  <SelectItem value="5">5 digits (00001)</SelectItem>
                  <SelectItem value="6">6 digits (000001)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-suffix">Suffix</Label>
              <Input
                id="adm-suffix"
                value={config.suffix}
                onChange={(e) => handleConfigChange('suffix', e.target.value.toUpperCase())}
                placeholder="e.g., STU"
                maxLength={10}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-startingNumber">Starting Number</Label>
              <Input
                id="adm-startingNumber"
                type="number"
                min={1}
                value={config.startingNumber}
                onChange={(e) => handleConfigChange('startingNumber', parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          {/* Class Code Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2">
              <Switch
                id="adm-includeClassCode"
                checked={config.includeClassCode}
                onCheckedChange={(checked) => handleConfigChange('includeClassCode', checked)}
              />
              <Label htmlFor="adm-includeClassCode" className="cursor-pointer">
                Include Class Code
              </Label>
            </div>

            {config.includeClassCode && (
              <div className="flex items-center gap-2">
                <Label>Position:</Label>
                <Select
                  value={config.classCodePosition}
                  onValueChange={(value) => handleConfigChange('classCodePosition', value)}
                >
                  <SelectTrigger className="w-32">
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

          <Button onClick={handleApply} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Apply & Generate New Number
          </Button>
        </CardContent>
      </Card>
      {/* Form Builder */}
      <FormBuilderSettings />
    </div>
  );
};
