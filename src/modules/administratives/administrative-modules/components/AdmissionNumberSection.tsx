import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AdmissionNumberConfig } from '../types';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';

interface AdmissionNumberSectionProps {
  manualAdmissionNumber: string;
  autoAdmissionNumber: string;
  classSought: string;
  onManualNumberChange: (number: string) => void;
  onAutoNumberChange: (number: string) => void;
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

// Load saved config from localStorage
const loadConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem('admissionNumberConfig');
  return saved ? JSON.parse(saved) : defaultConfig;
};

const AdmissionNumberSection = ({
  manualAdmissionNumber,
  autoAdmissionNumber,
  classSought,
  onManualNumberChange,
  onAutoNumberChange,
}: AdmissionNumberSectionProps) => {
  const [config] = useState<AdmissionNumberConfig>(loadConfig);
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  // Generate admission number based on config and DB count
  const generateAdmissionNumber = (nextNumber: number, configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();

    if (configToUse.prefix) parts.push(configToUse.prefix);

    if (configToUse.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (configToUse.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'before' && classSought) {
      const classCode = classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3);
      parts.push(classCode);
    }

    const paddedNumber = nextNumber.toString().padStart(configToUse.digitCount, '0');
    parts.push(paddedNumber);

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'after' && classSought) {
      const classCode = classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3);
      parts.push(classCode);
    }

    if (configToUse.suffix) parts.push(configToUse.suffix);

    return parts.join(configToUse.separator);
  };

  // Fetch the count of enrolled students from DB to determine next number
  // Re-runs when autoAdmissionNumber becomes empty (after form reset)
  useEffect(() => {
    if (!autoAdmissionNumber && schoolId) {
      const fetchNextNumber = async () => {
        // First try to get the last sequential number from the most recent enrollment
        const { data, error: fetchError } = await supabase
          .from('enrolled_students')
          .select('auto_admission_number')
          .eq('school_id', schoolId)
          .order('created_at', { ascending: false })
          .limit(1);

        let lastNum = 0;
        if (!fetchError && data && data.length > 0 && data[0].auto_admission_number) {
          const numMatch = data[0].auto_admission_number.match(/(\d+)(?=[^\d]*$)/);
          lastNum = numMatch ? parseInt(numMatch[1], 10) : 0;
          // Sync to localStorage for settings page
          localStorage.setItem('admissionLastNumber', lastNum.toString());
        }

        const nextNumber = Math.max(lastNum + 1, config.startingNumber);
        const newNumber = generateAdmissionNumber(nextNumber);
        onAutoNumberChange(newNumber);
      };

      fetchNextNumber();
    }
  }, [schoolId, autoAdmissionNumber]);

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
            Format can be configured in Settings → Admission
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
