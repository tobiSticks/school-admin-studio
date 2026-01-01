import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export type MetricCategory = 'students' | 'financial' | 'academic' | 'security' | 'operations' | 'inventory';

export interface ExportOptions {
  categories: MetricCategory[];
  startDate: Date;
  endDate: Date;
  format: 'pdf' | 'excel';
}

export const exportToPDF = (data: any, options: ExportOptions) => {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(20);
  doc.text('Analytics Report', 14, 22);
  
  // Date Range
  doc.setFontSize(10);
  doc.text(
    `Period: ${options.startDate.toLocaleDateString()} - ${options.endDate.toLocaleDateString()}`,
    14,
    32
  );
  
  let yPosition = 42;
  
  // Overview Stats
  if (options.categories.includes('students')) {
    doc.setFontSize(14);
    doc.text('Student Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Metric', 'Value']],
      body: [
        ['Total Students', data.overview.totalStudents.toLocaleString()],
        ['Active Students', data.students.statusDistribution.find((s: any) => s.name === 'Active')?.value || 0],
        ['Male Students', data.students.genderDistribution.find((s: any) => s.name === 'Male')?.value || 0],
        ['Female Students', data.students.genderDistribution.find((s: any) => s.name === 'Female')?.value || 0],
      ],
    });
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  if (options.categories.includes('financial')) {
    doc.setFontSize(14);
    doc.text('Financial Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Metric', 'Value']],
      body: [
        ['Total Revenue', `₦${data.overview.totalRevenue.toLocaleString()}`],
        ['Outstanding Fees', `₦${data.financial.paymentStatus.find((s: any) => s.name === 'Outstanding')?.value || 0}`],
        ['Paid Fees', `₦${data.financial.paymentStatus.find((s: any) => s.name === 'Paid')?.value || 0}`],
      ],
    });
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  if (options.categories.includes('academic')) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text('Academic Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Class', 'Students']],
      body: data.academic.classDistribution.map((c: any) => [c.name, c.students]),
    });
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  if (options.categories.includes('security')) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text('Security Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Metric', 'Value']],
      body: [
        ['Total Incidents', data.overview.securityIncidents],
        ['Critical Incidents', data.security.incidentsBySeverity.find((s: any) => s.name === 'Critical')?.value || 0],
        ['Resolved Incidents', data.security.resolutionStatus.find((s: any) => s.name === 'Resolved')?.value || 0],
      ],
    });
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  if (options.categories.includes('operations')) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text('Operations Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Metric', 'Value']],
      body: [
        ['Total Staff', data.overview.totalStaff],
        ['Active Users', data.operations.userActivityTrend[data.operations.userActivityTrend.length - 1]?.active || 0],
      ],
    });
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  if (options.categories.includes('inventory')) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text('Inventory Analytics', 14, yPosition);
    yPosition += 10;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Category', 'Items', 'Stock Value']],
      body: data.inventory.stockByCategory.map((c: any) => [
        c.category,
        c.items,
        `₦${c.value.toLocaleString()}`,
      ]),
    });
  }
  
  // Save the PDF
  doc.save(`analytics-report-${options.startDate.toISOString().split('T')[0]}-to-${options.endDate.toISOString().split('T')[0]}.pdf`);
};

export const exportToExcel = (data: any, options: ExportOptions) => {
  const wb = XLSX.utils.book_new();
  
  // Overview Sheet
  const overviewData = [
    ['Analytics Report'],
    ['Period', `${options.startDate.toLocaleDateString()} - ${options.endDate.toLocaleDateString()}`],
    [],
    ['Metric', 'Value'],
    ['Total Students', data.overview.totalStudents],
    ['Total Staff', data.overview.totalStaff],
    ['Total Revenue', data.overview.totalRevenue],
    ['Security Incidents', data.overview.securityIncidents],
  ];
  const wsOverview = XLSX.utils.aoa_to_sheet(overviewData);
  XLSX.utils.book_append_sheet(wb, wsOverview, 'Overview');
  
  // Students Sheet
  if (options.categories.includes('students')) {
    const studentsData = [
      ['Student Analytics'],
      [],
      ['Status Distribution'],
      ['Status', 'Count'],
      ...data.students.statusDistribution.map((s: any) => [s.name, s.value]),
      [],
      ['Gender Distribution'],
      ['Gender', 'Count'],
      ...data.students.genderDistribution.map((g: any) => [g.name, g.value]),
      [],
      ['Enrollment Trend'],
      ['Month', 'Students'],
      ...data.students.enrollmentTrend.map((t: any) => [t.month, t.students]),
    ];
    const wsStudents = XLSX.utils.aoa_to_sheet(studentsData);
    XLSX.utils.book_append_sheet(wb, wsStudents, 'Students');
  }
  
  // Financial Sheet
  if (options.categories.includes('financial')) {
    const financialData = [
      ['Financial Analytics'],
      [],
      ['Revenue Trend'],
      ['Month', 'Revenue'],
      ...data.financial.revenueTrend.map((r: any) => [r.month, r.revenue]),
      [],
      ['Payment Status'],
      ['Status', 'Amount'],
      ...data.financial.paymentStatus.map((p: any) => [p.name, p.value]),
      [],
      ['Fee Collection'],
      ['Type', 'Collected', 'Outstanding'],
      ...data.financial.feeCollection.map((f: any) => [f.type, f.collected, f.outstanding]),
    ];
    const wsFinancial = XLSX.utils.aoa_to_sheet(financialData);
    XLSX.utils.book_append_sheet(wb, wsFinancial, 'Financial');
  }
  
  // Academic Sheet
  if (options.categories.includes('academic')) {
    const academicData = [
      ['Academic Analytics'],
      [],
      ['Class Distribution'],
      ['Class', 'Students'],
      ...data.academic.classDistribution.map((c: any) => [c.name, c.students]),
      [],
      ['Performance Overview'],
      ['Month', 'Average Score'],
      ...data.academic.performanceTrend.map((p: any) => [p.month, p.average]),
    ];
    const wsAcademic = XLSX.utils.aoa_to_sheet(academicData);
    XLSX.utils.book_append_sheet(wb, wsAcademic, 'Academic');
  }
  
  // Security Sheet
  if (options.categories.includes('security')) {
    const securityData = [
      ['Security Analytics'],
      [],
      ['Incidents by Severity'],
      ['Severity', 'Count'],
      ...data.security.incidentsBySeverity.map((i: any) => [i.name, i.value]),
      [],
      ['Resolution Status'],
      ['Status', 'Count'],
      ...data.security.resolutionStatus.map((r: any) => [r.name, r.value]),
      [],
      ['Access Logs'],
      ['Date', 'Successful', 'Failed'],
      ...data.security.accessLogs.map((a: any) => [a.date, a.successful, a.failed]),
    ];
    const wsSecurity = XLSX.utils.aoa_to_sheet(securityData);
    XLSX.utils.book_append_sheet(wb, wsSecurity, 'Security');
  }
  
  // Operations Sheet
  if (options.categories.includes('operations')) {
    const operationsData = [
      ['Operations Analytics'],
      [],
      ['User Activity Trend'],
      ['Month', 'Active Users'],
      ...data.operations.userActivityTrend.map((u: any) => [u.month, u.active]),
      [],
      ['System Performance'],
      ['Metric', 'Uptime %'],
      ...data.operations.systemPerformance.map((s: any) => [s.metric, s.uptime]),
    ];
    const wsOperations = XLSX.utils.aoa_to_sheet(operationsData);
    XLSX.utils.book_append_sheet(wb, wsOperations, 'Operations');
  }
  
  // Inventory Sheet
  if (options.categories.includes('inventory')) {
    const inventoryData = [
      ['Inventory Analytics'],
      [],
      ['Stock by Category'],
      ['Category', 'Items', 'Stock Value'],
      ...data.inventory.stockByCategory.map((s: any) => [s.category, s.items, s.value]),
      [],
      ['Stock Alerts'],
      ['Item', 'Current Stock', 'Alert Level'],
      ...data.inventory.stockAlerts.map((a: any) => [a.item, a.current, a.threshold]),
    ];
    const wsInventory = XLSX.utils.aoa_to_sheet(inventoryData);
    XLSX.utils.book_append_sheet(wb, wsInventory, 'Inventory');
  }
  
  // Save the Excel file
  XLSX.writeFile(wb, `analytics-report-${options.startDate.toISOString().split('T')[0]}-to-${options.endDate.toISOString().split('T')[0]}.xlsx`);
};
