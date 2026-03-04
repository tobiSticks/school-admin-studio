import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  LayoutTemplate, ChevronDown, ChevronUp, Eye, EyeOff, GripVertical,
  Plus, Trash2, Save, RotateCcw, Pencil, Asterisk
} from 'lucide-react';
import {
  FormSectionConfig, FormFieldConfig, EnrollmentFormConfig, FieldType,
  loadFormConfig, saveFormConfig, defaultFormConfig,
} from '@/modules/administratives/administrative-modules/types/form-config';

const fieldTypeLabels: Record<FieldType, string> = {
  text: 'Text', number: 'Number', date: 'Date', select: 'Dropdown',
  textarea: 'Text Area', radio: 'Radio', email: 'Email', tel: 'Phone', nigerian_state: 'Nigerian State', language: 'Language', religion: 'Religion', nigerian_class: 'Nigerian Class', occupation: 'Occupation', nationality: 'Nationality', lga: 'LGA (by State)',
};

export const FormBuilderSettings = () => {
  const [config, setConfig] = useState<EnrollmentFormConfig>(loadFormConfig);
  const [addFieldSection, setAddFieldSection] = useState<string | null>(null);
  const [newField, setNewField] = useState({ label: '', type: 'text' as FieldType, options: '' });
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const { toast } = useToast();

  const updateSection = useCallback((sectionId: string, updates: Partial<FormSectionConfig>) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, ...updates } : s),
    }));
  }, []);

  const updateField = useCallback((sectionId: string, fieldId: string, updates: Partial<FormFieldConfig>) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId
          ? { ...s, fields: s.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f) }
          : s
      ),
    }));
  }, []);

  const moveSection = useCallback((sectionId: string, direction: 'up' | 'down') => {
    setConfig(prev => {
      const sorted = [...prev.sections].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex(s => s.id === sectionId);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const temp = sorted[idx].order;
      sorted[idx] = { ...sorted[idx], order: sorted[swapIdx].order };
      sorted[swapIdx] = { ...sorted[swapIdx], order: temp };
      return { ...prev, sections: sorted };
    });
  }, []);

  const moveField = useCallback((sectionId: string, fieldIdx: number, direction: 'up' | 'down') => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s => {
        if (s.id !== sectionId) return s;
        const fields = [...s.fields];
        const swapIdx = direction === 'up' ? fieldIdx - 1 : fieldIdx + 1;
        if (swapIdx < 0 || swapIdx >= fields.length) return s;
        [fields[fieldIdx], fields[swapIdx]] = [fields[swapIdx], fields[fieldIdx]];
        return { ...s, fields };
      }),
    }));
  }, []);

  const addCustomField = useCallback(() => {
    if (!newField.label.trim() || !addFieldSection) return;
    const fieldId = `custom_${Date.now()}`;
    const formDataKey = `custom_${newField.label.toLowerCase().replace(/\s+/g, '_')}`;
    const field: FormFieldConfig = {
      id: fieldId,
      label: newField.label.trim(),
      type: newField.type,
      required: false,
      visible: true,
      placeholder: `Enter ${newField.label.toLowerCase()}`,
      formDataKey,
      isCustom: true,
      options: (newField.type === 'select' || newField.type === 'radio')
        ? newField.options.split(',').map(o => o.trim()).filter(Boolean)
        : undefined,
    };
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === addFieldSection ? { ...s, fields: [...s.fields, field] } : s
      ),
    }));
    setNewField({ label: '', type: 'text', options: '' });
    setAddFieldSection(null);
  }, [newField, addFieldSection]);

  const removeField = useCallback((sectionId: string, fieldId: string) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
      ),
    }));
  }, []);

  const addCustomSection = useCallback(() => {
    if (!newSectionTitle.trim()) return;
    const sectionId = `custom_section_${Date.now()}`;
    const maxOrder = Math.max(...config.sections.map(s => s.order), -1);
    setConfig(prev => ({
      ...prev,
      sections: [...prev.sections, {
        id: sectionId,
        title: newSectionTitle.trim(),
        visible: true,
        order: maxOrder + 1,
        fields: [],
        isCustom: true,
      }],
    }));
    setNewSectionTitle('');
    setAddSectionOpen(false);
  }, [newSectionTitle, config.sections]);

  const removeSection = useCallback((sectionId: string) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
    }));
  }, []);

  const handleSave = () => {
    saveFormConfig(config);
    toast({ title: 'Form Layout Saved', description: 'The enrollment form has been updated for this school.' });
  };

  const handleReset = () => {
    setConfig(defaultFormConfig);
    saveFormConfig(defaultFormConfig);
    toast({ title: 'Form Reset', description: 'Enrollment form restored to default layout.', variant: 'destructive' });
  };

  const sortedSections = [...config.sections].sort((a, b) => a.order - b.order);
  const editableSections = sortedSections.filter(s => s.fields.length > 0 || s.isCustom);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutTemplate className="h-5 w-5" />
          Enrollment Form Builder
        </CardTitle>
        <CardDescription>
          Customize which sections and fields appear on your school's Admission &amp; Enrollment form.
          Rename labels, toggle visibility, set required fields, reorder, and add custom fields.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Section list */}
        {sortedSections.map((section, sIdx) => {
          const isSpecial = section.id === 'admission_numbers' || section.id === 'picture_upload';
          return (
            <Collapsible key={section.id} defaultOpen={!isSpecial}>
              <div className="border border-border rounded-lg">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50 rounded-t-lg">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-sm">{section.title}</span>
                      {section.isCustom && <Badge variant="secondary" className="text-xs">Custom</Badge>}
                      {!section.visible && <Badge variant="outline" className="text-xs">Hidden</Badge>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); moveSection(section.id, 'up'); }} disabled={sIdx === 0}>
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); moveSection(section.id, 'down'); }} disabled={sIdx === sortedSections.length - 1}>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                      <Switch
                        checked={section.visible}
                        onCheckedChange={(v) => updateSection(section.id, { visible: v })}
                        onClick={(e) => e.stopPropagation()}
                        className="ml-2"
                      />
                      {section.isCustom && (
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); removeSection(section.id); }}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  {isSpecial ? (
                    <div className="px-4 pb-3 text-xs text-muted-foreground">
                      This section uses a dedicated component. Toggle visibility above.
                    </div>
                  ) : (
                    <div className="px-3 pb-3 space-y-1">
                      <Separator />
                      {section.fields.map((field, fIdx) => (
                        <div key={field.id} className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-muted/30 text-sm">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveField(section.id, fIdx, 'up')} disabled={fIdx === 0}>
                              <ChevronUp className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveField(section.id, fIdx, 'down')} disabled={fIdx === section.fields.length - 1}>
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex-1 flex items-center gap-2 min-w-0">
                            <Input
                              value={field.label}
                              onChange={(e) => updateField(section.id, field.id, { label: e.target.value })}
                              className="h-7 text-xs flex-1 min-w-[120px]"
                            />
                            <Badge variant="outline" className="text-[10px] shrink-0">{fieldTypeLabels[field.type]}</Badge>
                            {field.isCustom && <Badge variant="secondary" className="text-[10px] shrink-0">Custom</Badge>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center gap-1" title="Required">
                              <Asterisk className={`h-3 w-3 ${field.required ? 'text-destructive' : 'text-muted-foreground/40'}`} />
                              <Switch
                                checked={field.required}
                                onCheckedChange={(v) => updateField(section.id, field.id, { required: v })}
                                className="scale-75"
                              />
                            </div>
                            <div className="flex items-center gap-1" title="Visible">
                              {field.visible ? <Eye className="h-3 w-3 text-muted-foreground" /> : <EyeOff className="h-3 w-3 text-muted-foreground/40" />}
                              <Switch
                                checked={field.visible}
                                onCheckedChange={(v) => updateField(section.id, field.id, { visible: v })}
                                className="scale-75"
                              />
                            </div>
                            {field.isCustom && (
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeField(section.id, field.id)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                      {/* Add field button */}
                      <Dialog open={addFieldSection === section.id} onOpenChange={(open) => { if (!open) setAddFieldSection(null); }}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full mt-1 text-xs" onClick={() => setAddFieldSection(section.id)}>
                            <Plus className="h-3 w-3 mr-1" /> Add Custom Field
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Custom Field to "{section.title}"</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-2">
                            <div className="space-y-2">
                              <Label>Field Label</Label>
                              <Input value={newField.label} onChange={(e) => setNewField(p => ({ ...p, label: e.target.value }))} placeholder="e.g., Blood Group" />
                            </div>
                            <div className="space-y-2">
                              <Label>Field Type</Label>
                              <Select value={newField.type} onValueChange={(v) => setNewField(p => ({ ...p, type: v as FieldType }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {Object.entries(fieldTypeLabels).map(([k, v]) => (
                                    <SelectItem key={k} value={k}>{v}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            {(newField.type === 'select' || newField.type === 'radio') && (
                              <div className="space-y-2">
                                <Label>Options (comma-separated)</Label>
                                <Input value={newField.options} onChange={(e) => setNewField(p => ({ ...p, options: e.target.value }))} placeholder="e.g., A+, A-, B+, O+" />
                              </div>
                            )}
                          </div>
                          <DialogFooter>
                            <Button onClick={addCustomField} disabled={!newField.label.trim()}>
                              <Plus className="h-4 w-4 mr-1" /> Add Field
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}

        {/* Add custom section */}
        <Dialog open={addSectionOpen} onOpenChange={setAddSectionOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" /> Add Custom Section
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Section</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label>Section Title</Label>
              <Input value={newSectionTitle} onChange={(e) => setNewSectionTitle(e.target.value)} placeholder="e.g., Medical Information" />
            </div>
            <DialogFooter>
              <Button onClick={addCustomSection} disabled={!newSectionTitle.trim()}>
                <Plus className="h-4 w-4 mr-1" /> Add Section
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Separator />

        <div className="flex gap-2">
          <Button onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" /> Save Form Layout
          </Button>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" /> Reset to Default
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
