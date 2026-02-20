import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { AdmissionNumberConfig } from '../types';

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

// Load last used number from localStorage
const loadLastNumber = (): number => {
  const saved = localStorage.getItem('admissionLastNumber');
  return saved ? parseInt(saved, 10) : 0;
};

const AdmissionNumberSection = ({
  manualAdmissionNumber,
  autoAdmissionNumber,
  classSought,
  onManualNumberChange,
  onAutoNumberChange,
}: AdmissionNumberSectionProps) => {
  const [config] = useState<AdmissionNumberConfig>(loadConfig);

  // Generate admission number based on config
  const generateAdmissionNumber = (configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const lastNumber = loadLastNumber();
    const nextNumber = Math.max(lastNumber + 1, configToUse.startingNumber);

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

  // Auto-generate number on mount
  useEffect(() => {
    if (!autoAdmissionNumber) {
      const newNumber = generateAdmissionNumber();
      onAutoNumberChange(newNumber);
    }
  }, []);

  const handleRegenerateNumber = () => {
    const newNumber = generateAdmissionNumber();
    onAutoNumberChange(newNumber);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6">Admission Numbers</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manual Input */}
        <div className="space-y-2">
          <Label htmlFor="manualAdmissionNumber" className="font-medium">
            Manual Admission Number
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
          <div className="flex gap-2">
            <Input
              id="autoAdmissionNumber"
              value={autoAdmissionNumber}
              readOnly
              className="bg-muted font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleRegenerateNumber}
              title="Regenerate"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Format can be configured in Settings → Admission
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
