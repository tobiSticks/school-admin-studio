import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AssetLiabilityPage() {
  const { fixedAssets, chartOfAccounts } = useAccountantPortal();

  const totalAcquisition = fixedAssets.reduce((s, a) => s + a.acquisitionCost, 0);
  const totalCurrentValue = fixedAssets.reduce((s, a) => s + a.currentValue, 0);
  const totalDepreciation = fixedAssets.reduce((s, a) => s + a.accumulatedDepreciation, 0);

  const categoryData = [...new Set(fixedAssets.map(a => a.category))].map(cat => ({
    name: cat,
    cost: fixedAssets.filter(a => a.category === cat).reduce((s, a) => s + a.acquisitionCost, 0),
    value: fixedAssets.filter(a => a.category === cat).reduce((s, a) => s + a.currentValue, 0),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="h-8 w-8 text-primary" />
            Asset & Liability Management
          </h1>
          <p className="text-muted-foreground mt-1">Fixed assets register and depreciation tracking</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Asset</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Acquisition Cost</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(totalAcquisition)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Current Value</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{formatCurrency(totalCurrentValue)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Depreciation</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-red-600">{formatCurrency(totalDepreciation)}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Asset Value by Category</CardTitle>
          <CardDescription>Acquisition cost vs current value</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="cost" fill="hsl(var(--muted-foreground))" name="Acquisition Cost" radius={[4, 4, 0, 0]} />
              <Bar dataKey="value" fill="hsl(var(--primary))" name="Current Value" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fixed Assets Register</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Acquired</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead className="text-right">Current Value</TableHead>
                <TableHead className="text-right">Depreciation</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fixedAssets.map(asset => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.name}</TableCell>
                  <TableCell><Badge variant="outline">{asset.category}</Badge></TableCell>
                  <TableCell>{asset.acquisitionDate}</TableCell>
                  <TableCell className="text-right">{formatCurrency(asset.acquisitionCost)}</TableCell>
                  <TableCell className="text-right font-semibold">{formatCurrency(asset.currentValue)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatCurrency(asset.accumulatedDepreciation)}</TableCell>
                  <TableCell className="text-muted-foreground">{asset.location}</TableCell>
                  <TableCell>
                    <Badge variant={asset.status === 'active' ? 'default' : 'destructive'}>{asset.status.replace('_', ' ')}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
