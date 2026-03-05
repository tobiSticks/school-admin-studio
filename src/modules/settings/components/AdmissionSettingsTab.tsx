import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Settings2, RefreshCw, Eye, Hash, GraduationCap, Plus, Trash2, Pencil, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FormBuilderSettings } from "./FormBuilderSettings";
import { supabase } from "@/integrations/supabase/client";
import { useActiveSchool } from "@/contexts/ActiveSchoolContext";
import { Badge } from "@/components/ui/badge";

export type SchoolLevel = string;

export interface LevelPrefixConfig {
  prefix: string;
  enabled: boolean;
  label: string;
  classes: string[];
  isDefault?: boolean;
}

export interface AdmissionNumberConfig {
  levelPrefixes: Record<string, LevelPrefixConfig>;
  yearFormat: 'full' | 'short' | 'none';
  separator: string;
  digitCount: number;
  suffix: string;
  startingNumber: number;
}

const DEFAULT_LEVELS: Record<string, LevelPrefixConfig> = {
  creche: { prefix: 'CRE', enabled: true, label: 'Crèche / Pre-Nursery', classes: ['Crèche', 'Pre-Nursery'], isDefault: true },
  nursery: { prefix: 'NUR', enabled: true, label: 'Nursery', classes: ['Nursery 1', 'Nursery 2', 'Nursery 3'], isDefault: true },
  primary: { prefix: 'PRI', enabled: true, label: 'Primary', classes: ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'], isDefault: true },
  secondary: { prefix: 'SEC', enabled: true, label: 'Secondary / High School', classes: ['JS 1', 'JS 2', 'JS 3', 'SS 1', 'SS 2', 'SS 3'], isDefault: true },
};

const defaultConfig: AdmissionNumberConfig = {
  levelPrefixes: { ...DEFAULT_LEVELS },
  yearFormat: 'short',
  separator: '/',
  digitCount: 4,
  suffix: '',
  startingNumber: 1,
};

export const STORAGE_KEY = 'admissionNumberConfig';
const LAST_NUMBER_KEY_PREFIX = 'admissionLastNumber_';

// Exported helper: determine the school level from a class name
export const getSchoolLevelFromClass = (classSought: string, config?: AdmissionNumberConfig): SchoolLevel => {
  const cls = classSought.toLowerCase().trim();
  if (!config) {
    // Fallback to basic detection
    if (cls.includes('crèche') || cls.includes('creche') || cls.includes('pre-nursery') || cls.includes('pre nursery')) return 'creche';
    if (cls.includes('nursery')) return 'nursery';
    if (cls.includes('primary')) return 'primary';
    return 'secondary';
  }
  // Check all configured levels and match by their classes
  for (const [key, levelConfig] of Object.entries(config.levelPrefixes)) {
    for (const className of levelConfig.classes) {
      if (cls.includes(className.toLowerCase())) return key;
    }
  }
  // Fallback
  if (cls.includes('crèche') || cls.includes('creche') || cls.includes('pre-nursery')) return 'creche';
  if (cls.includes('nursery')) return 'nursery';
  if (cls.includes('primary')) return 'primary';
  return 'secondary';
};

// Get all level keys from config
export const getLevelKeys = (config: AdmissionNumberConfig): string[] => {
  return Object.keys(config.levelPrefixes);
};

// Get enabled levels as array
export const getEnabledLevels = (config: AdmissionNumberConfig): { key: string; label: string; prefix: string; classes: string[] }[] => {
  return Object.entries(config.levelPrefixes)
    .filter(([_, v]) => v.enabled)
    .map(([key, v]) => ({ key, label: v.label, prefix: v.prefix, classes: v.classes }));
};

export const loadAdmissionConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Migrate old format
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
      // Migrate old fixed-key format (no label/classes in levelPrefixes)
      if (parsed.levelPrefixes) {
        const migrated: Record<string, LevelPrefixConfig> = {};
        for (const [key, val] of Object.entries(parsed.levelPrefixes)) {
          const v = val as any;
          const defaultLevel = DEFAULT_LEVELS[key];
          migrated[key] = {
            prefix: v.prefix || defaultLevel?.prefix || key.toUpperCase().slice(0, 3),
            enabled: v.enabled !== undefined ? v.enabled : true,
            label: v.label || defaultLevel?.label || key,
            classes: v.classes || defaultLevel?.classes || [],
            isDefault: v.isDefault !== undefined ? v.isDefault : !!defaultLevel,
          };
        }
        return { ...defaultConfig, ...parsed, levelPrefixes: migrated };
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
  const [levelStats, setLevelStats] = useState<Record<string, LevelStats>>({});
  const [isLoadingLast, setIsLoadingLast] = useState(true);
  const [editingLevel, setEditingLevel] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ label: '', prefix: '', classes: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLevel, setNewLevel] = useState({ key: '', label: '', prefix: '', classes: '' });
  const { toast } = useToast();
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  // Initialize stats for all levels
  useEffect(() => {
    const initialStats: Record<string, LevelStats> = {};
    for (const key of Object.keys(config.levelPrefixes)) {
      initialStats[key] = levelStats[key] || { lastId: null, lastNumber: 0, count: 0 };
    }
    setLevelStats(initialStats);
  }, [Object.keys(config.levelPrefixes).join(',')]);

  const fetchLevelStats = useCallback(async () => {
    if (!schoolId) return;
    setIsLoadingLast(true);
    try {
      const newStats: Record<string, LevelStats> = {};
      for (const key of Object.keys(config.levelPrefixes)) {
        newStats[key] = { lastId: null, lastNumber: 0, count: 0 };
      }

      const { data, error } = await supabase
        .from('enrolled_students')
        .select('auto_admission_number, class_sought, created_at')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const seenLevels = new Set<string>();
        for (const student of data) {
          const level = getSchoolLevelFromClass(student.class_sought || '', config);
          if (newStats[level]) {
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
      }

      setLevelStats(newStats);
    } catch (err) {
      console.error('Error fetching level stats:', err);
    } finally {
      setIsLoadingLast(false);
    }
  }, [schoolId, JSON.stringify(config.levelPrefixes)]);

  useEffect(() => {
    fetchLevelStats();
  }, [fetchLevelStats]);

  const generatePreview = (levelKey: string): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const levelConfig = config.levelPrefixes[levelKey];
    const lastNum = levelStats[levelKey]?.lastNumber || 0;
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

  const handleLevelPrefixChange = (levelKey: string, prefix: string) => {
    const newPrefixes = { ...config.levelPrefixes, [levelKey]: { ...config.levelPrefixes[levelKey], prefix: prefix.toUpperCase() } };
    handleConfigChange('levelPrefixes', newPrefixes);
  };

  const handleLevelToggle = (levelKey: string, enabled: boolean) => {
    const newPrefixes = { ...config.levelPrefixes, [levelKey]: { ...config.levelPrefixes[levelKey], enabled } };
    handleConfigChange('levelPrefixes', newPrefixes);
  };

  const startEditLevel = (key: string) => {
    const level = config.levelPrefixes[key];
    setEditingLevel(key);
    setEditForm({
      label: level.label,
      prefix: level.prefix,
      classes: level.classes.join(', '),
    });
  };

  const saveEditLevel = (key: string) => {
    const classes = editForm.classes.split(',').map(c => c.trim()).filter(Boolean);
    const newPrefixes = {
      ...config.levelPrefixes,
      [key]: {
        ...config.levelPrefixes[key],
        label: editForm.label,
        prefix: editForm.prefix.toUpperCase(),
        classes,
      },
    };
    handleConfigChange('levelPrefixes', newPrefixes);
    setEditingLevel(null);
    toast({ title: "Level Updated", description: `${editForm.label} has been updated.` });
  };

  const deleteLevel = (key: string) => {
    const { [key]: _, ...rest } = config.levelPrefixes;
    handleConfigChange('levelPrefixes', rest);
    toast({ title: "Level Removed", description: "The custom level has been removed." });
  };

  const addNewLevel = () => {
    const key = newLevel.key.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!key || config.levelPrefixes[key]) {
      toast({ title: "Error", description: "Key must be unique and non-empty.", variant: "destructive" });
      return;
    }
    if (!newLevel.label || !newLevel.prefix) {
      toast({ title: "Error", description: "Label and prefix are required.", variant: "destructive" });
      return;
    }
    const classes = newLevel.classes.split(',').map(c => c.trim()).filter(Boolean);
    const newPrefixes = {
      ...config.levelPrefixes,
      [key]: {
        prefix: newLevel.prefix.toUpperCase(),
        enabled: true,
        label: newLevel.label,
        classes,
        isDefault: false,
      },
    };
    handleConfigChange('levelPrefixes', newPrefixes);
    setNewLevel({ key: '', label: '', prefix: '', classes: '' });
    setShowAddForm(false);
    toast({ title: "Level Added", description: `${newLevel.label} pattern has been added.` });
  };

  const handleApply = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    toast({
      title: "Admission Format Updated",
      description: "The auto-generation format has been saved and will apply to new admissions.",
    });
  };

  const totalEnrolled = Object.values(levelStats).reduce((sum, s) => sum + s.count, 0);
  const levelEntries = Object.entries(config.levelPrefixes);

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
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                Level-Specific Prefixes
              </Label>
              <Button variant="outline" size="sm" onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-1" />
                Add Level
              </Button>
            </div>

            {/* Add New Level Form */}
            {showAddForm && (
              <Card className="p-4 space-y-3 border-dashed border-2 border-primary/30 bg-primary/5">
                <Label className="font-medium text-sm">New Custom Level</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Key (unique identifier)</Label>
                    <Input
                      value={newLevel.key}
                      onChange={(e) => setNewLevel({ ...newLevel, key: e.target.value })}
                      placeholder="e.g., diploma"
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Display Label</Label>
                    <Input
                      value={newLevel.label}
                      onChange={(e) => setNewLevel({ ...newLevel, label: e.target.value })}
                      placeholder="e.g., Diploma Programme"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Prefix</Label>
                    <Input
                      value={newLevel.prefix}
                      onChange={(e) => setNewLevel({ ...newLevel, prefix: e.target.value })}
                      placeholder="e.g., DIP"
                      maxLength={10}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Classes (comma-separated)</Label>
                    <Input
                      value={newLevel.classes}
                      onChange={(e) => setNewLevel({ ...newLevel, classes: e.target.value })}
                      placeholder="e.g., Diploma 1, Diploma 2"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addNewLevel}>
                    <Check className="h-3 w-3 mr-1" /> Add
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowAddForm(false)}>
                    <X className="h-3 w-3 mr-1" /> Cancel
                  </Button>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {levelEntries.map(([key, levelConfig]) => {
                const isEnabled = levelConfig.enabled;
                const isEditing = editingLevel === key;

                return (
                  <Card key={key} className={`p-4 space-y-3 transition-opacity ${!isEnabled ? 'opacity-50' : ''}`}>
                    {isEditing ? (
                      /* Edit Mode */
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="font-medium text-sm text-primary">Editing Level</Label>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => saveEditLevel(key)}>
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setEditingLevel(null)}>
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">Label</Label>
                            <Input
                              value={editForm.label}
                              onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                              className="text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">Prefix</Label>
                            <Input
                              value={editForm.prefix}
                              onChange={(e) => setEditForm({ ...editForm, prefix: e.target.value })}
                              className="font-mono text-sm"
                              maxLength={10}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">Classes (comma-separated)</Label>
                            <Input
                              value={editForm.classes}
                              onChange={(e) => setEditForm({ ...editForm, classes: e.target.value })}
                              className="text-sm"
                              placeholder="Class 1, Class 2"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* View Mode */
                      <>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Label className="font-medium">{levelConfig.label}</Label>
                            {levelConfig.isDefault && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Default</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0"
                              onClick={() => startEditLevel(key)}
                              title="Edit level"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            {!levelConfig.isDefault && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                onClick={() => deleteLevel(key)}
                                title="Remove level"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <span className="text-xs text-muted-foreground">{isEnabled ? 'Active' : 'Off'}</span>
                            <Switch
                              checked={isEnabled}
                              onCheckedChange={(checked) => handleLevelToggle(key, checked)}
                            />
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground block">
                          {levelConfig.classes.length > 0 ? levelConfig.classes.join(', ') : 'No classes assigned'}
                        </span>
                        <Input
                          value={levelConfig.prefix}
                          onChange={(e) => handleLevelPrefixChange(key, e.target.value)}
                          placeholder="Prefix"
                          maxLength={10}
                          className="font-mono"
                          disabled={!isEnabled}
                        />
                        {/* Level stats */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2 bg-muted/30 rounded">
                            <span className="text-muted-foreground block">Last ID</span>
                            <span className="font-mono font-semibold">
                              {isLoadingLast ? '...' : levelStats[key]?.lastId || 'None'}
                            </span>
                          </div>
                          <div className="p-2 bg-muted/30 rounded">
                            <span className="text-muted-foreground block">Count</span>
                            <span className="font-mono font-semibold">
                              {isLoadingLast ? '...' : levelStats[key]?.count || 0}
                            </span>
                          </div>
                        </div>
                        {/* Preview for this level */}
                        {isEnabled && (
                          <div className="flex items-center gap-2 p-2 bg-primary/10 rounded text-xs">
                            <Eye className="h-3 w-3 text-primary" />
                            <span className="text-muted-foreground">Next:</span>
                            <span className="font-mono font-semibold">{generatePreview(key)}</span>
                          </div>
                        )}
                      </>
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
