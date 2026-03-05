export type FieldType = 'text' | 'number' | 'date' | 'select' | 'textarea' | 'radio' | 'email' | 'tel' | 'nigerian_state' | 'language' | 'religion' | 'nigerian_class' | 'occupation' | 'nationality' | 'lga';

export interface FormFieldConfig {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  visible: boolean;
  placeholder?: string;
  options?: string[]; // for select/radio
  colSpan?: number; // 1, 2, or 3
  isCustom?: boolean; // user-added field
  formDataKey: string; // maps to formData key
  stateRef?: string; // formDataKey of the state field this LGA depends on
}

export interface FormSectionConfig {
  id: string;
  title: string;
  visible: boolean;
  fields: FormFieldConfig[];
  order: number;
  isCustom?: boolean;
}

export interface EnrollmentFormConfig {
  sections: FormSectionConfig[];
  version: number;
}

const FORM_CONFIG_KEY = 'enrollment_form_config';

export const defaultFormConfig: EnrollmentFormConfig = {
  version: 1,
  sections: [
    {
      id: 'admission_numbers',
      title: 'Admission Numbers',
      visible: true,
      order: 0,
      fields: [], // handled by dedicated component
    },
    {
      id: 'picture_upload',
      title: 'Student Photo',
      visible: true,
      order: 1,
      fields: [], // handled by dedicated component
    },
    {
      id: 'student_info',
      title: 'Student Information',
      visible: true,
      order: 2,
      fields: [
        { id: 'firstName', label: 'First Name', type: 'text', required: true, visible: true, placeholder: 'Enter first name', formDataKey: 'firstName' },
        { id: 'middleName', label: 'Middle Name', type: 'text', required: false, visible: true, placeholder: 'Enter middle name', formDataKey: 'middleName' },
        { id: 'surname', label: 'Surname', type: 'text', required: true, visible: true, placeholder: 'Enter surname', formDataKey: 'surname' },
        { id: 'sex', label: 'Sex', type: 'select', required: true, visible: true, options: ['Male', 'Female'], formDataKey: 'sex' },
        { id: 'age', label: 'Age', type: 'number', required: false, visible: true, placeholder: 'Enter age', formDataKey: 'age' },
        { id: 'dob', label: 'Date of Birth', type: 'date', required: true, visible: true, formDataKey: 'dob' },
        { id: 'placeOfBirth', label: 'Place of Birth', type: 'text', required: false, visible: true, placeholder: 'Enter place of birth', formDataKey: 'placeOfBirth' },
        { id: 'language', label: 'Language Spoken', type: 'language', required: false, visible: true, placeholder: 'Select language', formDataKey: 'language' },
        { id: 'stateOfOrigin', label: 'State of Origin', type: 'nigerian_state', required: false, visible: true, placeholder: 'Select state', formDataKey: 'stateOfOrigin' },
        { id: 'lga', label: 'Local Government', type: 'lga', required: false, visible: true, placeholder: 'Select LGA', formDataKey: 'lga', stateRef: 'stateOfOrigin' },
        { id: 'nationality', label: 'Nationality', type: 'nationality', required: false, visible: true, placeholder: 'Select nationality', formDataKey: 'nationality' },
        { id: 'religion', label: 'Religion', type: 'religion', required: false, visible: true, placeholder: 'Select religion', formDataKey: 'religion' },
        { id: 'previousSchools', label: 'Previous School(s) Attended', type: 'textarea', required: false, visible: true, placeholder: 'Provide details and dates', colSpan: 3, formDataKey: 'previousSchools' },
        { id: 'classCompleted', label: 'Class Just Completed', type: 'nigerian_class', required: false, visible: true, placeholder: 'Select class', formDataKey: 'classCompleted' },
        { id: 'classSought', label: 'Class Into Which Admission Is Sought', type: 'nigerian_class', required: false, visible: true, placeholder: 'Select class', colSpan: 2, formDataKey: 'classSought' },
      ],
    },
    {
      id: 'father_info',
      title: "Father/Guardian's Information",
      visible: true,
      order: 3,
      fields: [
        { id: 'fatherSurname', label: 'Surname', type: 'text', required: false, visible: true, placeholder: 'Enter surname', formDataKey: 'fatherSurname' },
        { id: 'fatherFirstName', label: 'First Name', type: 'text', required: false, visible: true, placeholder: 'Enter first name', formDataKey: 'fatherFirstName' },
        { id: 'fatherMiddleName', label: 'Middle Name', type: 'text', required: false, visible: true, placeholder: 'Enter middle name', formDataKey: 'fatherMiddleName' },
        { id: 'fatherOccupation', label: 'Occupation', type: 'occupation', required: false, visible: true, placeholder: 'Select occupation', formDataKey: 'fatherOccupation' },
        { id: 'fatherState', label: 'State of Origin', type: 'nigerian_state', required: false, visible: true, placeholder: 'Select state', formDataKey: 'fatherState' },
        { id: 'fatherLga', label: 'Local Government', type: 'lga', required: false, visible: true, placeholder: 'Select LGA', formDataKey: 'fatherLga', stateRef: 'fatherState' },
        { id: 'fatherNationality', label: 'Nationality', type: 'nationality', required: false, visible: true, placeholder: 'Select nationality', formDataKey: 'fatherNationality' },
        { id: 'fatherPhone', label: 'Phone', type: 'tel', required: false, visible: true, placeholder: 'Enter phone number', formDataKey: 'fatherPhone' },
        { id: 'fatherEmail', label: 'Email', type: 'email', required: false, visible: true, placeholder: 'Enter email address', formDataKey: 'fatherEmail' },
        { id: 'fatherWorkplace', label: 'Workplace Address', type: 'text', required: false, visible: true, placeholder: 'Enter workplace address', colSpan: 3, formDataKey: 'fatherWorkplace' },
        { id: 'fatherResidence', label: 'Residential Address', type: 'text', required: false, visible: true, placeholder: 'Enter residential address', colSpan: 3, formDataKey: 'fatherResidence' },
      ],
    },
    {
      id: 'mother_info',
      title: "Mother's Information",
      visible: true,
      order: 3,
      fields: [
        { id: 'motherSurname', label: 'Surname', type: 'text', required: false, visible: true, placeholder: 'Enter surname', formDataKey: 'motherSurname' },
        { id: 'motherFirstName', label: 'First Name', type: 'text', required: false, visible: true, placeholder: 'Enter first name', formDataKey: 'motherFirstName' },
        { id: 'motherMiddleName', label: 'Middle Name', type: 'text', required: false, visible: true, placeholder: 'Enter middle name', formDataKey: 'motherMiddleName' },
        { id: 'motherOccupation', label: 'Occupation', type: 'occupation', required: false, visible: true, placeholder: 'Select occupation', formDataKey: 'motherOccupation' },
        { id: 'motherState', label: 'State of Origin', type: 'nigerian_state', required: false, visible: true, placeholder: 'Select state', formDataKey: 'motherState' },
        { id: 'motherLga', label: 'Local Government', type: 'lga', required: false, visible: true, placeholder: 'Select LGA', formDataKey: 'motherLga', stateRef: 'motherState' },
        { id: 'motherNationality', label: 'Nationality', type: 'nationality', required: false, visible: true, placeholder: 'Select nationality', formDataKey: 'motherNationality' },
        { id: 'motherPhone', label: 'Phone', type: 'tel', required: false, visible: true, placeholder: 'Enter phone number', formDataKey: 'motherPhone' },
        { id: 'motherEmail', label: 'Email', type: 'email', required: false, visible: true, placeholder: 'Enter email address', formDataKey: 'motherEmail' },
        { id: 'motherWorkplace', label: 'Workplace Address', type: 'text', required: false, visible: true, placeholder: 'Enter workplace address', colSpan: 3, formDataKey: 'motherWorkplace' },
        { id: 'motherResidence', label: 'Residential Address', type: 'text', required: false, visible: true, placeholder: 'Enter residential address', colSpan: 3, formDataKey: 'motherResidence' },
      ],
    },
    {
      id: 'pickup_info',
      title: 'After-School Pickup Information',
      visible: true,
      order: 4,
      fields: [
        { id: 'pickupPerson', label: 'Who picks the child after school?', type: 'select', required: false, visible: true, options: ['Father', 'Mother', 'Both', 'Others'], formDataKey: 'pickupPerson' },
        { id: 'pickupOtherName', label: 'If Others, specify name', type: 'text', required: false, visible: true, placeholder: 'Enter full name', formDataKey: 'pickupOtherName' },
        { id: 'pickupOtherPhone', label: 'If Others, phone number', type: 'tel', required: false, visible: true, placeholder: 'Enter phone number', formDataKey: 'pickupOtherPhone' },
        { id: 'pickupOtherRelationship', label: 'If Others, relationship to child', type: 'text', required: false, visible: true, placeholder: 'e.g. Uncle, Driver, Nanny', formDataKey: 'pickupOtherRelationship' },
      ],
    },
    {
      id: 'disability_info',
      title: 'Disability Information',
      visible: true,
      order: 5,
      fields: [
        { id: 'hasDisability', label: 'Does your child have any disability?', type: 'radio', required: false, visible: true, options: ['Yes', 'No'], formDataKey: 'hasDisability' },
        { id: 'hasLearningDisability', label: 'Does your child have learning disability?', type: 'radio', required: false, visible: true, options: ['Yes', 'No'], formDataKey: 'hasLearningDisability' },
      ],
    },
  ],
};

export function loadFormConfig(): EnrollmentFormConfig {
  try {
    const saved = localStorage.getItem(FORM_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as EnrollmentFormConfig;
      // Merge with defaults to pick up any new fields added in updates
      const defaultSectionMap = new Map(defaultFormConfig.sections.map(s => [s.id, s]));
      const mergedSections = parsed.sections.map(s => {
        const def = defaultSectionMap.get(s.id);
        if (!def) return s; // custom section
        // Merge fields: keep user config, add missing defaults
        const userFieldIds = new Set(s.fields.map(f => f.id));
        const missingFields = def.fields.filter(f => !userFieldIds.has(f.id));
        return { ...s, fields: [...s.fields, ...missingFields] };
      });
      // Add any entirely new default sections
      const parsedIds = new Set(parsed.sections.map(s => s.id));
      const newSections = defaultFormConfig.sections.filter(s => !parsedIds.has(s.id));
      return { ...parsed, sections: [...mergedSections, ...newSections] };
    }
  } catch {
    // fall through
  }
  return defaultFormConfig;
}

export function saveFormConfig(config: EnrollmentFormConfig) {
  localStorage.setItem(FORM_CONFIG_KEY, JSON.stringify(config));
}
