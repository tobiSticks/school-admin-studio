export const DOCUMENT_TYPES = [
  { value: "cv_resume", label: "CV / Resume" },
  { value: "national_id", label: "National ID Card (NIN)" },
  { value: "passport", label: "International Passport" },
  { value: "drivers_license", label: "Driver's License" },
  { value: "voters_card", label: "Voter's Card" },
  { value: "birth_certificate", label: "Birth Certificate" },
  { value: "degree_certificate", label: "Degree Certificate" },
  { value: "diploma", label: "Diploma Certificate" },
  { value: "nce_certificate", label: "NCE Certificate" },
  { value: "pgde", label: "PGDE Certificate" },
  { value: "masters_certificate", label: "Master's Certificate" },
  { value: "phd_certificate", label: "PhD Certificate" },
  { value: "waec_neco", label: "WAEC / NECO Certificate" },
  { value: "teaching_license", label: "Teaching License / Permit" },
  { value: "trcn", label: "TRCN Certificate" },
  { value: "nysc_certificate", label: "NYSC Discharge / Exemption" },
  { value: "professional_cert", label: "Professional Certification" },
  { value: "employment_letter", label: "Employment Letter" },
  { value: "appointment_letter", label: "Appointment Letter" },
  { value: "confirmation_letter", label: "Confirmation Letter" },
  { value: "promotion_letter", label: "Promotion Letter" },
  { value: "medical_report", label: "Medical Report" },
  { value: "tax_id", label: "Tax Identification (TIN)" },
  { value: "pension_id", label: "Pension ID" },
  { value: "bank_details", label: "Bank Account Details" },
  { value: "guarantor_form", label: "Guarantor's Form" },
  { value: "reference_letter", label: "Reference Letter" },
  { value: "other", label: "Other Document" },
] as const;

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

export interface StaffDocument {
  id: string;
  school_id: string;
  user_id: string;
  document_type: string;
  document_title: string;
  document_number: string | null;
  issuing_authority: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  notes: string | null;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  version: number;
  parent_document_id: string | null;
  is_latest: boolean;
}

export interface StaffProfile {
  id: string;
  school_id: string;
  user_id: string;
  first_name: string;
  middle_name: string | null;
  surname: string;
  gender: string | null;
  date_of_birth: string | null;
  marital_status: string | null;
  phone: string | null;
  alternate_phone: string | null;
  personal_email: string | null;
  residential_address: string | null;
  state_of_origin: string | null;
  lga: string | null;
  nationality: string | null;
  religion: string | null;
  blood_group: string | null;
  genotype: string | null;
  staff_id_number: string | null;
  department: string | null;
  designation: string | null;
  employment_type: string | null;
  date_of_employment: string | null;
  date_of_confirmation: string | null;
  salary_grade: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  pension_id: string | null;
  tax_id: string | null;
  nhf_id: string | null;
  highest_qualification: string | null;
  year_of_graduation: string | null;
  institution: string | null;
  course_of_study: string | null;
  professional_body: string | null;
  nok_name: string | null;
  nok_relationship: string | null;
  nok_phone: string | null;
  nok_address: string | null;
  nok_email: string | null;
  photo_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface StaffUser {
  user_id: string;
  full_name: string | null;
  email: string | null;
}

export interface AuditLog {
  id: string;
  school_id: string;
  performed_by: string;
  performer_name: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: any;
  performed_at: string;
}
