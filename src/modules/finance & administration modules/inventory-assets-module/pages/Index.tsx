import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Package, TrendingDown, Wrench, AlertTriangle, DollarSign, BarChart3 } from 'lucide-react';
import { InventoryProvider, useInventory } from '../contexts/InventoryContext';
import { AssetCard } from '../components/AssetCard';
import { AssetFilters } from '../components/AssetFilters';
import { AddAssetDialog } from '../components/AddAssetDialog';
import { AssetDetailsDialog } from '../components/AssetDetailsDialog';
import { Asset, AssetCategory, AssetStatus, AssetCondition } from '../types';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';

const InventoryContent = () => {
  const { assets, maintenanceRecords } = useInventory();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<AssetCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AssetStatus | 'all'>('all');
  const [conditionFilter, setConditionFilter] = useState<AssetCondition | 'all'>('all');

  // Statistics
  const stats = useMemo(() => {
    const totalAssets = assets.length;
    const totalValue = assets.reduce((sum, asset) => sum + asset.currentValue, 0);
    const activeAssets = assets.filter(a => a.status === 'active').length;
    const underMaintenance = assets.filter(a => a.status === 'under-maintenance').length;
    const maintenanceDue = assets.filter(a => {
      if (!a.nextMaintenanceDate) return false;
      return new Date(a.nextMaintenanceDate) < new Date();
    }).length;
    const poorCondition = assets.filter(a => a.condition === 'poor' || a.condition === 'damaged').length;

    return {
      totalAssets,
      totalValue,
      activeAssets,
      underMaintenance,
      maintenanceDue,
      poorCondition,
    };
  }, [assets]);

  // Filtered assets
  const filteredAssets = useMemo(() => {
    return assets.filter(asset => {
      const matchesSearch = 
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.assetCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || asset.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || asset.status === statusFilter;
      const matchesCondition = conditionFilter === 'all' || asset.condition === conditionFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesCondition;
    });
  }, [assets, searchTerm, categoryFilter, statusFilter, conditionFilter]);

  const handleViewAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowDetailsDialog(true);
  };

  const handleEditAsset = (asset: Asset) => {
    toast.info('Edit functionality coming soon');
  };

  const handleDeleteAsset = (id: string) => {
    toast.error('Delete functionality requires confirmation dialog');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Inventory & Assets Management</h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">
              Track, manage, and maintain all school assets and equipment
            </p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} size="lg" className="w-full sm:w-auto">
            <Plus className="h-5 w-5 mr-2" />
            Add Asset
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <Package className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Total Assets</span>
                <span className="sm:hidden">Assets</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-xl sm:text-2xl font-bold">{stats.totalAssets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <DollarSign className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Total Value</span>
                <span className="sm:hidden">Value</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-sm sm:text-2xl font-bold truncate">{formatCurrency(stats.totalValue)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <Package className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
                Active
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-xl sm:text-2xl font-bold text-success">{stats.activeAssets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <Wrench className="h-3 w-3 sm:h-4 sm:w-4 text-warning" />
                <span className="hidden sm:inline">Maintenance</span>
                <span className="sm:hidden">Maint.</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-xl sm:text-2xl font-bold text-warning">{stats.underMaintenance}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                <span className="hidden sm:inline">Due Service</span>
                <span className="sm:hidden">Due</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-xl sm:text-2xl font-bold text-destructive">{stats.maintenanceDue}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1 sm:gap-2">
                <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                <span className="hidden sm:inline">Poor Condition</span>
                <span className="sm:hidden">Poor</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="text-xl sm:text-2xl font-bold text-destructive">{stats.poorCondition}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
            <TabsTrigger value="all" className="text-xs sm:text-sm py-2">All Assets</TabsTrigger>
            <TabsTrigger value="maintenance" className="text-xs sm:text-sm py-2">Maintenance</TabsTrigger>
            <TabsTrigger value="reports" className="text-xs sm:text-sm py-2">Reports</TabsTrigger>
            <TabsTrigger value="suppliers" className="text-xs sm:text-sm py-2">Suppliers</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Asset Inventory</CardTitle>
                <CardDescription>Browse and manage all school assets</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <AssetFilters
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  categoryFilter={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  conditionFilter={conditionFilter}
                  onConditionChange={setConditionFilter}
                />

                {filteredAssets.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No assets found</h3>
                    <p className="text-muted-foreground">
                      {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all' || conditionFilter !== 'all'
                        ? 'Try adjusting your filters'
                        : 'Add your first asset to get started'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    {filteredAssets.map(asset => (
                      <AssetCard
                        key={asset.id}
                        asset={asset}
                        onView={handleViewAsset}
                        onEdit={handleEditAsset}
                        onDelete={handleDeleteAsset}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Schedule</CardTitle>
                <CardDescription>Track and manage asset maintenance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Maintenance Management</h3>
                  <p className="text-muted-foreground">
                    {maintenanceRecords.length} maintenance records tracked
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Reports & Analytics</CardTitle>
                <CardDescription>Comprehensive asset reports and insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Asset Reports</h3>
                  <p className="text-muted-foreground">Generate detailed reports on asset performance</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suppliers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Supplier Management</CardTitle>
                <CardDescription>Manage vendors and suppliers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Suppliers</h3>
                  <p className="text-muted-foreground">Track supplier relationships and transactions</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialogs */}
      <AddAssetDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
      <AssetDetailsDialog asset={selectedAsset} open={showDetailsDialog} onOpenChange={setShowDetailsDialog} />
    </DashboardLayout>
  );
};

const Index = () => {
  return (
    <InventoryProvider>
      <InventoryContent />
    </InventoryProvider>
  );
};

export default Index;
