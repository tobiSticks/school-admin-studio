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
  position_x: number;
  position_y: number;
  position_page: number;
  width: number;
  height: number;
}

export interface SavedSignature {
  id: string;
  user_id: string;
  label: string;
  signature_data: string;
  created_at: string;
}

export interface PlacedSignature {
  id: string; // temp client id
  pageIndex: number;
  x: number; // percentage from left
  y: number; // percentage from top
  width: number; // px display width
  height: number; // px display height
  dataUrl: string;
}
