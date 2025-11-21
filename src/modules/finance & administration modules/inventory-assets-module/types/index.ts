export type AssetStatus = 'active' | 'under-maintenance' | 'retired' | 'disposed' | 'missing';
export type AssetCondition = 'excellent' | 'good' | 'fair' | 'poor' | 'damaged';
export type AssetCategory = 'IT Equipment' | 'Furniture' | 'Lab Equipment' | 'Sports Equipment' | 'Library Books' | 'Vehicles' | 'Buildings' | 'Land' | 'Other';
export type MaintenanceType = 'preventive' | 'corrective' | 'routine';
export type MaintenanceStatus = 'scheduled' | 'in-progress' | 'completed' | 'cancelled';

export interface Asset {
  id: string;
  assetCode: string;
  name: string;
  category: AssetCategory;
  description: string;
  serialNumber?: string;
  barcode?: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  depreciationRate: number;
  supplier: string;
  warranty?: {
    startDate: string;
    endDate: string;
    terms: string;
  };
  status: AssetStatus;
  condition: AssetCondition;
  location: string;
  department: string;
  assignedTo?: string;
  assignedDate?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  image?: string;
  documents?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface MaintenanceRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedDate?: string;
  description: string;
  cost: number;
  performedBy?: string;
  vendor?: string;
  notes?: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  category: string[];
  rating: number;
  totalTransactions: number;
  notes?: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  status: 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled';
  approvedBy?: string;
  approvedDate?: string;
  receivedDate?: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

export interface PurchaseOrderItem {
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specifications?: string;
}

export interface DisposalRecord {
  id: string;
  assetId: string;
  assetName: string;
  disposalDate: string;
  method: 'sale' | 'donation' | 'scrap' | 'write-off';
  reason: string;
  approvedBy: string;
  saleAmount?: number;
  buyer?: string;
  documents?: string[];
  notes?: string;
  createdAt: string;
}

export interface AssetTransfer {
  id: string;
  assetId: string;
  assetName: string;
  fromLocation: string;
  toLocation: string;
  fromDepartment: string;
  toDepartment: string;
  transferDate: string;
  approvedBy: string;
  receivedBy?: string;
  notes?: string;
  createdAt: string;
}
