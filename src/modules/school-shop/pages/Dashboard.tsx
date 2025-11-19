import { useState } from 'react';
import { ShoppingBag, Package, TrendingUp, AlertTriangle, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { InventoryTable } from '../components/InventoryTable';
import { SalesTable } from '../components/SalesTable';
import { PurchaseRecordsTable } from '../components/PurchaseRecordsTable';
import { mockProducts, mockSales, mockPurchaseRecords } from '../data/mockData';

const SchoolShopDashboard = () => {
  const [products] = useState(mockProducts);
  const [sales] = useState(mockSales);
  const [purchaseRecords] = useState(mockPurchaseRecords);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const lowStockItems = products.filter(p => p.stock <= p.reorderLevel).length;
  const todaySales = sales.filter(s => s.date === '2025-01-15').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">School Shop Management</h1>
          <p className="text-muted-foreground">Manage inventory, sales, and customer purchases</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Sale
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">In inventory</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySales}</div>
            <p className="text-xs text-muted-foreground">Transactions completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="purchases">Purchase Records</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <InventoryTable products={products} />
        </TabsContent>

        <TabsContent value="sales" className="space-y-4">
          <SalesTable sales={sales} />
        </TabsContent>

        <TabsContent value="purchases" className="space-y-4">
          <PurchaseRecordsTable records={purchaseRecords} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SchoolShopDashboard;
