import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/currency";
import {
  Banknote, Users, Search, Download, Plus, Edit, Eye, Calculator,
  TrendingUp, TrendingDown, Calendar, FileText, Filter,
  CheckCircle2, Clock, XCircle, DollarSign, Percent, Building2,
  UserCheck, BarChart3, PieChart, AlertCircle, Loader2, Wand2,
  Trash2, Copy, History
} from "lucide-react";
import { format } from "date-fns";
import { exportPayslipPDF, exportPayrollTablePDF, exportPayrollExcel } from "./utils/payrollExport";
import PayrollHistory from "./components/PayrollHistory";

// Types
interface StaffPayroll {
  id: string;
  user_id: string;
  staff_name: string;
  portal_role: string;
  department: string;
  designation: string;
  basic_salary: number;
  housing_allowance: number;
  transport_allowance: number;
  meal_allowance: number;
  other_allowances: number;
  tax_deduction: number;
  pension_deduction: number;
  loan_deduction: number;
  other_deductions: number;
  gross_salary: number;
  total_deductions: number;
  net_salary: number;
  status: "draft" | "approved" | "paid" | "held";
  payment_date?: string;
  bank_name?: string;
  account_number?: string;
}

interface PayrollSummary {
  total_staff: number;
  total_gross: number;
  total_deductions: number;
  total_net: number;
  paid_count: number;
  pending_count: number;
  held_count: number;
}

interface StaffOption {
  user_id: string;
  full_name: string;
  portal_role: string;
  email: string;
  bank_name?: string;
  account_number?: string;
  department?: string;
  designation?: string;
}

const PORTAL_ROLES = [
  { value: "all", label: "All Roles" },
  { value: "teacher", label: "Teacher" },
  { value: "librarian", label: "Librarian" },
  { value: "bursar", label: "Bursar" },
  { value: "accountant", label: "Accountant" },
  { value: "hod", label: "Head of Dept" },
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Admin" },
  { value: "hr", label: "HR" },
  { value: "examination_officer", label: "Exam Officer" },
  { value: "vice_principal", label: "Vice Principal" },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const rolePayScales: Record<string, number> = {
  principal: 450000, vice_principal: 380000, hod: 320000, teacher: 250000,
  bursar: 350000, accountant: 300000, librarian: 220000, hr: 300000,
  examination_officer: 280000, admin: 280000, parent: 0, student: 0,
};

function calcDefaults(role: string) {
  const basic = rolePayScales[role] || 250000;
  const housing = basic * 0.3;
  const transport = basic * 0.15;
  const meal = basic * 0.1;
  const otherAllow = basic * 0.05;
  const gross = basic + housing + transport + meal + otherAllow;
  const tax = gross * 0.075;
  const pension = basic * 0.08;
  return { basic, housing, transport, meal, otherAllow, gross, tax, pension };
}

export default function PayrollManagement() {
  const [activeTab, setActiveTab] = useState("overview");
  const [payrollData, setPayrollData] = useState<StaffPayroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedStaff, setSelectedStaff] = useState<StaffPayroll | null>(null);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Confirmation dialogs
  const [confirmBulkApprove, setConfirmBulkApprove] = useState(false);
  const [confirmBulkPay, setConfirmBulkPay] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteAllDrafts, setConfirmDeleteAllDrafts] = useState(false);
  const [isCopying, setIsCopying] = useState(false);

  // Previous month comparison
  const [prevMonthSummary, setPrevMonthSummary] = useState<{ gross: number; deductions: number; net: number } | null>(null);

  // School info
  const [schoolName, setSchoolName] = useState<string>("");

  // Staff options for create dialog
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [selectedCreateUser, setSelectedCreateUser] = useState("");
  const [staffSearchQuery, setStaffSearchQuery] = useState("");

  // School ID
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Edit/Create form state
  const [editForm, setEditForm] = useState({
    basic_salary: 0, housing_allowance: 0, transport_allowance: 0,
    meal_allowance: 0, other_allowances: 0, tax_deduction: 0,
    pension_deduction: 0, loan_deduction: 0, other_deductions: 0,
  });

  const monthIndex = MONTHS.indexOf(selectedMonth) + 1;
  const yearNum = parseInt(selectedYear);

  useEffect(() => {
    initData();
  }, []);

  useEffect(() => {
    if (schoolId) {
      fetchPayrollData();
      fetchPrevMonthSummary();
    }
  }, [schoolId, selectedMonth, selectedYear]);

  const initData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setCurrentUserId(user.id);
    const { data: sid } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
    if (sid) {
      setSchoolId(sid);
      fetchStaffOptions(sid);
      // Fetch school name
      const { data: school } = await supabase.from("schools").select("name").eq("id", sid).single();
      if (school) setSchoolName(school.name);
    }
  };

  const fetchStaffOptions = async (sid: string) => {
    const [profilesRes, rolesRes, staffProfilesRes] = await Promise.all([
      supabase.from("profiles").select("user_id, full_name, email").eq("school_id", sid),
      supabase.from("user_portal_roles").select("user_id, portal_role").eq("school_id", sid),
      supabase.from("staff_profiles").select("user_id, bank_name, bank_account_number, department, designation").eq("school_id", sid),
    ]);
    if (profilesRes.data && rolesRes.data) {
      const staffMap = new Map<string, { bank_name?: string; account_number?: string; department?: string; designation?: string }>();
      for (const sp of staffProfilesRes.data || []) {
        staffMap.set(sp.user_id, {
          bank_name: sp.bank_name || undefined,
          account_number: sp.bank_account_number || undefined,
          department: sp.department || undefined,
          designation: sp.designation || undefined,
        });
      }

      const opts: StaffOption[] = [];
      for (const p of profilesRes.data) {
        const roles = rolesRes.data.filter(r => r.user_id === p.user_id && !["parent", "student"].includes(r.portal_role));
        if (roles.length > 0) {
          const staffInfo = staffMap.get(p.user_id);
          opts.push({
            user_id: p.user_id,
            full_name: p.full_name || p.email || "Unknown",
            portal_role: roles[0].portal_role,
            email: p.email || "",
            bank_name: staffInfo?.bank_name,
            account_number: staffInfo?.account_number,
            department: staffInfo?.department,
            designation: staffInfo?.designation,
          });
        }
      }
      setStaffOptions(opts);
    }
  };

  const fetchPayrollData = async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("payroll_records")
        .select("*")
        .eq("school_id", schoolId)
        .eq("month", monthIndex)
        .eq("year", yearNum);

      if (error) throw error;

      setPayrollData((data || []).map((r: any) => ({
        id: r.id,
        user_id: r.user_id,
        staff_name: r.staff_name,
        portal_role: r.portal_role,
        department: r.department || "",
        designation: r.designation || "",
        basic_salary: Number(r.basic_salary),
        housing_allowance: Number(r.housing_allowance),
        transport_allowance: Number(r.transport_allowance),
        meal_allowance: Number(r.meal_allowance),
        other_allowances: Number(r.other_allowances),
        tax_deduction: Number(r.tax_deduction),
        pension_deduction: Number(r.pension_deduction),
        loan_deduction: Number(r.loan_deduction),
        other_deductions: Number(r.other_deductions),
        gross_salary: Number(r.gross_salary),
        total_deductions: Number(r.total_deductions),
        net_salary: Number(r.net_salary),
        status: r.status as StaffPayroll["status"],
        payment_date: r.payment_date,
        bank_name: r.bank_name,
        account_number: r.account_number,
      })));
    } catch (err) {
      console.error("Error loading payroll:", err);
      toast({ title: "Error", description: "Failed to load payroll data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchPrevMonthSummary = async () => {
    if (!schoolId) return;
    let prevMonth = monthIndex - 1;
    let prevYear = yearNum;
    if (prevMonth === 0) { prevMonth = 12; prevYear -= 1; }

    try {
      const { data } = await supabase
        .from("payroll_records")
        .select("gross_salary, total_deductions, net_salary")
        .eq("school_id", schoolId)
        .eq("month", prevMonth)
        .eq("year", prevYear);

      if (data && data.length > 0) {
        setPrevMonthSummary({
          gross: data.reduce((s, r) => s + Number(r.gross_salary), 0),
          deductions: data.reduce((s, r) => s + Number(r.total_deductions), 0),
          net: data.reduce((s, r) => s + Number(r.net_salary), 0),
        });
      } else {
        setPrevMonthSummary(null);
      }
    } catch { setPrevMonthSummary(null); }
  };

  // --- CREATE PAYROLL ---
  const handleOpenCreate = () => {
    setSelectedCreateUser("");
    setStaffSearchQuery("");
    setEditForm({
      basic_salary: 0, housing_allowance: 0, transport_allowance: 0,
      meal_allowance: 0, other_allowances: 0, tax_deduction: 0,
      pension_deduction: 0, loan_deduction: 0, other_deductions: 0,
    });
    setIsCreateOpen(true);
  };

  const handleSelectCreateUser = (userId: string) => {
    setSelectedCreateUser(userId);
    const staff = staffOptions.find(s => s.user_id === userId);
    if (staff) {
      const d = calcDefaults(staff.portal_role);
      setEditForm({
        basic_salary: d.basic, housing_allowance: d.housing, transport_allowance: d.transport,
        meal_allowance: d.meal, other_allowances: d.otherAllow, tax_deduction: d.tax,
        pension_deduction: d.pension, loan_deduction: 0, other_deductions: 0,
      });
    }
  };

  const handleSaveCreate = async () => {
    if (!selectedCreateUser || !schoolId || !currentUserId) return;
    const staff = staffOptions.find(s => s.user_id === selectedCreateUser);
    if (!staff) return;

    const gross = editForm.basic_salary + editForm.housing_allowance + editForm.transport_allowance +
      editForm.meal_allowance + editForm.other_allowances;
    const totalDed = editForm.tax_deduction + editForm.pension_deduction +
      editForm.loan_deduction + editForm.other_deductions;

    setSaving(true);
    try {
      const { error } = await supabase.from("payroll_records").insert({
        school_id: schoolId,
        user_id: staff.user_id,
        staff_name: staff.full_name,
        portal_role: staff.portal_role,
        month: monthIndex,
        year: yearNum,
        basic_salary: editForm.basic_salary,
        housing_allowance: editForm.housing_allowance,
        transport_allowance: editForm.transport_allowance,
        meal_allowance: editForm.meal_allowance,
        other_allowances: editForm.other_allowances,
        gross_salary: gross,
        tax_deduction: editForm.tax_deduction,
        pension_deduction: editForm.pension_deduction,
        loan_deduction: editForm.loan_deduction,
        other_deductions: editForm.other_deductions,
        total_deductions: totalDed,
        net_salary: gross - totalDed,
        status: "draft",
        designation: staff.designation || staff.portal_role.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
        department: staff.department || "",
        bank_name: staff.bank_name || null,
        account_number: staff.account_number || null,
        created_by: currentUserId,
      });
      if (error) {
        if (error.code === "23505") {
          toast({ title: "Duplicate", description: `Payroll for ${staff.full_name} already exists for ${selectedMonth} ${selectedYear}`, variant: "destructive" });
        } else throw error;
      } else {
        toast({ title: "Payroll Created", description: `Payroll entry added for ${staff.full_name}` });
        setIsCreateOpen(false);
        fetchPayrollData();
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  // --- GENERATE MONTHLY PAYROLL ---
  const handleGenerateMonthly = async () => {
    if (!schoolId || !currentUserId) return;
    setIsGenerating(true);
    try {
      const existingUserIds = new Set(payrollData.map(p => p.user_id));
      const newEntries = staffOptions
        .filter(s => !existingUserIds.has(s.user_id))
        .map(s => {
          const d = calcDefaults(s.portal_role);
          const gross = d.gross;
          const totalDed = d.tax + d.pension;
          return {
            school_id: schoolId,
            user_id: s.user_id,
            staff_name: s.full_name,
            portal_role: s.portal_role,
            month: monthIndex,
            year: yearNum,
            basic_salary: d.basic,
            housing_allowance: d.housing,
            transport_allowance: d.transport,
            meal_allowance: d.meal,
            other_allowances: d.otherAllow,
            gross_salary: gross,
            tax_deduction: d.tax,
            pension_deduction: d.pension,
            loan_deduction: 0,
            other_deductions: 0,
            total_deductions: totalDed,
            net_salary: gross - totalDed,
            status: "draft",
            designation: s.designation || s.portal_role.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
            department: s.department || "",
            bank_name: s.bank_name || null,
            account_number: s.account_number || null,
            created_by: currentUserId,
          };
        });

      if (newEntries.length === 0) {
        toast({ title: "No New Entries", description: "All staff already have payroll entries for this month." });
        setIsGenerating(false);
        return;
      }

      const { error } = await supabase.from("payroll_records").insert(newEntries);
      if (error) throw error;

      toast({ title: "Payroll Generated", description: `${newEntries.length} draft payroll entries created for ${selectedMonth} ${selectedYear}` });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  // --- COPY FROM PREVIOUS MONTH ---
  const handleCopyPreviousMonth = async () => {
    if (!schoolId || !currentUserId) return;
    let prevMonth = monthIndex - 1;
    let prevYear = yearNum;
    if (prevMonth === 0) { prevMonth = 12; prevYear -= 1; }

    setIsCopying(true);
    try {
      const { data: prevData, error: prevError } = await supabase
        .from("payroll_records")
        .select("*")
        .eq("school_id", schoolId)
        .eq("month", prevMonth)
        .eq("year", prevYear);

      if (prevError) throw prevError;
      if (!prevData || prevData.length === 0) {
        toast({ title: "No Previous Data", description: `No payroll records found for ${MONTHS[prevMonth - 1]} ${prevYear}`, variant: "destructive" });
        setIsCopying(false);
        return;
      }

      const existingUserIds = new Set(payrollData.map(p => p.user_id));
      const newEntries = prevData
        .filter(r => !existingUserIds.has(r.user_id))
        .map(r => ({
          school_id: schoolId,
          user_id: r.user_id,
          staff_name: r.staff_name,
          portal_role: r.portal_role,
          month: monthIndex,
          year: yearNum,
          basic_salary: r.basic_salary,
          housing_allowance: r.housing_allowance,
          transport_allowance: r.transport_allowance,
          meal_allowance: r.meal_allowance,
          other_allowances: r.other_allowances,
          gross_salary: r.gross_salary,
          tax_deduction: r.tax_deduction,
          pension_deduction: r.pension_deduction,
          loan_deduction: r.loan_deduction,
          other_deductions: r.other_deductions,
          total_deductions: r.total_deductions,
          net_salary: r.net_salary,
          status: "draft",
          designation: r.designation,
          department: r.department,
          bank_name: r.bank_name,
          account_number: r.account_number,
          created_by: currentUserId,
        }));

      if (newEntries.length === 0) {
        toast({ title: "No New Entries", description: "All staff from previous month already have entries." });
        setIsCopying(false);
        return;
      }

      const { error } = await supabase.from("payroll_records").insert(newEntries);
      if (error) throw error;

      toast({ title: "Copied Successfully", description: `${newEntries.length} payroll entries copied from ${MONTHS[prevMonth - 1]} ${prevYear} as drafts.` });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsCopying(false);
    }
  };

  // --- EDIT ---
  const handleEditSalary = (staff: StaffPayroll) => {
    setSelectedStaff(staff);
    setEditForm({
      basic_salary: staff.basic_salary,
      housing_allowance: staff.housing_allowance,
      transport_allowance: staff.transport_allowance,
      meal_allowance: staff.meal_allowance,
      other_allowances: staff.other_allowances,
      tax_deduction: staff.tax_deduction,
      pension_deduction: staff.pension_deduction,
      loan_deduction: staff.loan_deduction,
      other_deductions: staff.other_deductions,
    });
    setIsEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedStaff) return;
    const gross = editForm.basic_salary + editForm.housing_allowance + editForm.transport_allowance +
      editForm.meal_allowance + editForm.other_allowances;
    const totalDed = editForm.tax_deduction + editForm.pension_deduction +
      editForm.loan_deduction + editForm.other_deductions;

    setSaving(true);
    try {
      const { error } = await supabase.from("payroll_records").update({
        ...editForm,
        gross_salary: gross,
        total_deductions: totalDed,
        net_salary: gross - totalDed,
      }).eq("id", selectedStaff.id);
      if (error) throw error;
      setIsEditOpen(false);
      toast({ title: "Salary Updated", description: `Payroll for ${selectedStaff.staff_name} has been updated.` });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  // --- STATUS CHANGES ---
  const updateStatus = async (id: string, status: string, extraFields?: Record<string, any>) => {
    try {
      const { error } = await supabase.from("payroll_records").update({ status, ...extraFields }).eq("id", id);
      if (error) throw error;
      fetchPayrollData();
      toast({ title: `Payroll ${status.charAt(0).toUpperCase() + status.slice(1)}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleApprovePayroll = (id: string) => updateStatus(id, "approved");
  const handleMarkPaid = (id: string) => updateStatus(id, "paid", { payment_date: format(new Date(), "yyyy-MM-dd") });
  const handleHoldPayroll = (id: string) => updateStatus(id, "held");

  const handleBulkApprove = async () => {
    try {
      const { error } = await supabase.from("payroll_records")
        .update({ status: "approved" })
        .eq("school_id", schoolId!)
        .eq("month", monthIndex)
        .eq("year", yearNum)
        .eq("status", "draft");
      if (error) throw error;
      toast({ title: "All drafts approved" });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setConfirmBulkApprove(false);
  };

  const handleBulkPay = async () => {
    try {
      const { error } = await supabase.from("payroll_records")
        .update({ status: "paid", payment_date: format(new Date(), "yyyy-MM-dd") })
        .eq("school_id", schoolId!)
        .eq("month", monthIndex)
        .eq("year", yearNum)
        .eq("status", "approved");
      if (error) throw error;
      toast({ title: "All approved payrolls marked as paid" });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setConfirmBulkPay(false);
  };

  // --- DELETE ---
  const handleDeleteDraft = async (id: string) => {
    try {
      const { error } = await supabase.from("payroll_records").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Payroll entry deleted" });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setConfirmDeleteId(null);
  };

  const handleDeleteAllDrafts = async () => {
    try {
      const { error } = await supabase.from("payroll_records")
        .delete()
        .eq("school_id", schoolId!)
        .eq("month", monthIndex)
        .eq("year", yearNum)
        .eq("status", "draft");
      if (error) throw error;
      toast({ title: "All draft entries deleted" });
      fetchPayrollData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setConfirmDeleteAllDrafts(false);
  };

  // --- EXPORT ---
  const handleExportPDF = () => exportPayrollTablePDF(filteredData, selectedMonth, selectedYear, schoolName);
  const handleExportExcel = () => exportPayrollExcel(filteredData, selectedMonth, selectedYear);
  const handleDownloadPayslip = () => {
    if (selectedStaff) exportPayslipPDF(selectedStaff, selectedMonth, selectedYear, schoolName);
  };

  // --- HISTORY NAV ---
  const handleSelectHistoryMonth = (month: number, year: number) => {
    setSelectedMonth(MONTHS[month - 1]);
    setSelectedYear(year.toString());
    setActiveTab("payroll");
  };

  // --- COMPUTED ---
  const filteredData = payrollData.filter(s => {
    const matchesSearch = s.staff_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.designation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || s.portal_role === roleFilter;
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const summary: PayrollSummary = {
    total_staff: filteredData.length,
    total_gross: filteredData.reduce((s, p) => s + p.gross_salary, 0),
    total_deductions: filteredData.reduce((s, p) => s + p.total_deductions, 0),
    total_net: filteredData.reduce((s, p) => s + p.net_salary, 0),
    paid_count: filteredData.filter(p => p.status === "paid").length,
    pending_count: filteredData.filter(p => p.status === "draft" || p.status === "approved").length,
    held_count: filteredData.filter(p => p.status === "held").length,
  };

  const draftCount = payrollData.filter(p => p.status === "draft").length;
  const approvedCount = payrollData.filter(p => p.status === "approved").length;

  const roleSummary = PORTAL_ROLES.filter(r => r.value !== "all")
    .map(role => {
      const roleStaff = payrollData.filter(p => p.portal_role === role.value);
      return {
        role: role.label,
        count: roleStaff.length,
        gross: roleStaff.reduce((s, p) => s + p.gross_salary, 0),
        deductions: roleStaff.reduce((s, p) => s + p.total_deductions, 0),
        net: roleStaff.reduce((s, p) => s + p.net_salary, 0),
      };
    })
    .filter(r => r.count > 0);

  const filteredStaffOptions = staffOptions.filter(s =>
    s.full_name.toLowerCase().includes(staffSearchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(staffSearchQuery.toLowerCase())
  );

  const editGross = editForm.basic_salary + editForm.housing_allowance + editForm.transport_allowance + editForm.meal_allowance + editForm.other_allowances;
  const editDed = editForm.tax_deduction + editForm.pension_deduction + editForm.loan_deduction + editForm.other_deductions;
  const editNet = editGross - editDed;

  const getChangeText = (current: number, previous: number | undefined) => {
    if (!previous || previous === 0) return null;
    const pct = ((current - previous) / previous) * 100;
    if (Math.abs(pct) < 0.5) return null;
    if (pct > 0) return <span className="text-xs text-emerald-500 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" />+{pct.toFixed(1)}%</span>;
    return <span className="text-xs text-destructive flex items-center gap-0.5"><TrendingDown className="h-3 w-3" />{pct.toFixed(1)}%</span>;
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      paid: { variant: "default", icon: CheckCircle2 },
      approved: { variant: "secondary", icon: Clock },
      draft: { variant: "outline", icon: FileText },
      held: { variant: "destructive", icon: XCircle },
    };
    const c = config[status] || config.draft;
    return (
      <Badge variant={c.variant} className="gap-1 text-[10px] sm:text-xs">
        <c.icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      principal: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
      vice_principal: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
      teacher: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      bursar: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      accountant: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
      hr: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
      hod: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
      librarian: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
      examination_officer: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      admin: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
    };
    return colors[role] || "bg-muted text-muted-foreground";
  };

  // --- RENDER ---
  const SalaryFormFields = () => (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto">
      <div>
        <h4 className="text-sm font-semibold mb-2 text-emerald-600">Earnings</h4>
        <div className="space-y-2">
          {[
            { key: "basic_salary", label: "Basic Salary" },
            { key: "housing_allowance", label: "Housing Allowance" },
            { key: "transport_allowance", label: "Transport Allowance" },
            { key: "meal_allowance", label: "Meal Allowance" },
            { key: "other_allowances", label: "Other Allowances" },
          ].map(field => (
            <div key={field.key} className="flex items-center gap-2">
              <Label className="w-36 text-xs">{field.label}</Label>
              <Input
                type="number"
                value={editForm[field.key as keyof typeof editForm]}
                onChange={e => setEditForm(prev => ({ ...prev, [field.key]: Number(e.target.value) }))}
                className="h-8 text-sm"
              />
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold mb-2 text-destructive">Deductions</h4>
        <div className="space-y-2">
          {[
            { key: "tax_deduction", label: "Tax (PAYE)" },
            { key: "pension_deduction", label: "Pension" },
            { key: "loan_deduction", label: "Loan Deduction" },
            { key: "other_deductions", label: "Other Deductions" },
          ].map(field => (
            <div key={field.key} className="flex items-center gap-2">
              <Label className="w-36 text-xs">{field.label}</Label>
              <Input
                type="number"
                value={editForm[field.key as keyof typeof editForm]}
                onChange={e => setEditForm(prev => ({ ...prev, [field.key]: Number(e.target.value) }))}
                className="h-8 text-sm"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-muted/30 p-3 rounded-lg text-sm space-y-1">
        <div className="flex justify-between"><span>Gross:</span><span className="font-medium">{formatCurrency(editGross)}</span></div>
        <div className="flex justify-between"><span>Deductions:</span><span className="font-medium text-destructive">{formatCurrency(editDed)}</span></div>
        <div className="flex justify-between border-t pt-1"><span className="font-semibold">Net:</span><span className="font-bold text-emerald-600">{formatCurrency(editNet)}</span></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5">
              <Banknote className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Payroll Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm ml-[52px] sm:ml-[60px]">
            Manage salaries, allowances, deductions and payments for all staff
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[130px]">
              <Calendar className="h-4 w-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[90px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2024, 2025, 2026, 2027].map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={handleOpenCreate} className="gap-1">
            <Plus className="h-4 w-4" /> Add Payroll
          </Button>
          <Button variant="outline" onClick={handleGenerateMonthly} disabled={isGenerating} className="gap-1">
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Generate Monthly
          </Button>
          <Button variant="outline" onClick={handleCopyPreviousMonth} disabled={isCopying} className="gap-1">
            {isCopying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
            Copy Previous
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Total Staff
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl sm:text-3xl font-bold">{summary.total_staff}</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span className="text-emerald-500">{summary.paid_count} paid</span>
              <span>•</span>
              <span className="text-amber-500">{summary.pending_count} pending</span>
              <span>•</span>
              <span className="text-destructive">{summary.held_count} held</span>
            </div>
            {summary.total_staff > 0 && (
              <p className="text-[10px] text-muted-foreground mt-1">Avg: {formatCurrency(summary.total_net / summary.total_staff)}/staff</p>
            )}
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm hover:border-blue-500/20 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" /> Gross Salary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold">{formatCurrency(summary.total_gross)}</p>
            {getChangeText(summary.total_gross, prevMonthSummary?.gross)}
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm hover:border-red-500/20 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5" /> Total Deductions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold text-destructive">{formatCurrency(summary.total_deductions)}</p>
            {getChangeText(summary.total_deductions, prevMonthSummary?.deductions)}
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm hover:border-emerald-500/20 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5" /> Net Payable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_net)}</p>
            {getChangeText(summary.total_net, prevMonthSummary?.net)}
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          <TabsTrigger value="overview" className="gap-1 text-xs sm:text-sm">
            <BarChart3 className="h-3.5 w-3.5" /> Overview
          </TabsTrigger>
          <TabsTrigger value="payroll" className="gap-1 text-xs sm:text-sm">
            <Banknote className="h-3.5 w-3.5" /> Payroll Sheet
          </TabsTrigger>
          <TabsTrigger value="department" className="gap-1 text-xs sm:text-sm">
            <Building2 className="h-3.5 w-3.5" /> By Role
          </TabsTrigger>
          <TabsTrigger value="deductions" className="gap-1 text-xs sm:text-sm">
            <Percent className="h-3.5 w-3.5" /> Deductions
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1 text-xs sm:text-sm">
            <History className="h-3.5 w-3.5" /> History
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-primary" /> Payroll by Role
                </CardTitle>
                <CardDescription>Salary distribution across portal roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {roleSummary.map(r => (
                  <div key={r.role} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-sm">{r.role}</span>
                      <Badge variant="outline" className="text-[10px]">{r.count} staff</Badge>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{formatCurrency(r.net)}</p>
                      <p className="text-[10px] text-muted-foreground">Gross: {formatCurrency(r.gross)}</p>
                    </div>
                  </div>
                ))}
                {roleSummary.length === 0 && (
                  <p className="text-muted-foreground text-sm text-center py-4">No payroll records for {selectedMonth} {selectedYear}. Use "Generate Monthly" or "Add Payroll" to create entries.</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-primary" /> Payment Status
                </CardTitle>
                <CardDescription>Current month payment progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Paid", count: summary.paid_count, total: summary.total_staff, color: "bg-emerald-500" },
                  { label: "Approved", count: filteredData.filter(p => p.status === "approved").length, total: summary.total_staff, color: "bg-blue-500" },
                  { label: "Draft", count: filteredData.filter(p => p.status === "draft").length, total: summary.total_staff, color: "bg-amber-500" },
                  { label: "Held", count: summary.held_count, total: summary.total_staff, color: "bg-destructive" },
                ].map(item => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span>{item.label}</span>
                      <span className="font-medium">{item.count} / {item.total}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${item.total ? (item.count / item.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-4 flex gap-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => draftCount > 0 ? setConfirmBulkApprove(true) : null} disabled={draftCount === 0} className="flex-1">
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve All ({draftCount})
                  </Button>
                  <Button size="sm" onClick={() => approvedCount > 0 ? setConfirmBulkPay(true) : null} disabled={approvedCount === 0} className="flex-1">
                    <Banknote className="h-3.5 w-3.5 mr-1" /> Pay All ({approvedCount})
                  </Button>
                  {draftCount > 0 && (
                    <Button size="sm" variant="destructive" onClick={() => setConfirmDeleteAllDrafts(true)} className="gap-1">
                      <Trash2 className="h-3.5 w-3.5" /> Delete Drafts
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PAYROLL SHEET TAB */}
        <TabsContent value="payroll" className="space-y-4 mt-4">
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search staff by name or designation..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9" />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full sm:w-[160px]">
                    <Filter className="h-4 w-4 mr-1" />
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {PORTAL_ROLES.map(r => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="held">Held</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Payroll Sheet — {selectedMonth} {selectedYear}</CardTitle>
                <CardDescription>{filteredData.length} staff members</CardDescription>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" className="gap-1" onClick={handleExportPDF}>
                  <Download className="h-3.5 w-3.5" /> PDF
                </Button>
                <Button size="sm" variant="outline" className="gap-1" onClick={handleExportExcel}>
                  <Download className="h-3.5 w-3.5" /> Excel
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase w-[200px]">Staff</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Role</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Basic</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right hidden md:table-cell">Allowances</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Gross</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right hidden md:table-cell">Deductions</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Net</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-center">Status</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                          <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin" />
                          Loading payroll data...
                        </TableCell>
                      </TableRow>
                    ) : filteredData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                          <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          No payroll records found for {selectedMonth} {selectedYear}
                        </TableCell>
                      </TableRow>
                    ) : filteredData.map(staff => (
                      <TableRow key={staff.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{staff.staff_name}</p>
                            <p className="text-[11px] text-muted-foreground">{staff.designation}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[10px] ${getRoleBadgeColor(staff.portal_role)}`}>
                            {staff.portal_role.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(staff.basic_salary)}</TableCell>
                        <TableCell className="text-right text-sm hidden md:table-cell">
                          {formatCurrency(staff.housing_allowance + staff.transport_allowance + staff.meal_allowance + staff.other_allowances)}
                        </TableCell>
                        <TableCell className="text-right font-medium text-sm">{formatCurrency(staff.gross_salary)}</TableCell>
                        <TableCell className="text-right text-sm text-destructive hidden md:table-cell">
                          {formatCurrency(staff.total_deductions)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-emerald-600 text-sm">
                          {formatCurrency(staff.net_salary)}
                        </TableCell>
                        <TableCell className="text-center">{getStatusBadge(staff.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setSelectedStaff(staff); setIsPayslipOpen(true); }}>
                                  <Eye className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>View Payslip</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleEditSalary(staff)}>
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Edit Salary</TooltipContent>
                            </Tooltip>
                            {staff.status === "draft" && (
                              <>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-blue-500" onClick={() => handleApprovePayroll(staff.id)}>
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Approve</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => setConfirmDeleteId(staff.id)}>
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Delete</TooltipContent>
                                </Tooltip>
                              </>
                            )}
                            {staff.status === "approved" && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-7 w-7 text-emerald-500" onClick={() => handleMarkPaid(staff.id)}>
                                    <Banknote className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Mark Paid</TooltipContent>
                              </Tooltip>
                            )}
                            {staff.status !== "held" && staff.status !== "paid" && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleHoldPayroll(staff.id)}>
                                    <XCircle className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Hold</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BY ROLE TAB */}
        <TabsContent value="department" className="space-y-4 mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {roleSummary.map(r => (
              <Card key={r.role} className="border-border/50 hover:border-primary/20 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-primary" /> {r.role}
                  </CardTitle>
                  <CardDescription>{r.count} staff members</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Gross Salary</span>
                    <span className="font-medium">{formatCurrency(r.gross)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Deductions</span>
                    <span className="font-medium text-destructive">{formatCurrency(r.deductions)}</span>
                  </div>
                  <div className="border-t border-border/50 pt-2 flex justify-between text-sm">
                    <span className="font-semibold">Net Payable</span>
                    <span className="font-bold text-emerald-600">{formatCurrency(r.net)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {roleSummary.length === 0 && (
              <Card className="border-border/50 col-span-full">
                <CardContent className="py-12 text-center text-muted-foreground">
                  No payroll records for {selectedMonth} {selectedYear}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* DEDUCTIONS TAB */}
        <TabsContent value="deductions" className="space-y-4 mt-4">
          <Card className="border-border/50 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base">Deduction Breakdown</CardTitle>
              <CardDescription>Detailed deductions for each staff member</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase">Staff</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Tax (PAYE)</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Pension</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Loan</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Other</TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No payroll records</TableCell>
                      </TableRow>
                    ) : filteredData.map(staff => (
                      <TableRow key={staff.id} className="hover:bg-muted/20">
                        <TableCell className="font-medium text-sm">{staff.staff_name}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(staff.tax_deduction)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(staff.pension_deduction)}</TableCell>
                        <TableCell className="text-right text-sm">{staff.loan_deduction ? formatCurrency(staff.loan_deduction) : "—"}</TableCell>
                        <TableCell className="text-right text-sm">{staff.other_deductions ? formatCurrency(staff.other_deductions) : "—"}</TableCell>
                        <TableCell className="text-right font-semibold text-destructive text-sm">{formatCurrency(staff.total_deductions)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* HISTORY TAB */}
        <TabsContent value="history" className="space-y-4 mt-4">
          <PayrollHistory
            schoolId={schoolId}
            currentMonth={monthIndex}
            currentYear={yearNum}
            onSelectMonth={handleSelectHistoryMonth}
          />
        </TabsContent>
      </Tabs>

      {/* PAYSLIP DIALOG */}
      <Dialog open={isPayslipOpen} onOpenChange={setIsPayslipOpen}>
        <DialogContent className="max-w-lg">
          {selectedStaff && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Payslip
                </DialogTitle>
                <DialogDescription>{selectedMonth} {selectedYear}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-muted/30 p-4 rounded-lg space-y-1">
                  <p className="font-semibold text-lg">{selectedStaff.staff_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedStaff.designation} • {selectedStaff.portal_role.replace(/_/g, " ")}</p>
                  {selectedStaff.bank_name && (
                    <p className="text-xs text-muted-foreground">{selectedStaff.bank_name} — {selectedStaff.account_number}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-600 mb-2">Earnings</h4>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Basic Salary</span><span>{formatCurrency(selectedStaff.basic_salary)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Housing</span><span>{formatCurrency(selectedStaff.housing_allowance)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Transport</span><span>{formatCurrency(selectedStaff.transport_allowance)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Meal</span><span>{formatCurrency(selectedStaff.meal_allowance)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Other</span><span>{formatCurrency(selectedStaff.other_allowances)}</span></div>
                      <div className="border-t pt-1.5 flex justify-between font-semibold"><span>Gross</span><span>{formatCurrency(selectedStaff.gross_salary)}</span></div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-destructive mb-2">Deductions</h4>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Tax (PAYE)</span><span>{formatCurrency(selectedStaff.tax_deduction)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Pension</span><span>{formatCurrency(selectedStaff.pension_deduction)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Loan</span><span>{formatCurrency(selectedStaff.loan_deduction)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Other</span><span>{formatCurrency(selectedStaff.other_deductions)}</span></div>
                      <div className="border-t pt-1.5 flex justify-between font-semibold"><span>Total</span><span>{formatCurrency(selectedStaff.total_deductions)}</span></div>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg flex justify-between items-center">
                  <span className="font-semibold text-lg">Net Salary</span>
                  <span className="font-bold text-2xl text-emerald-600">{formatCurrency(selectedStaff.net_salary)}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>Status: {getStatusBadge(selectedStaff.status)}</span>
                  {selectedStaff.payment_date && <span>Paid: {selectedStaff.payment_date}</span>}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPayslipOpen(false)}>Close</Button>
                <Button onClick={handleDownloadPayslip} className="gap-1">
                  <Download className="h-4 w-4" /> Download PDF
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* EDIT SALARY DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          {selectedStaff && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Salary — {selectedStaff.staff_name}</DialogTitle>
                <DialogDescription>Modify salary components for {selectedMonth} {selectedYear}</DialogDescription>
              </DialogHeader>
              <SalaryFormFields />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveEdit} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Save Changes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* CREATE PAYROLL DIALOG */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" /> Add Payroll Entry
            </DialogTitle>
            <DialogDescription>Create payroll for {selectedMonth} {selectedYear}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Select Staff Member</Label>
              <div className="mt-1.5 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search staff..."
                    value={staffSearchQuery}
                    onChange={e => setStaffSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <ScrollArea className="h-[140px] border rounded-md">
                  <div className="p-1">
                    {filteredStaffOptions.map(s => (
                      <button
                        key={s.user_id}
                        onClick={() => handleSelectCreateUser(s.user_id)}
                        className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-muted/50 transition-colors ${
                          selectedCreateUser === s.user_id ? "bg-primary/10 border border-primary/30" : ""
                        }`}
                      >
                        <p className="font-medium">{s.full_name}</p>
                        <p className="text-[11px] text-muted-foreground">{s.portal_role.replace(/_/g, " ")} • {s.email}</p>
                      </button>
                    ))}
                    {filteredStaffOptions.length === 0 && (
                      <p className="text-center text-muted-foreground text-sm py-4">No staff found</p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>

            {selectedCreateUser && <SalaryFormFields />}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveCreate} disabled={!selectedCreateUser || saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Create Payroll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CONFIRMATION DIALOGS */}
      <AlertDialog open={confirmBulkApprove} onOpenChange={setConfirmBulkApprove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve All Drafts?</AlertDialogTitle>
            <AlertDialogDescription>
              This will approve {draftCount} draft payroll entries for {selectedMonth} {selectedYear} with a total net of {formatCurrency(payrollData.filter(p => p.status === "draft").reduce((s, p) => s + p.net_salary, 0))}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkApprove}>Approve All</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmBulkPay} onOpenChange={setConfirmBulkPay}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark All as Paid?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark {approvedCount} approved payroll entries as paid for {selectedMonth} {selectedYear} with a total net of {formatCurrency(payrollData.filter(p => p.status === "approved").reduce((s, p) => s + p.net_salary, 0))}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkPay}>Mark All Paid</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!confirmDeleteId} onOpenChange={() => setConfirmDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Payroll Entry?</AlertDialogTitle>
            <AlertDialogDescription>This draft payroll entry will be permanently deleted.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmDeleteId && handleDeleteDraft(confirmDeleteId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmDeleteAllDrafts} onOpenChange={setConfirmDeleteAllDrafts}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete All Draft Entries?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {draftCount} draft payroll entries for {selectedMonth} {selectedYear}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAllDrafts} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete All Drafts</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
