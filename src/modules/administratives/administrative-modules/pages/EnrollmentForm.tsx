import { useState, useMemo, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdmissionHeader from '../components/AdmissionHeader';
import PictureUpload from '../components/PictureUpload';
import AdmissionNumberSection from '../components/AdmissionNumberSection';
import NigerianStateCombobox from '../components/NigerianStateCombobox';
import LanguageCombobox from '../components/LanguageCombobox';
import ReligionCombobox from '../components/ReligionCombobox';
import NigerianClassCombobox from '../components/NigerianClassCombobox';
import OccupationCombobox from '../components/OccupationCombobox';
import NationalityCombobox from '../components/NationalityCombobox';
import LGACombobox from '../components/LGACombobox';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { useEnrollment } from '../context/EnrollmentContext';
import { EnrolledStudent } from '../types';
import { loadFormConfig, FormFieldConfig, FormSectionConfig } from '../types/form-config';

const DynamicField = ({
  field,
  value,
  onChange,
  formData,
}: {
  field: FormFieldConfig;
  value: string;
  onChange: (val: string) => void;
  formData?: Record<string, string>;
}) => {
  const labelText = `${field.label}${field.required ? ' *' : ''}`;
  const colClass = field.colSpan === 3 ? 'md:col-span-3' : field.colSpan === 2 ? 'md:col-span-2' : '';

  switch (field.type) {
    case 'language':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <LanguageCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'religion':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <ReligionCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'nigerian_class':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <NigerianClassCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'occupation':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <OccupationCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'nigerian_state':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <NigerianStateCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'nationality':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <NationalityCombobox id={field.id} value={value} onChange={onChange} placeholder={field.placeholder} />
        </div>
      );
    case 'lga': {
      const stateKey = field.stateRef || 'stateOfOrigin';
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <LGACombobox
            id={field.id}
            value={value}
            onChange={onChange}
            stateOfOrigin={formData?.[stateKey] || ''}
            placeholder={field.placeholder}
          />
        </div>
      );
    }
    case 'textarea':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <Textarea id={field.id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className="min-h-[100px]" />
        </div>
      );
    case 'select':
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={field.id}><SelectValue placeholder={`Select ${field.label.toLowerCase()}`} /></SelectTrigger>
            <SelectContent>
              {(field.options || []).map(opt => (
                <SelectItem key={opt} value={opt.toLowerCase()}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );
    case 'radio':
      return (
        <div className={`space-y-3 ${colClass}`}>
          <Label className="text-base">{labelText}</Label>
          <RadioGroup value={value} onValueChange={onChange} className="flex gap-6">
            {(field.options || ['Yes', 'No']).map(opt => (
              <div key={opt} className="flex items-center space-x-2">
                <RadioGroupItem value={opt.toLowerCase()} id={`${field.id}-${opt.toLowerCase()}`} />
                <Label htmlFor={`${field.id}-${opt.toLowerCase()}`} className="font-normal cursor-pointer">{opt}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      );
    default: {
      const isAgeField = field.id === 'age';
      return (
        <div className={`space-y-2 ${colClass}`}>
          <Label htmlFor={field.id}>{labelText}</Label>
          <Input
            id={field.id}
            type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : field.type === 'tel' ? 'tel' : 'text'}
            value={value}
            onChange={(e) => !isAgeField && onChange(e.target.value)}
            placeholder={isAgeField ? 'Auto-calculated from DOB' : field.placeholder}
            readOnly={isAgeField}
            className={isAgeField ? 'bg-muted cursor-not-allowed' : ''}
          />
        </div>
      );
    }
  }
};

const EnrollmentForm = () => {
  const { addStudent } = useEnrollment();
  const [picture, setPicture] = useState<string | null>(null);
  const [manualAdmissionNumber, setManualAdmissionNumber] = useState('');
  const [autoAdmissionNumber, setAutoAdmissionNumber] = useState('');
  
  const formConfig = useMemo(() => loadFormConfig(), []);
  const sortedSections = useMemo(
    () => [...formConfig.sections].filter(s => s.visible).sort((a, b) => a.order - b.order),
    [formConfig]
  );

  // Build initial form data from config
  const buildInitialData = () => {
    const data: Record<string, string> = {};
    formConfig.sections.forEach(s => {
      s.fields.forEach(f => {
        if (f.type === 'radio') data[f.formDataKey] = 'no';
        else if (f.type === 'nationality') data[f.formDataKey] = 'Nigerian';
        else data[f.formDataKey] = '';
      });
    });
    return data;
  };

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserId(data.user.id);
    });
  }, []);

  const [formData, setFormData] = useState<Record<string, string>>(buildInitialData);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // Auto-calculate age when date of birth changes
      // Auto-clear LGA when state of origin changes
      if (field === 'stateOfOrigin') {
        updated.lga = '';
      }
      if (field === 'fatherState') {
        updated.fatherLga = '';
      }
      if (field === 'motherState') {
        updated.motherLga = '';
      }
      if (field === 'dob' && value) {
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (age >= 0) {
          updated.age = age.toString();
        }
      }
      return updated;
    });
  };

  const handleSubmit = () => {
    // Validate required fields from config
    const requiredFields = formConfig.sections
      .flatMap(s => s.fields)
      .filter(f => f.required && f.visible);

    const missing = requiredFields.filter(f => !formData[f.formDataKey]?.trim());
    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.map(f => f.label).join(', ')}`);
      return;
    }

    if (!manualAdmissionNumber && !autoAdmissionNumber) {
      toast.error('Please provide at least one admission number');
      return;
    }

    const newStudent: EnrolledStudent = {
      id: crypto.randomUUID(),
      manualAdmissionNumber,
      autoAdmissionNumber,
      surname: formData.surname || '',
      firstName: formData.firstName || '',
      middleName: formData.middleName || '',
      sex: formData.sex || '',
      age: parseInt(formData.age) || 0,
      dob: formData.dob || '',
      placeOfBirth: formData.placeOfBirth || '',
      language: formData.language || '',
      stateOfOrigin: formData.stateOfOrigin || '',
      lga: formData.lga || '',
      nationality: formData.nationality || '',
      religion: formData.religion || '',
      previousSchools: formData.previousSchools || '',
      classCompleted: formData.classCompleted || '',
      classSought: formData.classSought || '',
      fatherName: [formData.fatherSurname, formData.fatherFirstName, formData.fatherMiddleName].filter(Boolean).join(' ') || '',
      fatherOccupation: formData.fatherOccupation || '',
      fatherState: formData.fatherState || '',
      fatherNationality: formData.fatherNationality || '',
      fatherPhone: formData.fatherPhone || '',
      fatherEmail: formData.fatherEmail || '',
      fatherWorkplace: formData.fatherWorkplace || '',
      fatherResidence: formData.fatherResidence || '',
      motherName: [formData.motherSurname, formData.motherFirstName, formData.motherMiddleName].filter(Boolean).join(' ') || '',
      motherOccupation: formData.motherOccupation || '',
      motherState: formData.motherState || '',
      motherNationality: formData.motherNationality || '',
      motherPhone: formData.motherPhone || '',
      motherEmail: formData.motherEmail || '',
      motherWorkplace: formData.motherWorkplace || '',
      hasDisability: formData.hasDisability || 'no',
      hasLearningDisability: formData.hasLearningDisability || 'no',
      pickupPerson: formData.pickupPerson || '',
      pickupOtherName: formData.pickupOtherName || '',
      pickupOtherPhone: formData.pickupOtherPhone || '',
      pickupOtherRelationship: formData.pickupOtherRelationship || '',
      picture,
      enrollmentDate: new Date().toISOString(),
      enrolledBy: userId || '',
    };

    if (autoAdmissionNumber) {
      const lastNumber = localStorage.getItem('admissionLastNumber');
      const currentNumber = lastNumber ? parseInt(lastNumber, 10) : 0;
      localStorage.setItem('admissionLastNumber', (currentNumber + 1).toString());
    }

    addStudent(newStudent);
    const displayNumber = manualAdmissionNumber && autoAdmissionNumber
      ? `Manual: ${manualAdmissionNumber}, Auto: ${autoAdmissionNumber}`
      : manualAdmissionNumber || autoAdmissionNumber;
    toast.success(`Student ${formData.firstName} ${formData.surname} enrolled successfully with admission number: ${displayNumber}`);

    setFormData(buildInitialData());
    setPicture(null);
    setManualAdmissionNumber('');
    setAutoAdmissionNumber('');
  };

  const copyAddressFromFather = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      motherWorkplace: prev.fatherWorkplace || '',
      motherResidence: prev.fatherResidence || '',
    }));
  }, []);

  const copyWorkplaceFromFather = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      motherWorkplace: prev.fatherWorkplace || '',
    }));
  }, []);

  const copyResidenceFromFather = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      motherResidence: prev.fatherResidence || '',
    }));
  }, []);

  const renderSection = (section: FormSectionConfig) => {
    // Special sections handled by dedicated components
    if (section.id === 'admission_numbers') {
      return (
        <AdmissionNumberSection
          key={section.id}
          manualAdmissionNumber={manualAdmissionNumber}
          autoAdmissionNumber={autoAdmissionNumber}
          classSought={formData.classSought || ''}
          onManualNumberChange={setManualAdmissionNumber}
          onAutoNumberChange={setAutoAdmissionNumber}
        />
      );
    }

    if (section.id === 'picture_upload') {
      return <PictureUpload key={section.id} onImageChange={setPicture} />;
    }

    const visibleFields = section.fields.filter(f => f.visible);
    if (visibleFields.length === 0) return null;

    // Separate address fields from other fields
    const addressFieldIds = ['fatherWorkplace', 'fatherResidence', 'motherWorkplace', 'motherResidence'];
    const regularFields = visibleFields.filter(f => !addressFieldIds.includes(f.id));
    const addressFields = visibleFields.filter(f => addressFieldIds.includes(f.id));

    return (
      <Card key={section.id} className="p-6">
        <h3 className="text-lg font-semibold mb-6">{section.title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {regularFields.map(field => (
            <DynamicField
              key={field.id}
              field={field}
              value={formData[field.formDataKey] || ''}
              onChange={(val) => handleInputChange(field.formDataKey, val)}
              formData={formData}
            />
          ))}
        </div>

        {/* Address fields with "Same as" option */}
        {addressFields.length > 0 && (
          <div className="mt-4 space-y-4">
            {section.id === 'mother_info' && (
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="sameWorkplaceAsFather"
                    onCheckedChange={(checked) => {
                      if (checked) copyWorkplaceFromFather();
                    }}
                  />
                  <Label htmlFor="sameWorkplaceAsFather" className="font-normal cursor-pointer text-sm text-muted-foreground">
                    Workplace same as Father/Guardian's
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="sameResidenceAsFather"
                    onCheckedChange={(checked) => {
                      if (checked) copyResidenceFromFather();
                    }}
                  />
                  <Label htmlFor="sameResidenceAsFather" className="font-normal cursor-pointer text-sm text-muted-foreground">
                    Residence same as Father/Guardian's
                  </Label>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {addressFields.map(field => (
                <DynamicField
                  key={field.id}
                  field={field}
                  value={formData[field.formDataKey] || ''}
                  onChange={(val) => handleInputChange(field.formDataKey, val)}
                  formData={formData}
                />
              ))}
            </div>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-card rounded-lg shadow-lg overflow-hidden">
          <AdmissionHeader />
          <div className="p-8 space-y-6">
            {sortedSections.map(renderSection)}

            {/* Form Actions */}
            <Card className="p-6">
              <div className="flex flex-wrap gap-4">
                <Button onClick={handleSubmit} className="flex-1 md:flex-none">
                  <Save className="mr-2 h-4 w-4" />
                  Enroll Student
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentForm;
