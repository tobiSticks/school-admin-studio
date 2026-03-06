import { useState } from 'react';
import { useFixedAssets } from '../hooks/useAccountingData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AddAssetDialog } from '../components/AddAssetDialog';

export default function AssetLiabilityPage() {
  const { data: fixedAssets = [] } = useFixedAssets();
  const [showDialog, setShowDialog] = useState(false);

  const totalAcquisition = fixedAssets.reduce((s, a) => s + Number(a.acquisition_cost), 0);
  const totalCurrentValue = fixedAssets.reduce((s, a) => s + Number(a.current_value), 0);
  const totalDepreciation = fixedAssets.reduce((s, a) => s + Number(a.accumulated_depreciation), 0);

  const categoryData = [...new Set(fixedAssets.map(a => a.category))].map(cat => ({
    name: cat,
    cost: fixedAssets.filter(a => a.category === cat).reduce((s, a) => s + Number(a.acquisition_cost), 0),
    value: fixedAssets.filter(a => a.category === cat).reduce((s, a) => s + Number(a.current_value), 0),
  }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <Package className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Assets & Liabilities
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Fixed assets register and depreciation tracking</p>
        </div>
        <Button onClick={() => setShowDialog(true)} className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)]"><Plus className="mr-2 h-4 w-4" /> Add Asset</Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Acquisition Cost</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold">{formatCurrency(totalAcquisition)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Current Value</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-emerald-600">{formatCurrency(totalCurrentValue)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-red-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Depreciation</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-red-500">{formatCurrency(totalDepreciation)}</p></CardContent>
        </Card>
      </div>

      {categoryData.length > 0 && (
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Asset Value by Category</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Acquisition cost vs current value</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))' }} />
                <Legend />
                <Bar dataKey="cost" fill="hsl(var(--muted-foreground))" name="Acquisition Cost" radius={[6, 6, 0, 0]} />
                <Bar dataKey="value" fill="hsl(var(--primary))" name="Current Value" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Fixed Assets Register</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Asset Name</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden sm:table-cell">Category</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Acquired</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Cost</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Current Value</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right hidden lg:table-cell">Depreciation</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden lg:table-cell">Location</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fixedAssets.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No assets registered yet. Click "Add Asset" to get started.</TableCell></TableRow>
                )}
                {fixedAssets.map(asset => (
                  <TableRow key={asset.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="font-medium text-sm">{asset.name}</TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="outline" className="text-[10px]">{asset.category}</Badge></TableCell>
                    <TableCell className="text-xs sm:text-sm hidden md:table-cell">{asset.acquisition_date}</TableCell>
                    <TableCell className="text-right text-sm">{formatCurrency(Number(asset.acquisition_cost))}</TableCell>
                    <TableCell className="text-right font-semibold text-sm">{formatCurrency(Number(asset.current_value))}</TableCell>
                    <TableCell className="text-right text-red-500 text-sm hidden lg:table-cell">{formatCurrency(Number(asset.accumulated_depreciation))}</TableCell>
                    <TableCell className="text-muted-foreground text-xs hidden lg:table-cell">{asset.location}</TableCell>
                    <TableCell>
                      <Badge variant={asset.status === 'active' ? 'default' : 'destructive'} className="text-[10px] sm:text-xs">{asset.status.replace('_', ' ')}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AddAssetDialog open={showDialog} onOpenChange={setShowDialog} />
    </div>
  );
}
