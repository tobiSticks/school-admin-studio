import { Asset, MaintenanceRecord, Supplier, PurchaseOrder, DisposalRecord } from '../types';

export const mockAssets: Asset[] = [
  {
    id: '1',
    assetCode: 'IT-24-0001',
    name: 'Dell Latitude 5520 Laptop',
    category: 'IT Equipment',
    description: 'Core i7, 16GB RAM, 512GB SSD',
    serialNumber: 'DL2024XYZ123',
    barcode: '784567890123',
    purchaseDate: '2024-01-15',
    purchasePrice: 750000,
    currentValue: 675000,
    depreciationRate: 20,
    supplier: 'TechNova Solutions',
    warranty: {
      startDate: '2024-01-15',
      endDate: '2027-01-15',
      terms: '3-year comprehensive warranty'
    },
    status: 'active',
    condition: 'excellent',
    location: 'Computer Lab 1',
    department: 'ICT Department',
    assignedTo: 'Mr. Adebayo Johnson',
    assignedDate: '2024-01-20',
    lastMaintenanceDate: '2024-09-15',
    nextMaintenanceDate: '2025-03-15',
    createdAt: '2024-01-15',
    updatedAt: '2024-11-20',
    createdBy: 'Admin'
  },
  {
    id: '2',
    assetCode: 'FUR-24-0012',
    name: 'Executive Office Desk',
    category: 'Furniture',
    description: 'Mahogany wood executive desk with drawers',
    purchaseDate: '2023-08-20',
    purchasePrice: 180000,
    currentValue: 162000,
    depreciationRate: 10,
    supplier: 'Nigerian Furniture Emporium',
    status: 'active',
    condition: 'good',
    location: 'Principal Office',
    department: 'Administration',
    createdAt: '2023-08-20',
    updatedAt: '2024-11-15',
    createdBy: 'Admin'
  },
  {
    id: '3',
    assetCode: 'LAB-23-0045',
    name: 'Digital Microscope',
    category: 'Lab Equipment',
    description: 'Advanced digital microscope with camera',
    serialNumber: 'MIC-2023-7890',
    purchaseDate: '2023-05-10',
    purchasePrice: 450000,
    currentValue: 382500,
    depreciationRate: 15,
    supplier: 'Scientific Equipment Ltd',
    warranty: {
      startDate: '2023-05-10',
      endDate: '2025-05-10',
      terms: '2-year warranty on parts'
    },
    status: 'active',
    condition: 'excellent',
    location: 'Science Lab 2',
    department: 'Science Department',
    assignedTo: 'Mrs. Ngozi Okafor',
    assignedDate: '2023-05-15',
    lastMaintenanceDate: '2024-05-10',
    nextMaintenanceDate: '2025-05-10',
    createdAt: '2023-05-10',
    updatedAt: '2024-11-18',
    createdBy: 'Admin'
  },
  {
    id: '4',
    assetCode: 'SPT-24-0008',
    name: 'Football Goal Posts (Pair)',
    category: 'Sports Equipment',
    description: 'Standard size aluminum football goal posts',
    purchaseDate: '2024-02-01',
    purchasePrice: 320000,
    currentValue: 304000,
    depreciationRate: 5,
    supplier: 'Sports World Nigeria',
    status: 'active',
    condition: 'good',
    location: 'School Field',
    department: 'Sports Department',
    createdAt: '2024-02-01',
    updatedAt: '2024-11-19',
    createdBy: 'Admin'
  },
  {
    id: '5',
    assetCode: 'IT-23-0089',
    name: 'HP LaserJet Pro Printer',
    category: 'IT Equipment',
    description: 'A4 monochrome laser printer',
    serialNumber: 'HP2023LJ456',
    purchaseDate: '2023-09-12',
    purchasePrice: 185000,
    currentValue: 148000,
    depreciationRate: 20,
    supplier: 'PrintMasters Ltd',
    status: 'under-maintenance',
    condition: 'fair',
    location: 'Staff Room',
    department: 'Administration',
    lastMaintenanceDate: '2024-11-15',
    createdAt: '2023-09-12',
    updatedAt: '2024-11-20',
    createdBy: 'Admin'
  },
  {
    id: '6',
    assetCode: 'VEH-22-0003',
    name: 'Toyota Hiace School Bus',
    category: 'Vehicles',
    description: '18-seater school bus, white color',
    serialNumber: 'TH2022BUS789',
    purchaseDate: '2022-06-15',
    purchasePrice: 8500000,
    currentValue: 6800000,
    depreciationRate: 20,
    supplier: 'Auto Nation Nigeria',
    status: 'active',
    condition: 'good',
    location: 'School Garage',
    department: 'Transport',
    assignedTo: 'Mr. Ibrahim Mohammed',
    assignedDate: '2022-06-20',
    lastMaintenanceDate: '2024-10-01',
    nextMaintenanceDate: '2025-01-01',
    createdAt: '2022-06-15',
    updatedAt: '2024-11-10',
    createdBy: 'Admin'
  }
];

export const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: '1',
    assetId: '1',
    assetName: 'Dell Latitude 5520 Laptop',
    type: 'preventive',
    status: 'completed',
    scheduledDate: '2024-09-15',
    completedDate: '2024-09-15',
    description: 'System cleanup, software updates, hardware check',
    cost: 15000,
    performedBy: 'ICT Technician',
    notes: 'All systems functioning optimally',
    createdAt: '2024-09-10',
    updatedAt: '2024-09-15'
  },
  {
    id: '2',
    assetId: '5',
    assetName: 'HP LaserJet Pro Printer',
    type: 'corrective',
    status: 'in-progress',
    scheduledDate: '2024-11-15',
    description: 'Paper jam issue and toner replacement',
    cost: 25000,
    performedBy: 'External Vendor',
    vendor: 'PrintMasters Ltd',
    notes: 'Waiting for replacement parts',
    createdAt: '2024-11-14',
    updatedAt: '2024-11-20'
  },
  {
    id: '3',
    assetId: '6',
    assetName: 'Toyota Hiace School Bus',
    type: 'routine',
    status: 'completed',
    scheduledDate: '2024-10-01',
    completedDate: '2024-10-01',
    description: 'Oil change, tire rotation, brake inspection',
    cost: 75000,
    performedBy: 'Auto Mechanic',
    vendor: 'Quick Service Auto',
    notes: 'Vehicle in excellent condition',
    createdAt: '2024-09-25',
    updatedAt: '2024-10-01'
  },
  {
    id: '4',
    assetId: '3',
    assetName: 'Digital Microscope',
    type: 'preventive',
    status: 'scheduled',
    scheduledDate: '2025-05-10',
    description: 'Annual calibration and lens cleaning',
    cost: 35000,
    vendor: 'Scientific Equipment Ltd',
    notes: 'Due for warranty service',
    createdAt: '2024-11-01',
    updatedAt: '2024-11-01'
  }
];

export const mockSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'TechNova Solutions',
    contactPerson: 'Mrs. Amina Bello',
    email: 'sales@technova.ng',
    phone: '+234 803 456 7890',
    address: '45 Allen Avenue, Ikeja, Lagos',
    category: ['IT Equipment', 'Lab Equipment'],
    rating: 4.8,
    totalTransactions: 45,
    createdAt: '2022-01-10'
  },
  {
    id: '2',
    name: 'Nigerian Furniture Emporium',
    contactPerson: 'Mr. Chukwuemeka Okoro',
    email: 'info@nfurniture.com',
    phone: '+234 805 123 4567',
    address: '123 Oshodi Road, Lagos',
    category: ['Furniture'],
    rating: 4.5,
    totalTransactions: 32,
    createdAt: '2021-06-15'
  },
  {
    id: '3',
    name: 'Scientific Equipment Ltd',
    contactPerson: 'Dr. Folake Adeyemi',
    email: 'contact@sciequip.ng',
    phone: '+234 807 890 1234',
    address: '78 Awolowo Road, Ikoyi, Lagos',
    category: ['Lab Equipment'],
    rating: 4.9,
    totalTransactions: 28,
    createdAt: '2020-11-20'
  },
  {
    id: '4',
    name: 'Sports World Nigeria',
    contactPerson: 'Mr. Yusuf Ahmed',
    email: 'sales@sportsworld.ng',
    phone: '+234 809 234 5678',
    address: '56 Stadium Road, Surulere, Lagos',
    category: ['Sports Equipment'],
    rating: 4.6,
    totalTransactions: 19,
    createdAt: '2022-03-08'
  }
];

export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: '1',
    orderNumber: 'PO-2024-001',
    supplierId: '1',
    supplierName: 'TechNova Solutions',
    orderDate: '2024-11-01',
    expectedDeliveryDate: '2024-11-25',
    items: [
      {
        itemName: 'Dell Latitude Laptops',
        quantity: 10,
        unitPrice: 750000,
        totalPrice: 7500000,
        specifications: 'Core i7, 16GB RAM, 512GB SSD'
      },
      {
        itemName: 'HP Monitors 24"',
        quantity: 15,
        unitPrice: 120000,
        totalPrice: 1800000,
        specifications: 'Full HD, IPS Panel'
      }
    ],
    totalAmount: 9300000,
    status: 'approved',
    approvedBy: 'Principal',
    approvedDate: '2024-11-05',
    createdAt: '2024-11-01',
    createdBy: 'Procurement Officer'
  },
  {
    id: '2',
    orderNumber: 'PO-2024-002',
    supplierId: '3',
    supplierName: 'Scientific Equipment Ltd',
    orderDate: '2024-11-10',
    expectedDeliveryDate: '2024-12-01',
    items: [
      {
        itemName: 'Laboratory Beakers Set',
        quantity: 50,
        unitPrice: 2500,
        totalPrice: 125000
      },
      {
        itemName: 'Bunsen Burners',
        quantity: 10,
        unitPrice: 15000,
        totalPrice: 150000
      }
    ],
    totalAmount: 275000,
    status: 'pending',
    createdAt: '2024-11-10',
    createdBy: 'Science HOD'
  }
];

export const mockDisposalRecords: DisposalRecord[] = [
  {
    id: '1',
    assetId: '7',
    assetName: 'Old Desktop Computer',
    disposalDate: '2024-10-15',
    method: 'scrap',
    reason: 'Beyond repair, obsolete technology',
    approvedBy: 'Principal',
    notes: 'Hard drive securely wiped before disposal',
    createdAt: '2024-10-12'
  },
  {
    id: '2',
    assetId: '8',
    assetName: 'Wooden Classroom Chairs (20 units)',
    disposalDate: '2024-09-20',
    method: 'donation',
    reason: 'Replaced with new furniture',
    approvedBy: 'Bursar',
    buyer: 'Community Primary School, Mushin',
    notes: 'Donated to nearby community school',
    createdAt: '2024-09-15'
  }
];
