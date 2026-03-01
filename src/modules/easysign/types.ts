export interface EasySignDocument {
  id: string;
  school_id: string;
  uploaded_by: string;
  uploader_name: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  status: "pending" | "signed" | "completed";
  created_at: string;
  updated_at: string;
  signatures?: EasySignSignature[];
}

export interface EasySignSignature {
  id: string;
  document_id: string;
  signer_id: string;
  signer_name: string;
  signer_email: string | null;
  signature_data: string;
  signed_at: string;
  ip_address: string | null;
}
