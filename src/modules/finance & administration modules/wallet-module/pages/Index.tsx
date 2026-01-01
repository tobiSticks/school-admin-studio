import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Wallet, Target, History, Settings, Plus, ShieldCheck } from "lucide-react";
import { WalletProvider, useWallet } from "../contexts/WalletContext";
import { WalletOverview } from "../components/WalletOverview";
import { SavingsGoalCard } from "../components/SavingsGoalCard";
import { TransactionList } from "../components/TransactionList";
import { ChildrenOverview } from "../components/ChildrenOverview";
import { BankAccountsCard } from "../components/BankAccountsCard";
import { AutoSaveSettings } from "../components/AutoSaveSettings";
import { FundWalletDialog } from "../components/FundWalletDialog";
import { WithdrawDialog } from "../components/WithdrawDialog";
import { CreateGoalDialog } from "../components/CreateGoalDialog";
import { ContributeDialog } from "../components/ContributeDialog";
import { PayFeesDialog } from "../components/PayFeesDialog";
import { AdminWalletTab } from "../components/AdminWalletTab";
import { SavingsGoal } from "../types";

const WalletDashboard = () => {
  const { savingsGoals } = useWallet();
  const [activeTab, setActiveTab] = useState("overview");
  const [showFundDialog, setShowFundDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [showCreateGoalDialog, setShowCreateGoalDialog] = useState(false);
  const [showPayFeesDialog, setShowPayFeesDialog] = useState(false);
  const [contributeGoal, setContributeGoal] = useState<SavingsGoal | null>(null);

  const activeGoals = savingsGoals.filter(g => g.status === 'active');
  const completedGoals = savingsGoals.filter(g => g.status === 'completed');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Wallet className="h-7 w-7 text-primary" />
            Parent Wallet
          </h1>
          <p className="text-muted-foreground">
            Save ahead and pay school fees with ease
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 h-auto p-1">
          <TabsTrigger value="overview" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Wallet className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Balance</span>
          </TabsTrigger>
          <TabsTrigger value="savings" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Target className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Savings</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <History className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">History</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Settings className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Settings</span>
          </TabsTrigger>
          <TabsTrigger value="admin" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Admin</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <WalletOverview
              onFundWallet={() => setShowFundDialog(true)}
              onWithdraw={() => setShowWithdrawDialog(true)}
            />
            <ChildrenOverview onPayFees={() => setShowPayFeesDialog(true)} />
          </div>

          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Active Savings Goals</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowCreateGoalDialog(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  New Goal
                </Button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.slice(0, 3).map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={(id) => {
                      const g = savingsGoals.find(sg => sg.id === id);
                      if (g) setContributeGoal(g);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <TransactionList />
        </TabsContent>

        {/* Savings Goals Tab */}
        <TabsContent value="savings" className="space-y-6 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Savings Goals</h2>
            <Button onClick={() => setShowCreateGoalDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Goal
            </Button>
          </div>

          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-muted-foreground">Active Goals ({activeGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={(id) => {
                      const g = savingsGoals.find(sg => sg.id === id);
                      if (g) setContributeGoal(g);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {completedGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-muted-foreground">Completed Goals ({completedGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedGoals.map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {savingsGoals.length === 0 && (
            <div className="text-center py-12">
              <Target className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="font-medium mb-2">No savings goals yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create a savings goal to start saving for your children's school fees.
              </p>
              <Button onClick={() => setShowCreateGoalDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Goal
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="mt-6">
          <TransactionList />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <BankAccountsCard />
            <AutoSaveSettings />
          </div>
        </TabsContent>

        {/* Admin Tab */}
        <TabsContent value="admin" className="space-y-6 mt-6">
          <AdminWalletTab />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <FundWalletDialog 
        open={showFundDialog} 
        onClose={() => setShowFundDialog(false)} 
      />
      <WithdrawDialog 
        open={showWithdrawDialog} 
        onClose={() => setShowWithdrawDialog(false)} 
      />
      <CreateGoalDialog 
        open={showCreateGoalDialog} 
        onClose={() => setShowCreateGoalDialog(false)} 
      />
      <ContributeDialog 
        open={!!contributeGoal} 
        onClose={() => setContributeGoal(null)}
        goal={contributeGoal}
      />
      <PayFeesDialog 
        open={showPayFeesDialog} 
        onClose={() => setShowPayFeesDialog(false)} 
      />
    </div>
  );
};

const WalletPage = () => {
  return (
    <WalletProvider>
      <WalletDashboard />
    </WalletProvider>
  );
};

export default WalletPage;
