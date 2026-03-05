import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Settings2, RefreshCw, Eye, Hash, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FormBuilderSettings } from "./FormBuilderSettings";
import { supabase } from "@/integrations/supabase/client";
import { useActiveSchool } from "@/contexts/ActiveSchoolContext";

export type SchoolLevel = 'creche' | 'nursery' | 'primary' | 'secondary';

export interface LevelPrefixConfig {
  prefix: string;
  enabled: boolean;
}

export interface AdmissionNumberConfig {
  levelPrefixes: Record<SchoolLevel, LevelPrefixConfig>;
  yearFormat: 'full' | 'short' | 'none';
  separator: string;
  digitCount: number;
  suffix: string;
  startingNumber: number;
}

const SCHOOL_LEVELS: { key: SchoolLevel; label: string; defaultPrefix: string; classes: string[] }[] = [
  { key: 'creche', label: 'Crèche / Pre-Nursery', defaultPrefix: 'CRE', classes: ['Crèche', 'Pre-Nursery'] },
  { key: 'nursery', label: 'Nursery', defaultPrefix: 'NUR', classes: ['Nursery 1', 'Nursery 2', 'Nursery 3'] },
  { key: 'primary', label: 'Primary', defaultPrefix: 'PRI', classes: ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'] },
  { key: 'secondary', label: 'Secondary / High School', defaultPrefix: 'SEC', classes: ['JS 1', 'JS 2', 'JS 3', 'SS 1', 'SS 2', 'SS 3'] },
];

const defaultConfig: AdmissionNumberConfig = {
  levelPrefixes: {
    creche: { prefix: 'CRE', enabled: true },
    nursery: { prefix: 'NUR', enabled: true },
    primary: { prefix: 'PRI', enabled: true },
    secondary: { prefix: 'SEC', enabled: true },
  },
  yearFormat: 'short',
  separator: '/',
  digitCount: 4,
  suffix: '',
  startingNumber: 1,
};

export const STORAGE_KEY = 'admissionNumberConfig';
export { SCHOOL_LEVELS };
const LAST_NUMBER_KEY_PREFIX = 'admissionLastNumber_';

// Exported helper: determine the school level from a class name
export const getSchoolLevelFromClass = (classSought: string): SchoolLevel => {
  const cls = classSought.toLowerCase().trim();
  if (cls.includes('crèche') || cls.includes('creche') || cls.includes('pre-nursery') || cls.includes('pre nursery')) return 'creche';
  if (cls.includes('nursery')) return 'nursery';
  if (cls.includes('primary')) return 'primary';
  return 'secondary';
};

// Exported helper: get classes for a level
export const getClassesForLevel = (level: SchoolLevel): string[] => {
  return SCHOOL_LEVELS.find(l => l.key === level)?.classes || [];
};

export const loadAdmissionConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Migrate old format: if it has 'prefix' as string (old format), convert
      if (typeof parsed.prefix === 'string' && !parsed.levelPrefixes) {
        return {
          ...defaultConfig,
          yearFormat: parsed.yearFormat || defaultConfig.yearFormat,
          separator: parsed.separator ?? defaultConfig.separator,
          digitCount: parsed.digitCount || defaultConfig.digitCount,
          suffix: parsed.suffix || defaultConfig.suffix,
          startingNumber: parsed.startingNumber || defaultConfig.startingNumber,
        };
      }
      return { ...defaultConfig, ...parsed };
    } catch {
      return defaultConfig;
    }
  }
  return defaultConfig;
};

interface LevelStats {
  lastId: string | null;
  lastNumber: number;
  count: number;
}

export const AdmissionSettingsTab = () => {
  const [config, setConfig] = useState<AdmissionNumberConfig>(loadAdmissionConfig);
  const [levelStats, setLevelStats] = useState<Record<SchoolLevel, LevelStats>>({
    creche: { lastId: null, lastNumber: 0, count: 0 },
    nursery: { lastId: null, lastNumber: 0, count: 0 },
    primary: { lastId: null, lastNumber: 0, count: 0 },
    secondary: { lastId: null, lastNumber: 0, count: 0 },
  });
  const [isLoadingLast, setIsLoadingLast] = useState(true);
  const { toast } = useToast();
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  // Fetch last generated admission number per level from the database
  const fetchLevelStats = useCallback(async () => {
    if (!schoolId) return;
    setIsLoadingLast(true);
    try {
      const newStats: Record<SchoolLevel, LevelStats> = {
        creche: { lastId: null, lastNumber: 0, count: 0 },
        nursery: { lastId: null, lastNumber: 0, count: 0 },
        primary: { lastId: null, lastNumber: 0, count: 0 },
        secondary: { lastId: null, lastNumber: 0, count: 0 },
      };

      // Fetch all enrolled students for this school
      const { data, error } = await supabase
        .from('enrolled_students')
        .select('auto_admission_number, class_sought, created_at')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        // Group by level and find last per level
        const seenLevels = new Set<SchoolLevel>();
        for (const student of data) {
          const level = getSchoolLevelFromClass(student.class_sought || '');
          newStats[level].count++;
          if (!seenLevels.has(level) && student.auto_admission_number) {
            seenLevels.add(level);
            newStats[level].lastId = student.auto_admission_number;
            const numMatch = student.auto_admission_number.match(/(\d+)(?=[^\d]*$)/);
            newStats[level].lastNumber = numMatch ? parseInt(numMatch[1], 10) : 0;
            localStorage.setItem(LAST_NUMBER_KEY_PREFIX + level, newStats[level].lastNumber.toString());
          }
        }
      }

      setLevelStats(newStats);
    } catch (err) {
      console.error('Error fetching level stats:', err);
    } finally {
      setIsLoadingLast(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchLevelStats();
  }, [fetchLevelStats]);

  const generatePreview = (level: SchoolLevel): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const levelConfig = config.levelPrefixes[level];
    const lastNum = levelStats[level].lastNumber;
    const nextNumber = Math.max(lastNum + 1, config.startingNumber);

    if (levelConfig.prefix) parts.push(levelConfig.prefix);

    if (config.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (config.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    parts.push(nextNumber.toString().padStart(config.digitCount, '0'));

    if (config.suffix) parts.push(config.suffix);

    return parts.join(config.separator);
  };

  const handleConfigChange = <K extends keyof AdmissionNumberConfig>(field: K, value: AdmissionNumberConfig[K]) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
  };

  const handleLevelPrefixChange = (level: SchoolLevel, prefix: string) => {
    const newPrefixes = { ...config.levelPrefixes, [level]: { ...config.levelPrefixes[level], prefix: prefix.toUpperCase() } };
    handleConfigChange('levelPrefixes', newPrefixes);
  };

  const handleLevelToggle = (level: SchoolLevel, enabled: boolean) => {
    const newPrefixes = { ...config.levelPrefixes, [level]: { ...config.levelPrefixes[level], enabled } };
    handleConfigChange('levelPrefixes', newPrefixes);
  };

  const handleApply = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    toast({
      title: "Admission Format Updated",
      description: "The auto-generation format has been saved and will apply to new admissions.",
    });
  };

  const totalEnrolled = Object.values(levelStats).reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Admission Number Auto-Generation Format
          </CardTitle>
          <CardDescription>Configure how admission numbers are automatically generated per school level</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Total Stats */}
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
            <Hash className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Total Enrolled Students:</span>
            <span className="font-mono font-semibold text-foreground">
              {isLoadingLast ? '...' : totalEnrolled}
            </span>
          </div>

          {/* Per-Level Prefix Configuration */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Level-Specific Prefixes
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SCHOOL_LEVELS.map((level) => {
                const isEnabled = config.levelPrefixes[level.key].enabled;
                return (
                  <Card key={level.key} className={`p-4 space-y-3 transition-opacity ${!isEnabled ? 'opacity-50' : ''}`}>
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">{level.label}</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{isEnabled ? 'Active' : 'Inactive'}</span>
                        <Switch
                          checked={isEnabled}
                          onCheckedChange={(checked) => handleLevelToggle(level.key, checked)}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground block">
                      {level.classes.join(', ')}
                    </span>
                    <Input
                      value={config.levelPrefixes[level.key].prefix}
                      onChange={(e) => handleLevelPrefixChange(level.key, e.target.value)}
                      placeholder={`e.g., ${level.defaultPrefix}`}
                      maxLength={10}
                      className="font-mono"
                      disabled={!isEnabled}
                    />
                    {/* Level stats */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-muted/30 rounded">
                        <span className="text-muted-foreground block">Last ID</span>
                        <span className="font-mono font-semibold">
                          {isLoadingLast ? '...' : levelStats[level.key].lastId || 'None'}
                        </span>
                      </div>
                      <div className="p-2 bg-muted/30 rounded">
                        <span className="text-muted-foreground block">Count</span>
                        <span className="font-mono font-semibold">
                          {isLoadingLast ? '...' : levelStats[level.key].count}
                        </span>
                      </div>
                    </div>
                    {/* Preview for this level */}
                    {isEnabled && (
                      <div className="flex items-center gap-2 p-2 bg-primary/10 rounded text-xs">
                        <Eye className="h-3 w-3 text-primary" />
                        <span className="text-muted-foreground">Next:</span>
                        <span className="font-mono font-semibold">{generatePreview(level.key)}</span>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Shared Format Settings */}
          <div className="space-y-3 pt-2 border-t border-border">
            <Label className="text-base font-semibold">Shared Format Settings</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="adm-yearFormat">Year Format</Label>
                <Select
                  value={config.yearFormat}
                  onValueChange={(value) => handleConfigChange('yearFormat', value as AdmissionNumberConfig['yearFormat'])}
                >
                  <SelectTrigger id="adm-yearFormat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full (2026)</SelectItem>
                    <SelectItem value="short">Short (26)</SelectItem>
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
            </div>

            <div className="w-full max-w-xs space-y-2">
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

          <Button onClick={handleApply} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Apply Format
          </Button>
        </CardContent>
      </Card>
      {/* Form Builder */}
      <FormBuilderSettings />
    </div>
  );
};
