import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingUp, TrendingDown, FileText, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function BursarPortalDashboard() {
  const { stats, financialSummary, feeCollections, expenseRequests, budgetAllocations } = useBursarPortal();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Wallet className="h-8 w-8 text-primary" />
              Bursar Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Financial management and budgeting</p>
          </div>
          <Button>
            <FileText className="mr-2 h-4 w-4" />
            Generate Financial Report
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon={TrendingUp} />
          <StatCard title="Total Expenses" value={formatCurrency(stats.totalExpenses)} icon={TrendingDown} />
          <StatCard title="Pending Payments" value={formatCurrency(stats.pendingPayments)} icon={AlertCircle} />
          <StatCard title="Outstanding Fees" value={formatCurrency(stats.outstandingFees)} icon={Wallet} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="fees">Fee Collection</TabsTrigger>
            <TabsTrigger value="expenses">Expense Requests</TabsTrigger>
            <TabsTrigger value="budget">Budget Allocation</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary (Last 5 Months)</CardTitle>
                <CardDescription>Revenue and expense trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {financialSummary.map((summary) => (
                    <div key={summary.month} className="flex items-center justify-between p-3 border rounded-lg">
                      <span className="font-semibold">{summary.month}</span>
                      <div className="flex gap-6 text-sm">
                        <div>
                          <span className="text-muted-foreground">Revenue: </span>
                          <span className="font-semibold text-green-600">{formatCurrency(summary.revenue)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Expenses: </span>
                          <span className="font-semibold text-red-600">{formatCurrency(summary.expenses)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Profit: </span>
                          <span className="font-semibold">{formatCurrency(summary.profit)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fees" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Fee Collection by Class</CardTitle>
                <CardDescription>Student fee payment status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {feeCollections.map((collection) => (
                    <div key={collection.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{collection.className}</h4>
                          <p className="text-sm text-muted-foreground">{collection.totalStudents} students</p>
                        </div>
                        <Badge variant={collection.collectionRate >= 90 ? 'default' : 'secondary'}>
                          {collection.collectionRate.toFixed(1)}%
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Total Due</p>
                          <p className="font-semibold">{formatCurrency(collection.totalDue)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Collected</p>
                          <p className="font-semibold text-green-600">{formatCurrency(collection.collected)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Pending</p>
                          <p className="font-semibold text-orange-600">{formatCurrency(collection.pending)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Expense Requests</CardTitle>
                <CardDescription>Department expense approval queue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {expenseRequests.map((request) => (
                    <div key={request.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={request.priority === 'high' ? 'destructive' : 'secondary'}>
                              {request.priority}
                            </Badge>
                            <Badge variant="outline">{request.status}</Badge>
                          </div>
                          <h4 className="font-semibold">{request.description}</h4>
                          <p className="text-sm text-muted-foreground">{request.department} • Requested by {request.requestedBy}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{formatCurrency(request.amount)}</p>
                          <p className="text-xs text-muted-foreground">{request.date}</p>
                        </div>
                      </div>
                      {request.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">Reject</Button>
                          <Button size="sm">Approve</Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="budget" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Budget Allocation by Department</CardTitle>
                <CardDescription>Budget utilization tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgetAllocations.map((allocation) => (
                    <div key={allocation.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold">{allocation.department}</h4>
                        <Badge variant={allocation.utilization > 80 ? 'destructive' : 'secondary'}>
                          {allocation.utilization.toFixed(1)}% utilized
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Allocated</p>
                          <p className="font-semibold">{formatCurrency(allocation.allocated)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Spent</p>
                          <p className="font-semibold text-red-600">{formatCurrency(allocation.spent)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Remaining</p>
                          <p className="font-semibold text-green-600">{formatCurrency(allocation.remaining)}</p>
                        </div>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${Math.min(allocation.utilization, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
