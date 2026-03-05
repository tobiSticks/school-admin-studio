import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { ClassPromotionMap } from '../types/student';

interface Props {
  classMap: ClassPromotionMap[];
  onSave: (fromClass: string, toClass: string, orderIndex: number) => void;
  onDelete: (id: string) => void;
}

export const ClassMapEditor = ({ classMap, onSave, onDelete }: Props) => {
  const [fromClass, setFromClass] = useState('');
  const [toClass, setToClass] = useState('');

  const handleAdd = () => {
    if (!fromClass.trim() || !toClass.trim()) return;
    onSave(fromClass.trim(), toClass.trim(), classMap.length);
    setFromClass('');
    setToClass('');
  };

  const defaultMappings = [
    { from: 'Nursery 1', to: 'Nursery 2' },
    { from: 'Nursery 2', to: 'Nursery 3' },
    { from: 'Nursery 3', to: 'Primary 1' },
    { from: 'Primary 1', to: 'Primary 2' },
    { from: 'Primary 2', to: 'Primary 3' },
    { from: 'Primary 3', to: 'Primary 4' },
    { from: 'Primary 4', to: 'Primary 5' },
    { from: 'Primary 5', to: 'Primary 6' },
    { from: 'Primary 6', to: 'JSS 1' },
    { from: 'JSS 1', to: 'JSS 2' },
    { from: 'JSS 2', to: 'JSS 3' },
    { from: 'JSS 3', to: 'SS 1' },
    { from: 'SS 1', to: 'SS 2' },
    { from: 'SS 2', to: 'SS 3' },
  ];

  const handleLoadDefaults = () => {
    defaultMappings.forEach((m, i) => {
      if (!classMap.find(c => c.from_class === m.from)) {
        onSave(m.from, m.to, i);
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Class Progression Map</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Define how classes progress during promotion. Each class should map to the next higher class.
        </p>

        {classMap.length === 0 && (
          <div className="text-center py-8 mb-6">
            <p className="text-muted-foreground mb-4">No class mappings configured yet.</p>
            <Button onClick={handleLoadDefaults} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Load Default Nigerian School Structure
            </Button>
          </div>
        )}

        {classMap.length > 0 && (
          <div className="space-y-2 mb-6">
            {classMap.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <span className="font-medium min-w-[120px]">{m.from_class}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="font-medium min-w-[120px]">{m.to_class}</span>
                <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={() => onDelete(m.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end gap-3 pt-4 border-t">
          <div className="flex-1">
            <Label className="text-xs mb-1">From Class</Label>
            <Input value={fromClass} onChange={e => setFromClass(e.target.value)} placeholder="e.g. JSS 1" />
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground mb-3 shrink-0" />
          <div className="flex-1">
            <Label className="text-xs mb-1">To Class</Label>
            <Input value={toClass} onChange={e => setToClass(e.target.value)} placeholder="e.g. JSS 2" />
          </div>
          <Button onClick={handleAdd} disabled={!fromClass.trim() || !toClass.trim()}>
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
      </Card>
    </div>
  );
};
