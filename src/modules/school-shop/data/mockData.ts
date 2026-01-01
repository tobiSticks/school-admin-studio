import { Product, Sale, PurchaseRecord } from '../types';

export const mockProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'School Uniform - Junior',
    category: 'Uniforms',
    price: 5000,
    stock: 45,
    reorderLevel: 20,
    supplier: 'UniForm Ltd',
    sku: 'UNI-JR-001',
    description: 'Junior school uniform set'
  },
  {
    id: 'prod-2',
    name: 'School Uniform - Senior',
    category: 'Uniforms',
    price: 6500,
    stock: 32,
    reorderLevel: 20,
    supplier: 'UniForm Ltd',
    sku: 'UNI-SR-001',
    description: 'Senior school uniform set'
  },
  {
    id: 'prod-3',
    name: 'Exercise Book (60 Pages)',
    category: 'Stationery',
    price: 150,
    stock: 250,
    reorderLevel: 100,
    supplier: 'Stationery Hub',
    sku: 'STAT-EXB-60',
    description: '60-page exercise book'
  },
  {
    id: 'prod-4',
    name: 'Mathematics Set',
    category: 'Stationery',
    price: 800,
    stock: 75,
    reorderLevel: 30,
    supplier: 'Stationery Hub',
    sku: 'STAT-MATH-SET',
    description: 'Complete mathematics instrument set'
  },
  {
    id: 'prod-5',
    name: 'School Bag',
    category: 'Accessories',
    price: 3500,
    stock: 18,
    reorderLevel: 15,
    supplier: 'Bag World',
    sku: 'ACC-BAG-001',
    description: 'Durable school backpack'
  },
  {
    id: 'prod-6',
    name: 'Sports Kit',
    category: 'Sports',
    price: 4000,
    stock: 28,
    reorderLevel: 20,
    supplier: 'Sports Direct',
    sku: 'SPT-KIT-001',
    description: 'Complete sports uniform'
  },
  {
    id: 'prod-7',
    name: 'Lunch Box',
    category: 'Accessories',
    price: 1200,
    stock: 60,
    reorderLevel: 25,
    supplier: 'Kitchen Plus',
    sku: 'ACC-LUN-001',
    description: 'Insulated lunch box'
  },
  {
    id: 'prod-8',
    name: 'Water Bottle',
    category: 'Accessories',
    price: 500,
    stock: 85,
    reorderLevel: 40,
    supplier: 'Kitchen Plus',
    sku: 'ACC-WAT-001',
    description: '750ml water bottle'
  }
];

export const mockSales: Sale[] = [
  {
    id: 'sale-1',
    productId: 'prod-1',
    productName: 'School Uniform - Junior',
    quantity: 2,
    totalPrice: 10000,
    customerType: 'student',
    customerId: 'STU-001',
    customerName: 'John Doe',
    paymentMethod: 'transfer',
    date: '2025-01-15',
    time: '10:30 AM',
    soldBy: 'Mrs. Adeyemi'
  },
  {
    id: 'sale-2',
    productId: 'prod-3',
    productName: 'Exercise Book (60 Pages)',
    quantity: 10,
    totalPrice: 1500,
    customerType: 'student',
    customerId: 'STU-002',
    customerName: 'Jane Smith',
    paymentMethod: 'cash',
    date: '2025-01-15',
    time: '11:15 AM',
    soldBy: 'Mrs. Adeyemi'
  },
  {
    id: 'sale-3',
    productId: 'prod-5',
    productName: 'School Bag',
    quantity: 1,
    totalPrice: 3500,
    customerType: 'visitor',
    customerName: 'Mr. Johnson',
    paymentMethod: 'card',
    date: '2025-01-15',
    time: '02:45 PM',
    soldBy: 'Mr. Okonkwo'
  }
];

export const mockPurchaseRecords: PurchaseRecord[] = [
  {
    id: 'pur-1',
    customerId: 'STU-001',
    customerName: 'John Doe',
    customerType: 'student',
    items: [
      {
        productId: 'prod-1',
        productName: 'School Uniform - Junior',
        quantity: 2,
        unitPrice: 5000,
        totalPrice: 10000
      }
    ],
    totalAmount: 10000,
    paymentMethod: 'transfer',
    date: '2025-01-15',
    time: '10:30 AM',
    status: 'completed'
  },
  {
    id: 'pur-2',
    customerId: 'STU-002',
    customerName: 'Jane Smith',
    customerType: 'student',
    items: [
      {
        productId: 'prod-3',
        productName: 'Exercise Book (60 Pages)',
        quantity: 10,
        unitPrice: 150,
        totalPrice: 1500
      },
      {
        productId: 'prod-4',
        productName: 'Mathematics Set',
        quantity: 1,
        unitPrice: 800,
        totalPrice: 800
      }
    ],
    totalAmount: 2300,
    paymentMethod: 'cash',
    date: '2025-01-15',
    time: '11:15 AM',
    status: 'completed'
  }
];
