import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import Dashboard from "../components/Dashboard";
import ClassFeeManagement from "../components/ClassFeeManagement";
import DiscountManagement from "../components/DiscountManagement";
import PaymentHistory from "../components/PaymentHistory";
import BankAccount from "../components/BankAccount";
import InstallmentPayment from "../components/InstallmentPayment";

/**
 * Index Page - Main Fee Management Module
 * Central hub for all fee management operations
 * Features: Dashboard, Fee Assignment, Discounts, Payment History, Bank Accounts, Installments
 */
const Index = () => {
  const [activeTab, setActiveTab] = useState("fees");

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
        {/* Mini Dashboard - Always visible at the top */}
        <Dashboard />

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5 h-auto gap-1 sm:gap-2 bg-muted/50 p-1 sm:p-2">
            <TabsTrigger value="fees" className="data-[state=active]:bg-card text-xs sm:text-sm py-2">
              Class Fees
            </TabsTrigger>
            <TabsTrigger value="discounts" className="data-[state=active]:bg-card text-xs sm:text-sm py-2">
              Discounts
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-card text-xs sm:text-sm py-2">
              Payment History
            </TabsTrigger>
            <TabsTrigger value="bank" className="data-[state=active]:bg-card text-xs sm:text-sm py-2">
              Bank Account
            </TabsTrigger>
            <TabsTrigger value="installments" className="data-[state=active]:bg-card text-xs sm:text-sm py-2">
              Installments
            </TabsTrigger>
          </TabsList>

          <div className="mt-4 sm:mt-6">
            <TabsContent value="fees" className="m-0">
              <ClassFeeManagement />
            </TabsContent>

            <TabsContent value="discounts" className="m-0">
              <DiscountManagement />
            </TabsContent>

            <TabsContent value="history" className="m-0">
              <PaymentHistory />
            </TabsContent>

            <TabsContent value="bank" className="m-0">
              <BankAccount />
            </TabsContent>

            <TabsContent value="installments" className="m-0">
              <InstallmentPayment />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
