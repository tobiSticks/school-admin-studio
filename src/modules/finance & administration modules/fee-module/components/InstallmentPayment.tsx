import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Calendar, CreditCard, AlertCircle } from "lucide-react";
import { toast } from "sonner";

/**
 * Interface for Installment Plan structure
 */
interface InstallmentPlan {
  id: string;
  studentName: string;
  className: string;
  totalFee: number;
  amountPaid: number;
  installments: Installment[];
}

/**
 * Interface for individual installment
 */
interface Installment {
  id: string;
  dueDate: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  paidDate?: string;
}

/**
 * InstallmentPayment Component
 * Allows parents to view and manage installment payment plans
 * Tracks payment progress and upcoming due dates
 */
const InstallmentPayment = () => {
  // Mock data - in production, this would come from an API
  const [installmentPlans] = useState<InstallmentPlan[]>([
    {
      id: "1",
      studentName: "Adebayo Oluwaseun",
      className: "SS 2",
      totalFee: 97500,
      amountPaid: 48750,
      installments: [
        {
          id: "1-1",
          dueDate: "2025-01-15",
          amount: 32500,
          status: "paid",
          paidDate: "2025-01-10",
        },
        {
          id: "1-2",
          dueDate: "2025-02-15",
          amount: 32500,
          status: "paid",
          paidDate: "2025-02-12",
        },
        {
          id: "1-3",
          dueDate: "2025-03-15",
          amount: 32500,
          status: "pending",
        },
      ],
    },
    {
      id: "2",
      studentName: "Chiamaka Okonkwo",
      className: "JSS 3",
      totalFee: 65000,
      amountPaid: 32500,
      installments: [
        {
          id: "2-1",
          dueDate: "2025-01-15",
          amount: 32500,
          status: "paid",
          paidDate: "2025-01-14",
        },
        {
          id: "2-2",
          dueDate: "2025-02-15",
          amount: 32500,
          status: "overdue",
        },
      ],
    },
  ]);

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
   * Calculates payment progress percentage
   * @param plan - The installment plan
   * @returns Progress percentage
   */
  const calculateProgress = (plan: InstallmentPlan) => {
    return (plan.amountPaid / plan.totalFee) * 100;
  };

  /**
   * Gets badge variant based on installment status
   * @param status - Installment status
   * @returns Badge variant and text
   */
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return { variant: "default" as const, text: "Paid" };
      case "pending":
        return { variant: "secondary" as const, text: "Pending" };
      case "overdue":
        return { variant: "destructive" as const, text: "Overdue" };
      default:
        return { variant: "default" as const, text: "Unknown" };
    }
  };

  /**
   * Handles making an installment payment (mock implementation)
   * @param planId - The plan ID
   * @param installmentId - The installment ID
   */
  const handleMakePayment = (planId: string, installmentId: string) => {
    // In production, this would integrate with a payment gateway
    toast.success("Redirecting to payment gateway...");
    console.log("Processing payment for:", planId, installmentId);
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      {installmentPlans.map((plan) => (
        <Card key={plan.id} className="p-4 sm:p-5 lg:p-6 shadow-md">
          <div className="flex flex-col gap-4 mb-4 sm:mb-6">
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-foreground">{plan.studentName}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">{plan.className}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="bg-muted/50 px-2 sm:px-4 py-2 rounded-lg">
                <p className="text-xs text-muted-foreground">Total Fee</p>
                <p className="text-sm sm:text-lg font-bold text-foreground truncate">
                  {formatCurrency(plan.totalFee)}
                </p>
              </div>
              <div className="bg-success/10 px-2 sm:px-4 py-2 rounded-lg">
                <p className="text-xs text-muted-foreground">Amount Paid</p>
                <p className="text-sm sm:text-lg font-bold text-success truncate">
                  {formatCurrency(plan.amountPaid)}
                </p>
              </div>
              <div className="bg-warning/10 px-2 sm:px-4 py-2 rounded-lg">
                <p className="text-xs text-muted-foreground">Balance</p>
                <p className="text-sm sm:text-lg font-bold text-warning truncate">
                  {formatCurrency(plan.totalFee - plan.amountPaid)}
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4 sm:mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs sm:text-sm font-medium text-foreground">Payment Progress</span>
              <span className="text-xs sm:text-sm font-bold text-primary">
                {calculateProgress(plan).toFixed(0)}%
              </span>
            </div>
            <Progress value={calculateProgress(plan)} className="h-2 sm:h-3" />
          </div>

          {/* Installments */}
          <div className="space-y-2 sm:space-y-3">
            <h4 className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Installment Schedule
            </h4>

            {plan.installments.map((installment, index) => {
              const statusBadge = getStatusBadge(installment.status);
              return (
                <div
                  key={installment.id}
                  className={`flex flex-col gap-3 p-3 sm:p-4 rounded-lg border ${
                    installment.status === "overdue"
                      ? "border-destructive/50 bg-destructive/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-start gap-2 sm:gap-3 flex-1">
                    <div className="bg-secondary/10 px-2 sm:px-3 py-1 rounded font-semibold text-secondary text-xs sm:text-sm flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground text-sm sm:text-base">
                        {formatCurrency(installment.amount)}
                      </p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Due: {formatDate(installment.dueDate)}
                      </p>
                      {installment.paidDate && (
                        <p className="text-xs text-success">
                          Paid on: {formatDate(installment.paidDate)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    <Badge variant={statusBadge.variant} className="text-xs">
                      {statusBadge.text}
                    </Badge>
                    {installment.status !== "paid" && (
                      <Button
                        size="sm"
                        onClick={() => handleMakePayment(plan.id, installment.id)}
                        className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm"
                      >
                        <CreditCard className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                        Pay Now
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Box */}
          {plan.installments.some((i) => i.status === "overdue") && (
            <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-foreground">
                You have overdue installments. Please make payment to avoid late fees.
              </p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};

export default InstallmentPayment;
