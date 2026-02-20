import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RefreshCw, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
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

const loadConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem('admissionNumberConfig');
  return saved ? { ...defaultConfig, ...JSON.parse(saved) } : defaultConfig;
};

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

  const generateAdmissionNumber = (configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const lastNumber = loadLastNumber();
    const nextNumber = Math.max(lastNumber + 1, configToUse.startingNumber);

    if (configToUse.prefix) parts.push(configToUse.prefix);

    if (configToUse.yearFormat === 'full') parts.push(currentYear.toString());
    else if (configToUse.yearFormat === 'short') parts.push(currentYear.toString().slice(-2));

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'before' && classSought) {
      parts.push(classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3));
    }

    parts.push(nextNumber.toString().padStart(configToUse.digitCount, '0'));

    if (configToUse.includeClassCode && configToUse.classCodePosition === 'after' && classSought) {
      parts.push(classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3));
    }

    if (configToUse.suffix) parts.push(configToUse.suffix);

    return parts.join(configToUse.separator);
  };

  useEffect(() => {
    if (!autoAdmissionNumber) {
      onAutoNumberChange(generateAdmissionNumber());
    }
  }, []);

  const handleRegenerateNumber = () => {
    onAutoNumberChange(generateAdmissionNumber());
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Admission Numbers</h3>
        <Link to="/settings">
          <Button type="button" variant="ghost" size="sm" className="gap-2 text-sm text-muted-foreground">
            <Settings2 className="h-4 w-4" />
            Configure Format
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <Button type="button" variant="outline" size="icon" onClick={handleRegenerateNumber}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Generated based on format in Settings → Admission
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
