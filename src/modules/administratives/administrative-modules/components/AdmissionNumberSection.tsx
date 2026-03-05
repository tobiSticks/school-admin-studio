import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
import { loadAdmissionConfig, getSchoolLevelFromClass, getEnabledLevels, type AdmissionNumberConfig } from '@/modules/settings/components/AdmissionSettingsTab';
import { Badge } from '@/components/ui/badge';

interface AdmissionNumberSectionProps {
  manualAdmissionNumber: string;
  autoAdmissionNumber: string;
  classSought: string;
  onManualNumberChange: (number: string) => void;
  onAutoNumberChange: (number: string) => void;
}

const AdmissionNumberSection = ({
  manualAdmissionNumber,
  autoAdmissionNumber,
  classSought,
  onManualNumberChange,
  onAutoNumberChange,
}: AdmissionNumberSectionProps) => {
  const [config] = useState<AdmissionNumberConfig>(loadAdmissionConfig);
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  const [selectedLevel, setSelectedLevel] = useState<string>('');

  const enabledLevels = getEnabledLevels(config);

  // Auto-detect level from classSought
  useEffect(() => {
    if (classSought) {
      const detectedLevel = getSchoolLevelFromClass(classSought, config);
      if (config.levelPrefixes[detectedLevel]?.enabled) {
        setSelectedLevel(detectedLevel);
      } else if (enabledLevels.length > 0 && !selectedLevel) {
        setSelectedLevel(enabledLevels[0].key);
      }
    }
  }, [classSought]);

  const generateAdmissionNumber = (nextNumber: number, level: string, configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const levelPrefix = configToUse.levelPrefixes[level]?.prefix || 'SCH';

    if (levelPrefix) parts.push(levelPrefix);

    if (configToUse.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (configToUse.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    parts.push(nextNumber.toString().padStart(configToUse.digitCount, '0'));
    if (configToUse.suffix) parts.push(configToUse.suffix);

    return parts.join(configToUse.separator);
  };

  // Fetch next number for selected level
  useEffect(() => {
    if (!selectedLevel || !schoolId) return;

    const levelPrefix = config.levelPrefixes[selectedLevel]?.prefix || '';

    const fetchNextNumber = async () => {
      const { data, error: fetchError } = await supabase
        .from('enrolled_students')
        .select('auto_admission_number')
        .eq('school_id', schoolId)
        .ilike('auto_admission_number', `${levelPrefix}%`)
        .order('created_at', { ascending: false })
        .limit(1);

      let lastNum = 0;
      if (!fetchError && data && data.length > 0 && data[0].auto_admission_number) {
        const numMatch = data[0].auto_admission_number.match(/(\d+)(?=[^\d]*$)/);
        lastNum = numMatch ? parseInt(numMatch[1], 10) : 0;
      }

      const nextNumber = Math.max(lastNum + 1, config.startingNumber);
      onAutoNumberChange(generateAdmissionNumber(nextNumber, selectedLevel));
    };

    fetchNextNumber();
  }, [schoolId, selectedLevel]);

  useEffect(() => {
    if (classSought && autoAdmissionNumber && selectedLevel) {
      onAutoNumberChange('');
    }
  }, [classSought]);

  useEffect(() => {
    if (!autoAdmissionNumber && schoolId && selectedLevel) {
      const levelPrefix = config.levelPrefixes[selectedLevel]?.prefix || '';

      const fetchNextNumber = async () => {
        const { data, error: fetchError } = await supabase
          .from('enrolled_students')
          .select('auto_admission_number')
          .eq('school_id', schoolId)
          .ilike('auto_admission_number', `${levelPrefix}%`)
          .order('created_at', { ascending: false })
          .limit(1);

        let lastNum = 0;
        if (!fetchError && data && data.length > 0 && data[0].auto_admission_number) {
          const numMatch = data[0].auto_admission_number.match(/(\d+)(?=[^\d]*$)/);
          lastNum = numMatch ? parseInt(numMatch[1], 10) : 0;
        }

        const nextNumber = Math.max(lastNum + 1, config.startingNumber);
        onAutoNumberChange(generateAdmissionNumber(nextNumber, selectedLevel));
      };

      fetchNextNumber();
    }
  }, [autoAdmissionNumber, schoolId, selectedLevel]);

  const detectedLevel = classSought ? getSchoolLevelFromClass(classSought, config) : null;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6">Admission Numbers</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Label htmlFor="manualAdmissionNumber" className="font-medium">
            Old Admission Number
          </Label>
          <Input
            id="manualAdmissionNumber"
            value={manualAdmissionNumber}
            onChange={(e) => onManualNumberChange(e.target.value)}
            placeholder="Enter admission number manually"
          />
          <p className="text-xs text-muted-foreground">
            Enter a custom admission number if you have one
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="idPatternSelector" className="font-medium">
            ID Pattern
          </Label>
          <Select
            value={selectedLevel}
            onValueChange={(value) => {
              setSelectedLevel(value);
              onAutoNumberChange('');
            }}
          >
            <SelectTrigger id="idPatternSelector">
              <SelectValue placeholder="Select ID pattern" />
            </SelectTrigger>
            <SelectContent>
              {enabledLevels.map((level) => (
                <SelectItem key={level.key} value={level.key}>
                  {level.label} ({level.prefix})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            {detectedLevel && config.levelPrefixes[detectedLevel]?.enabled && (
              <>
                Auto-detected: <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{config.levelPrefixes[detectedLevel]?.label || detectedLevel}</Badge>
              </>
            )}
            {enabledLevels.length === 0 && (
              <span className="text-destructive">No patterns enabled. Configure in Settings → Admission</span>
            )}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="autoAdmissionNumber" className="font-medium">
            Auto-Generated Admission Number
          </Label>
          <Input
            id="autoAdmissionNumber"
            value={autoAdmissionNumber}
            readOnly
            className="bg-muted font-mono"
          />
          <p className="text-xs text-muted-foreground">
            {selectedLevel
              ? `Pattern: ${config.levelPrefixes[selectedLevel]?.label || selectedLevel} — Format configured in Settings → Admission`
              : 'Select an ID pattern to generate'}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
