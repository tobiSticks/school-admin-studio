import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
import { loadAdmissionConfig, getSchoolLevelFromClass, type SchoolLevel, type AdmissionNumberConfig } from '@/modules/settings/components/AdmissionSettingsTab';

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

  // Generate admission number based on config and level
  const generateAdmissionNumber = (nextNumber: number, level: SchoolLevel, configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const levelPrefix = configToUse.levelPrefixes[level]?.prefix || 'SCH';

    if (levelPrefix) parts.push(levelPrefix);

    if (configToUse.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (configToUse.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    const paddedNumber = nextNumber.toString().padStart(configToUse.digitCount, '0');
    parts.push(paddedNumber);

    if (configToUse.suffix) parts.push(configToUse.suffix);

    return parts.join(configToUse.separator);
  };

  // Fetch the last sequential number for this level from DB
  // Re-runs when autoAdmissionNumber becomes empty (after form reset) or classSought changes
  useEffect(() => {
    if (!autoAdmissionNumber && schoolId && classSought) {
      const level = getSchoolLevelFromClass(classSought);
      const levelPrefix = config.levelPrefixes[level]?.prefix || '';

      const fetchNextNumber = async () => {
        // Get students of the same level by matching the prefix in auto_admission_number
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
        const newNumber = generateAdmissionNumber(nextNumber, level);
        onAutoNumberChange(newNumber);
      };

      fetchNextNumber();
    }
  }, [schoolId, autoAdmissionNumber, classSought]);

  // When classSought changes and we already have an auto number, regenerate
  useEffect(() => {
    if (classSought && autoAdmissionNumber) {
      // Reset to trigger re-generation with new level
      onAutoNumberChange('');
    }
  }, [classSought]);

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6">Admission Numbers</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manual Input */}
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

        {/* Auto-generated */}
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
            {classSought ? `Level: ${getSchoolLevelFromClass(classSought).toUpperCase()}` : 'Select a class to generate'} — Format configured in Settings → Admission
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
