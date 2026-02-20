import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Eye, RefreshCw, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

const loadConfig = (): AdmissionNumberConfig => {
  const saved = localStorage.getItem('admissionNumberConfig');
  return saved ? { ...defaultConfig, ...JSON.parse(saved) } : defaultConfig;
};

const generatePreview = (config: AdmissionNumberConfig): string => {
  const parts: string[] = [];
  const currentYear = new Date().getFullYear();

  if (config.prefix) parts.push(config.prefix);

  if (config.yearFormat === 'full') parts.push(currentYear.toString());
  else if (config.yearFormat === 'short') parts.push(currentYear.toString().slice(-2));

  if (config.includeClassCode && config.classCodePosition === 'before') parts.push('JSS');

  const paddedNumber = config.startingNumber.toString().padStart(config.digitCount, '0');
  parts.push(paddedNumber);

  if (config.includeClassCode && config.classCodePosition === 'after') parts.push('JSS');

  if (config.suffix) parts.push(config.suffix);

  return parts.join(config.separator);
};

export const AdmissionSettingsTab = () => {
  const [config, setConfig] = useState<AdmissionNumberConfig>(loadConfig);
  const [preview, setPreview] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    setPreview(generatePreview(config));
  }, [config]);

  const handleChange = (field: keyof AdmissionNumberConfig, value: any) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    localStorage.setItem('admissionNumberConfig', JSON.stringify(newConfig));
  };

  const handleResetCounter = () => {
    localStorage.setItem('admissionLastNumber', '0');
    toast({
      title: 'Counter Reset',
      description: 'The admission number counter has been reset to 0.',
    });
  };

  const handleResetConfig = () => {
    setConfig(defaultConfig);
    localStorage.setItem('admissionNumberConfig', JSON.stringify(defaultConfig));
    toast({
      title: 'Format Reset',
      description: 'Admission number format restored to defaults.',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Admission Number Auto-Generation Format
          </CardTitle>
          <CardDescription>
            Configure how admission numbers are automatically generated for new students.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Live Preview */}
          <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-lg border border-primary/20">
            <Eye className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-sm text-muted-foreground">Live Preview</p>
              <p className="font-mono text-lg font-semibold">{preview}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Prefix */}
            <div className="space-y-2">
              <Label htmlFor="s-prefix">Prefix</Label>
              <Input
                id="s-prefix"
                value={config.prefix}
                onChange={(e) => handleChange('prefix', e.target.value.toUpperCase())}
                placeholder="e.g., SCH, ADM"
                maxLength={10}
              />
              <p className="text-xs text-muted-foreground">School or institution code</p>
            </div>

            {/* Year Format */}
            <div className="space-y-2">
              <Label htmlFor="s-yearFormat">Year Format</Label>
              <Select
                value={config.yearFormat}
                onValueChange={(value) => handleChange('yearFormat', value)}
              >
                <SelectTrigger id="s-yearFormat">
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
              <Label htmlFor="s-separator">Separator</Label>
              <Select
                value={config.separator === '' ? 'none' : config.separator}
                onValueChange={(value) => handleChange('separator', value === 'none' ? '' : value)}
              >
                <SelectTrigger id="s-separator">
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
              <Label htmlFor="s-digitCount">Number of Digits</Label>
              <Select
                value={config.digitCount.toString()}
                onValueChange={(value) => handleChange('digitCount', parseInt(value))}
              >
                <SelectTrigger id="s-digitCount">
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
              <Label htmlFor="s-suffix">Suffix</Label>
              <Input
                id="s-suffix"
                value={config.suffix}
                onChange={(e) => handleChange('suffix', e.target.value.toUpperCase())}
                placeholder="e.g., STU"
                maxLength={10}
              />
            </div>

            {/* Starting Number */}
            <div className="space-y-2">
              <Label htmlFor="s-startingNumber">Starting Number</Label>
              <Input
                id="s-startingNumber"
                type="number"
                min={1}
                value={config.startingNumber}
                onChange={(e) => handleChange('startingNumber', parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          {/* Class Code Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <Switch
                id="s-includeClassCode"
                checked={config.includeClassCode}
                onCheckedChange={(checked) => handleChange('includeClassCode', checked)}
              />
              <Label htmlFor="s-includeClassCode" className="cursor-pointer">
                Include Class Code
              </Label>
            </div>

            {config.includeClassCode && (
              <div className="flex items-center gap-2">
                <Label>Position:</Label>
                <Select
                  value={config.classCodePosition}
                  onValueChange={(value) => handleChange('classCodePosition', value)}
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

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-border">
            <Button variant="outline" onClick={handleResetCounter} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Reset Counter
            </Button>
            <Button variant="outline" onClick={handleResetConfig} className="gap-2">
              Reset to Defaults
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
