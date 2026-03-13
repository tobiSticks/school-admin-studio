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

const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo',
  'Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa',
  'Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba',
  'Yobe','Zamfara'
];

interface AlumniFormProps {
  alumni?: Alumni;
  onSubmit: (data: Partial<Alumni>) => void;
  onCancel: () => void;
}

export const AlumniForm = ({ alumni, onSubmit, onCancel }: AlumniFormProps) => {
  const [formData, setFormData] = useState<Partial<Alumni>>(
    alumni || {
      name: '',
      email: '',
      phone: '',
      year_of_graduation: new Date().getFullYear(),
      class_set: '',
      gender: 'male',
      status: 'active',
      occupation: '',
      company: '',
      location_state: '',
      location_city: '',
      bio: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input id="name" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input id="phone" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Year of Graduation *</Label>
          <Input id="year" type="number" value={formData.year_of_graduation || ''} onChange={(e) => setFormData({ ...formData, year_of_graduation: parseInt(e.target.value) })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="classSet">Class Set *</Label>
          <Input id="classSet" value={formData.class_set || ''} onChange={(e) => setFormData({ ...formData, class_set: e.target.value })} placeholder="e.g., Class of 2020" required />
        </div>
        <div className="space-y-2">
          <Label>Gender *</Label>
          <Select value={formData.gender || 'male'} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Status *</Label>
          <Select value={formData.status || 'active'} onValueChange={(v) => setFormData({ ...formData, status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="occupation">Occupation</Label>
          <Input id="occupation" value={formData.occupation || ''} onChange={(e) => setFormData({ ...formData, occupation: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company">Company / Organization</Label>
          <Input id="company" value={formData.company || ''} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>State of Residence</Label>
          <Select value={formData.location_state || ''} onValueChange={(v) => setFormData({ ...formData, location_state: v })}>
            <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent>
              {NIGERIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" value={formData.location_city || ''} onChange={(e) => setFormData({ ...formData, location_city: e.target.value })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="bio">Short Bio</Label>
        <Textarea id="bio" value={formData.bio || ''} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} rows={3} />
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{alumni ? 'Update' : 'Add'} Alumni</Button>
      </div>
    </form>
  );
};
