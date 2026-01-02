/**
 * Create School Dialog Component
 * Creates schools in the database with proper tenant isolation
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useSchools } from '../hooks/useSchools';

const schoolSchema = z.object({
  name: z.string().min(3, 'School name must be at least 3 characters'),
  slug: z.string().min(3, 'School code must be at least 3 characters').max(50).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  domain: z.string().optional(),
  subscription_plan: z.enum(['basic', 'standard', 'premium', 'enterprise']),
  max_students: z.number().min(1).default(100),
  max_staff: z.number().min(1).default(20),
});

type SchoolFormData = z.infer<typeof schoolSchema>;

interface CreateSchoolDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSchoolCreated?: () => void;
}

export function CreateSchoolDialog({ open, onOpenChange, onSchoolCreated }: CreateSchoolDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createSchool } = useSchools();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SchoolFormData>({
    resolver: zodResolver(schoolSchema),
    defaultValues: {
      subscription_plan: 'standard',
      max_students: 100,
      max_staff: 20,
    },
  });

  // Auto-generate slug from name
  const watchName = watch('name');
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const onSubmit = async (data: SchoolFormData) => {
    setIsSubmitting(true);
    
    const result = await createSchool({
      name: data.name,
      slug: data.slug,
      email: data.email,
      phone: data.phone,
      address: data.address,
      domain: data.domain,
      subscription_plan: data.subscription_plan,
      max_students: data.max_students,
      max_staff: data.max_staff,
    });

    if (result.success) {
      toast.success('School created successfully!', {
        description: `${data.name} has been added to the system with isolated data storage.`,
      });
      
      onSchoolCreated?.();
      reset();
      onOpenChange(false);
    } else {
      toast.error('Failed to create school', {
        description: result.error || 'An unexpected error occurred.',
      });
    }
    
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New School (Tenant)</DialogTitle>
          <DialogDescription>
            Add a new school to the iSOS platform. Each school will have completely isolated data.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">School Name</Label>
              <Input
                id="name"
                placeholder="e.g., Lagos International Academy"
                {...register('name', {
                  onChange: (e) => {
                    const slug = generateSlug(e.target.value);
                    setValue('slug', slug);
                  }
                })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">School Slug (Unique ID)</Label>
              <Input
                id="slug"
                placeholder="e.g., lagos-international-academy"
                {...register('slug')}
              />
              {errors.slug && (
                <p className="text-xs text-destructive">{errors.slug.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="e.g., admin@school.edu.ng"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="e.g., +234 801 234 5678"
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="e.g., 123 Victoria Island, Lagos, Nigeria"
                {...register('address')}
              />
              {errors.address && (
                <p className="text-xs text-destructive">{errors.address.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Custom Domain (Optional)</Label>
              <Input
                id="domain"
                placeholder="e.g., school.edu.ng"
                {...register('domain')}
              />
              {errors.domain && (
                <p className="text-xs text-destructive">{errors.domain.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="subscription_plan">Subscription Plan</Label>
              <Select 
                defaultValue="standard"
                onValueChange={(value: 'basic' | 'standard' | 'premium' | 'enterprise') => 
                  setValue('subscription_plan', value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic - ₦50,000/month</SelectItem>
                  <SelectItem value="standard">Standard - ₦100,000/month</SelectItem>
                  <SelectItem value="premium">Premium - ₦200,000/month</SelectItem>
                  <SelectItem value="enterprise">Enterprise - Custom pricing</SelectItem>
                </SelectContent>
              </Select>
              {errors.subscription_plan && (
                <p className="text-xs text-destructive">{errors.subscription_plan.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_students">Max Students</Label>
              <Input
                id="max_students"
                type="number"
                min={1}
                {...register('max_students', { valueAsNumber: true })}
              />
              {errors.max_students && (
                <p className="text-xs text-destructive">{errors.max_students.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_staff">Max Staff</Label>
              <Input
                id="max_staff"
                type="number"
                min={1}
                {...register('max_staff', { valueAsNumber: true })}
              />
              {errors.max_staff && (
                <p className="text-xs text-destructive">{errors.max_staff.message}</p>
              )}
            </div>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg border">
            <p className="text-sm text-muted-foreground">
              <strong>Data Isolation:</strong> Each school's data is completely isolated. 
              Students, staff, and all records are scoped to this school only. 
              No data can be accessed across schools.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create School
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
