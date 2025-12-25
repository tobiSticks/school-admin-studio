import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Settings2, RefreshCw, Eye, ChevronDown, ChevronUp } from 'lucide-react';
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
  const [config, setConfig] = useState<AdmissionNumberConfig>(loadConfig);
  const [showSettings, setShowSettings] = useState(false);
  const [previewNumber, setPreviewNumber] = useState('');

  // Generate admission number based on config
  const generateAdmissionNumber = (configToUse: AdmissionNumberConfig = config): string => {
    const parts: string[] = [];
    const currentYear = new Date().getFullYear();
    const lastNumber = loadLastNumber();
    const nextNumber = Math.max(lastNumber + 1, configToUse.startingNumber);

    // Add prefix
    if (configToUse.prefix) {
      parts.push(configToUse.prefix);
    }

    // Add year
    if (configToUse.yearFormat === 'full') {
      parts.push(currentYear.toString());
    } else if (configToUse.yearFormat === 'short') {
      parts.push(currentYear.toString().slice(-2));
    }

    // Add class code before number if configured
    if (configToUse.includeClassCode && configToUse.classCodePosition === 'before' && classSought) {
      const classCode = classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3);
      parts.push(classCode);
    }

    // Add sequential number
    const paddedNumber = nextNumber.toString().padStart(configToUse.digitCount, '0');
    parts.push(paddedNumber);

    // Add class code after number if configured
    if (configToUse.includeClassCode && configToUse.classCodePosition === 'after' && classSought) {
      const classCode = classSought.replace(/\s+/g, '').toUpperCase().slice(0, 3);
      parts.push(classCode);
    }

    // Add suffix
    if (configToUse.suffix) {
      parts.push(configToUse.suffix);
    }

    return parts.join(configToUse.separator);
  };

  // Update preview when config changes
  useEffect(() => {
    setPreviewNumber(generateAdmissionNumber(config));
  }, [config, classSought]);

  // Auto-generate number on mount
  useEffect(() => {
    if (!autoAdmissionNumber) {
      const newNumber = generateAdmissionNumber();
      onAutoNumberChange(newNumber);
    }
  }, []);

  const handleConfigChange = (field: keyof AdmissionNumberConfig, value: any) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    localStorage.setItem('admissionNumberConfig', JSON.stringify(newConfig));
  };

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
            Automatically generated based on your format settings
          </p>
        </div>
      </div>

      {/* Settings Toggle */}
      <div className="mt-4">
        <Button 
          type="button"
          variant="ghost" 
          className="flex items-center gap-2 text-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowSettings(prev => !prev);
          }}
        >
          <Settings2 className="h-4 w-4" />
          Customize Auto-Generation Format
          {showSettings ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        
        {showSettings && (
          <div className="mt-4 space-y-4 border rounded-lg p-4 bg-muted/30">
            {/* Preview */}
            <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
              <Eye className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Preview:</span>
              <span className="font-mono font-semibold">{previewNumber}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Prefix */}
              <div className="space-y-2">
                <Label htmlFor="prefix">Prefix</Label>
                <Input
                  id="prefix"
                  value={config.prefix}
                  onChange={(e) => handleConfigChange('prefix', e.target.value.toUpperCase())}
                  placeholder="e.g., SCH, ADM"
                  maxLength={10}
                />
              </div>

              {/* Year Format */}
              <div className="space-y-2">
                <Label htmlFor="yearFormat">Year Format</Label>
                <Select
                  value={config.yearFormat}
                  onValueChange={(value) => handleConfigChange('yearFormat', value)}
                >
                  <SelectTrigger id="yearFormat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full (2025)</SelectItem>
                    <SelectItem value="short">Short (25)</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Separator */}
              <div className="space-y-2">
                <Label htmlFor="separator">Separator</Label>
                <Select
                  value={config.separator === '' ? 'none' : config.separator}
                  onValueChange={(value) => handleConfigChange('separator', value === 'none' ? '' : value)}
                >
                  <SelectTrigger id="separator">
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

              {/* Digit Count */}
              <div className="space-y-2">
                <Label htmlFor="digitCount">Number of Digits</Label>
                <Select
                  value={config.digitCount.toString()}
                  onValueChange={(value) => handleConfigChange('digitCount', parseInt(value))}
                >
                  <SelectTrigger id="digitCount">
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

              {/* Suffix */}
              <div className="space-y-2">
                <Label htmlFor="suffix">Suffix</Label>
                <Input
                  id="suffix"
                  value={config.suffix}
                  onChange={(e) => handleConfigChange('suffix', e.target.value.toUpperCase())}
                  placeholder="e.g., STU"
                  maxLength={10}
                />
              </div>

              {/* Starting Number */}
              <div className="space-y-2">
                <Label htmlFor="startingNumber">Starting Number</Label>
                <Input
                  id="startingNumber"
                  type="number"
                  min={1}
                  value={config.startingNumber}
                  onChange={(e) => handleConfigChange('startingNumber', parseInt(e.target.value) || 1)}
                />
              </div>
            </div>

            {/* Class Code Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Switch
                  id="includeClassCode"
                  checked={config.includeClassCode}
                  onCheckedChange={(checked) => handleConfigChange('includeClassCode', checked)}
                />
                <Label htmlFor="includeClassCode" className="cursor-pointer">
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

            <Button
              type="button"
              variant="secondary"
              onClick={handleRegenerateNumber}
              className="w-full"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Apply & Generate New Number
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AdmissionNumberSection;
