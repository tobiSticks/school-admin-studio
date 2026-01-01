import { useState } from 'react';
import { Alumni } from '@/types/alumni';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AlumniFormProps {
  alumni?: Alumni;
  onSubmit: (alumni: Alumni) => void;
  onCancel: () => void;
}

export const AlumniForm = ({ alumni, onSubmit, onCancel }: AlumniFormProps) => {
  const [formData, setFormData] = useState<Partial<Alumni>>(
    alumni || {
      name: '',
      email: '',
      phone: '',
      yearOfGraduation: new Date().getFullYear(),
      classSet: '',
      gender: 'male',
      status: 'active',
      occupation: '',
      bio: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAlumni: Alumni = {
      id: alumni?.id || `a${Date.now()}`,
      name: formData.name!,
      email: formData.email!,
      phone: formData.phone!,
      yearOfGraduation: formData.yearOfGraduation!,
      classSet: formData.classSet!,
      gender: formData.gender!,
      status: formData.status!,
      occupation: formData.occupation,
      bio: formData.bio,
      dateAdded: alumni?.dateAdded || new Date().toISOString().split('T')[0],
    };
    onSubmit(newAlumni);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Year of Graduation *</Label>
          <Input
            id="year"
            type="number"
            value={formData.yearOfGraduation}
            onChange={(e) =>
              setFormData({ ...formData, yearOfGraduation: parseInt(e.target.value) })
            }
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="classSet">Class Set *</Label>
          <Input
            id="classSet"
            value={formData.classSet}
            onChange={(e) => setFormData({ ...formData, classSet: e.target.value })}
            placeholder="e.g., Class of 2020"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Gender *</Label>
          <Select
            value={formData.gender}
            onValueChange={(value: 'male' | 'female') =>
              setFormData({ ...formData, gender: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={formData.status}
            onValueChange={(value: 'active' | 'inactive' | 'archived') =>
              setFormData({ ...formData, status: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="occupation">Occupation</Label>
          <Input
            id="occupation"
            value={formData.occupation}
            onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="bio">Short Bio</Label>
        <Textarea
          id="bio"
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          rows={3}
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {alumni ? 'Update' : 'Add'} Alumni
        </Button>
      </div>
    </form>
  );
};
