import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Interface for Payment structure
 */
interface Payment {
  id: string;
  studentName: string;
  className: string;
  amount: number;
  paymentMethod: string;
  status: "completed" | "pending" | "failed";
  date: string;
  reference: string;
}

/**
 * PaymentHistory Component
 * Displays payment history with search and filter capabilities
 * Allows viewing and downloading payment records
 */
const PaymentHistory = () => {
  // Mock data - in production, this would come from an API
  const [payments] = useState<Payment[]>([
    {
      id: "1",
      studentName: "Adebayo Oluwaseun",
      className: "SS 2",
      amount: 97500,
      paymentMethod: "Bank Transfer",
      status: "completed",
      date: "2025-01-15",
      reference: "PAY-2025-001",
    },
    {
      id: "2",
      studentName: "Chiamaka Okonkwo",
      className: "JSS 3",
      amount: 32500,
      paymentMethod: "Cash",
      status: "completed",
      date: "2025-01-14",
      reference: "PAY-2025-002",
    },
    {
      id: "3",
      studentName: "Ibrahim Mohammed",
      className: "SS 1",
      amount: 97500,
      paymentMethod: "Online Payment",
      status: "pending",
      date: "2025-01-14",
      reference: "PAY-2025-003",
    },
    {
      id: "4",
      studentName: "Blessing Okeke",
      className: "JSS 1",
      amount: 65000,
      paymentMethod: "Bank Transfer",
      status: "completed",
      date: "2025-01-13",
      reference: "PAY-2025-004",
    },
    {
      id: "5",
      studentName: "Chukwuemeka Eze",
      className: "SS 3",
      amount: 48750,
      paymentMethod: "Online Payment",
      status: "completed",
      date: "2025-01-12",
      reference: "PAY-2025-005",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  /**
   * Formats currency in Nigerian Naira
   * @param amount - The amount to format
   * @returns Formatted string with ₦ symbol
   */
  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString("en-NG")}`;
  };

  /**
   * Formats date to readable format
   * @param dateString - The date string to format
   * @returns Formatted date string
   */
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  /**
   * Gets badge variant based on payment status
   * @param status - Payment status
   * @returns Badge variant
   */
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "pending":
        return "secondary";
      case "failed":
        return "destructive";
      default:
        return "default";
    }
  };

  /**
   * Filters payments based on search term and status filter
   */
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.className.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === "all" || payment.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  /**
   * Handles downloading payment record (mock implementation)
   * @param payment - The payment to download
   */
  const handleDownloadReceipt = (payment: Payment) => {
    // In production, this would generate and download a PDF receipt
    console.log("Downloading receipt for:", payment.reference);
  };

  return (
    <Card className="p-3 sm:p-4 lg:p-6 shadow-md">
      <div className="flex flex-col gap-4 mb-4 sm:mb-6">
        <div>
          <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-foreground">Payment History</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">View and manage all payment transactions</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by name or reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 sm:h-11"
            />
          </div>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-40 h-10 sm:h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-x-auto -mx-3 sm:-mx-4 lg:-mx-6">
        <div className="inline-block min-w-full align-middle px-3 sm:px-4 lg:px-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Reference</th>
                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Student Name</th>
                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Class</th>
                <th className="text-right py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Amount</th>
                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap hidden lg:table-cell">Method</th>
                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap hidden md:table-cell">Date</th>
                <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Status</th>
                <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-semibold text-foreground text-xs sm:text-sm whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b border-border hover:bg-muted/50 transition-colors"
                >
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-mono text-xs sm:text-sm">{payment.reference}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm">{payment.studentName}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm">{payment.className}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-right font-semibold text-primary text-xs sm:text-sm whitespace-nowrap">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm hidden lg:table-cell">{payment.paymentMethod}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm hidden md:table-cell">{formatDate(payment.date)}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-center">
                    <Badge variant={getStatusBadgeVariant(payment.status)} className="text-xs">
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </Badge>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownloadReceipt(payment)}
                      className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3"
                    >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Download</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredPayments.length === 0 && (
        <div className="text-center py-8 sm:py-12">
          <p className="text-muted-foreground text-sm sm:text-base">No payments found matching your criteria</p>
        </div>
      )}
    </Card>
  );
};

export default PaymentHistory;
