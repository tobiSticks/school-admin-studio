/**
 * System-wide Analytics Aggregator
 * Collects and processes data from all modules for comprehensive analytics
 */

import { mockStudents, mockClasses, mockLogs } from '@/modules/administratives/students-information/lib/mockData';
import { mockUsers, mockSanctions, mockIPLogs } from '@/modules/cyber-sentinel/lib/mockData';
import { mockProducts, mockSales, mockPurchaseRecords } from '@/modules/school-shop/data/mockData';
import { calculatePlatformStats } from '@/modules/academic-modules/e-learning/lib/platformStats';

export interface SystemAnalytics {
  overview: {
    totalStudents: number;
    totalStaff: number;
    totalClasses: number;
    totalRevenue: number;
    activeUsers: number;
    securityIncidents: number;
  };
  students: {
    totalEnrolled: number;
    averageAttendance: number;
    performanceDistribution: { grade: string; count: number }[];
    attendanceTrend: { month: string; rate: number }[];
    paymentStatus: { status: string; count: number; percentage: number }[];
  };
  financial: {
    totalRevenue: number;
    shopRevenue: number;
    tuitionRevenue: number;
    monthlyRevenue: { month: string; amount: number }[];
    paymentCollection: { month: string; collected: number; pending: number }[];
    topSellingProducts: { name: string; revenue: number; units: number }[];
  };
  academic: {
    totalCourses: number;
    totalInstructors: number;
    totalLessons: number;
    classPerformance: { className: string; averageGrade: string; attendance: number }[];
    subjectDistribution: { subject: string; students: number }[];
  };
  security: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    sanctionedUsers: number;
    suspiciousLogins: number;
    securityEvents: { date: string; incidents: number }[];
    userStatus: { status: string; count: number }[];
  };
  operations: {
    recentActivities: number;
    staffProductivity: { staff: string; actions: number }[];
    systemUsage: { hour: string; activities: number }[];
  };
  inventory: {
    totalProducts: number;
    lowStockItems: number;
    totalInventoryValue: number;
    categoryDistribution: { category: string; value: number; items: number }[];
    stockLevels: { name: string; current: number; reorderLevel: number }[];
  };
}

export const calculateSystemAnalytics = (): SystemAnalytics => {
  const eLearningStats = calculatePlatformStats();

  // Student Analytics - adapted for new StudentProfile type
  const totalStudents = mockStudents.length;
  const averageAttendance = Math.round(
    mockStudents.reduce((sum, s) => sum + s.attendancePercentage, 0) / totalStudents
  );

  // Performance Distribution from academicRecords
  const gradeCount: Record<string, number> = {};
  mockStudents.forEach(student => {
    student.academicRecords.forEach(record => {
      record.subjects.forEach(subj => {
        gradeCount[subj.grade] = (gradeCount[subj.grade] || 0) + 1;
      });
    });
  });
  const performanceDistribution = Object.entries(gradeCount).map(([grade, count]) => ({
    grade,
    count,
  }));

  // Payment Status Analysis
  const paymentStatusCount = { paid: 0, partial: 0, pending: 0 };
  let totalPaymentDue = 0;
  let totalPaymentCollected = 0;

  mockStudents.forEach(student => {
    student.paymentHistory.forEach(payment => {
      if (payment.status === 'paid') {
        paymentStatusCount.paid++;
        totalPaymentCollected += payment.amountPaid;
      } else if (payment.status === 'partial') {
        paymentStatusCount.partial++;
        totalPaymentCollected += payment.amountPaid;
      } else {
        paymentStatusCount.pending++;
      }
      totalPaymentDue += payment.amount;
    });
  });

  const paymentStatus = Object.entries(paymentStatusCount).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    count,
    percentage: Math.round((count / Math.max(mockStudents.length * 3, 1)) * 100),
  }));

  // Shop Analytics
  const shopRevenue = mockSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const totalRevenue = shopRevenue + totalPaymentCollected;

  // Product Category Distribution
  const categoryData: Record<string, { value: number; items: number }> = {};
  mockProducts.forEach(product => {
    if (!categoryData[product.category]) {
      categoryData[product.category] = { value: 0, items: 0 };
    }
    categoryData[product.category].value += product.price * product.stock;
    categoryData[product.category].items += product.stock;
  });

  const categoryDistribution = Object.entries(categoryData).map(([category, data]) => ({
    category,
    value: data.value,
    items: data.items,
  }));

  const lowStockItems = mockProducts.filter(p => p.stock <= p.reorderLevel).length;
  const totalInventoryValue = mockProducts.reduce((sum, p) => sum + p.price * p.stock, 0);

  const productSales: Record<string, { revenue: number; units: number }> = {};
  mockSales.forEach(sale => {
    if (!productSales[sale.productName]) {
      productSales[sale.productName] = { revenue: 0, units: 0 };
    }
    productSales[sale.productName].revenue += sale.totalPrice;
    productSales[sale.productName].units += sale.quantity;
  });

  const topSellingProducts = Object.entries(productSales)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Security Analytics
  const usersByStatus = mockUsers.reduce(
    (acc, user) => {
      acc[user.status]++;
      return acc;
    },
    { active: 0, suspended: 0, sanctioned: 0 }
  );

  const suspiciousLogins = mockIPLogs.filter(log => log.status === 'suspicious').length;

  const userStatus = [
    { status: 'Active', count: usersByStatus.active },
    { status: 'Suspended', count: usersByStatus.suspended },
    { status: 'Sanctioned', count: usersByStatus.sanctioned },
  ];

  const staffActivity: Record<string, number> = {};
  mockLogs.forEach(log => {
    staffActivity[log.staffName] = (staffActivity[log.staffName] || 0) + 1;
  });

  const staffProductivity = Object.entries(staffActivity)
    .map(([staff, actions]) => ({ staff, actions }))
    .sort((a, b) => b.actions - a.actions)
    .slice(0, 5);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const attendanceTrend = months.map((month, i) => ({
    month,
    rate: Math.round(85 + Math.random() * 10 + i * 0.5),
  }));

  const monthlyRevenue = months.map((month) => ({
    month,
    amount: Math.round((totalRevenue / 6) * (0.8 + Math.random() * 0.4)),
  }));

  const paymentCollection = months.map((month) => ({
    month,
    collected: Math.round(40000 + Math.random() * 10000),
    pending: Math.round(10000 + Math.random() * 5000),
  }));

  const securityEvents = months.map((month, i) => ({
    date: month,
    incidents: Math.floor(Math.random() * 5) + (i < 3 ? 8 : 2),
  }));

  const systemUsage = Array.from({ length: 12 }, (_, i) => ({
    hour: `${i * 2}:00`,
    activities: Math.floor(Math.random() * 50) + (i > 4 && i < 10 ? 100 : 20),
  }));

  // Class Performance - adapted for new ClassInfo type
  const classPerformance = mockClasses.map(c => ({
    className: c.className,
    averageGrade: `${c.averageScore}%`,
    attendance: c.averageAttendance,
  }));

  // Subject Distribution from academic records
  const subjectData: Record<string, number> = {};
  mockStudents.forEach(student => {
    student.academicRecords.forEach(record => {
      record.subjects.forEach(subj => {
        subjectData[subj.name] = (subjectData[subj.name] || 0) + 1;
      });
    });
  });

  const subjectDistribution = Object.entries(subjectData).map(([subject, students]) => ({
    subject,
    students,
  }));

  return {
    overview: {
      totalStudents,
      totalStaff: mockUsers.length,
      totalClasses: mockClasses.length,
      totalRevenue,
      activeUsers: usersByStatus.active,
      securityIncidents: mockSanctions.length + suspiciousLogins,
    },
    students: {
      totalEnrolled: totalStudents,
      averageAttendance,
      performanceDistribution,
      attendanceTrend,
      paymentStatus,
    },
    financial: {
      totalRevenue,
      shopRevenue,
      tuitionRevenue: totalPaymentCollected,
      monthlyRevenue,
      paymentCollection,
      topSellingProducts,
    },
    academic: {
      totalCourses: eLearningStats.totalCourses,
      totalInstructors: eLearningStats.totalInstructors,
      totalLessons: eLearningStats.totalLessons,
      classPerformance,
      subjectDistribution,
    },
    security: {
      totalUsers: mockUsers.length,
      activeUsers: usersByStatus.active,
      suspendedUsers: usersByStatus.suspended,
      sanctionedUsers: usersByStatus.sanctioned,
      suspiciousLogins,
      securityEvents,
      userStatus,
    },
    operations: {
      recentActivities: mockLogs.length,
      staffProductivity,
      systemUsage,
    },
    inventory: {
      totalProducts: mockProducts.length,
      lowStockItems,
      totalInventoryValue,
      categoryDistribution,
      stockLevels: mockProducts
        .filter(p => p.stock <= p.reorderLevel * 1.5)
        .map(p => ({
          name: p.name,
          current: p.stock,
          reorderLevel: p.reorderLevel,
        }))
        .slice(0, 6),
    },
  };
};
