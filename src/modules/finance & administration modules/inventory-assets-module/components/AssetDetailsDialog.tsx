import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Asset } from '../types';
import { formatCurrency, getAssetAge } from '../lib/utils';
import { Calendar, DollarSign, Package, MapPin, User, Wrench, Shield, FileText } from 'lucide-react';

interface AssetDetailsDialogProps {
  asset: Asset | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssetDetailsDialog = ({ asset, open, onOpenChange }: AssetDetailsDialogProps) => {
  if (!asset) return null;

  const getStatusColor = (status: Asset['status']) => {
    const colors = {
      active: 'bg-success/10 text-success border-success/20',
      'under-maintenance': 'bg-warning/10 text-warning border-warning/20',
      retired: 'bg-muted text-muted-foreground border-muted',
      disposed: 'bg-destructive/10 text-destructive border-destructive/20',
      missing: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    return colors[status] || colors.active;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl sm:text-2xl mb-2 break-words">{asset.name}</DialogTitle>
              <p className="text-xs sm:text-sm text-muted-foreground font-mono break-all">{asset.assetCode}</p>
            </div>
            <Badge className={`${getStatusColor(asset.status)} text-xs whitespace-nowrap`} variant="outline">
              {asset.status.replace('-', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Category</p>
                <p className="font-medium text-sm sm:text-base">{asset.category}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Condition</p>
                <p className="font-medium text-sm sm:text-base capitalize">{asset.condition}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs sm:text-sm text-muted-foreground">Description</p>
                <p className="font-medium text-sm sm:text-base">{asset.description || 'No description provided'}</p>
              </div>
              {asset.serialNumber && (
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Serial Number</p>
                  <p className="font-medium font-mono text-sm sm:text-base break-all">{asset.serialNumber}</p>
                </div>
              )}
              {asset.barcode && (
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Barcode</p>
                  <p className="font-medium font-mono text-sm sm:text-base break-all">{asset.barcode}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Financial Information */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 flex items-center gap-2">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" />
              Financial Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Purchase Date</p>
                <p className="font-medium">{new Date(asset.purchaseDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Age</p>
                <p className="font-medium">{getAssetAge(asset.purchaseDate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Purchase Price</p>
                <p className="font-medium">{formatCurrency(asset.purchasePrice)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Value</p>
                <p className="font-semibold text-primary">{formatCurrency(asset.currentValue)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Depreciation Rate</p>
                <p className="font-medium">{asset.depreciationRate}% per year</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Supplier</p>
                <p className="font-medium">{asset.supplier}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Location & Assignment */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Location & Assignment
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{asset.location}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="font-medium">{asset.department}</p>
              </div>
              {asset.assignedTo && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">Assigned To</p>
                    <p className="font-medium flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {asset.assignedTo}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Assigned Date</p>
                    <p className="font-medium">
                      {asset.assignedDate ? new Date(asset.assignedDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <Separator />

          {/* Maintenance Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Maintenance Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {asset.lastMaintenanceDate && (
                <div>
                  <p className="text-sm text-muted-foreground">Last Maintenance</p>
                  <p className="font-medium flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(asset.lastMaintenanceDate).toLocaleDateString()}
                  </p>
                </div>
              )}
              {asset.nextMaintenanceDate && (
                <div>
                  <p className="text-sm text-muted-foreground">Next Maintenance</p>
                  <p className="font-medium flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(asset.nextMaintenanceDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Warranty Information */}
          {asset.warranty && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Warranty Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Start Date</p>
                    <p className="font-medium">{new Date(asset.warranty.startDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">End Date</p>
                    <p className="font-medium">{new Date(asset.warranty.endDate).toLocaleDateString()}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Terms</p>
                    <p className="font-medium">{asset.warranty.terms}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Notes */}
          {asset.notes && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Notes
                </h3>
                <p className="text-sm">{asset.notes}</p>
              </div>
            </>
          )}

          {/* Metadata */}
          <Separator />
          <div className="text-xs text-muted-foreground space-y-1">
            <p>Created: {new Date(asset.createdAt).toLocaleString()} by {asset.createdBy}</p>
            <p>Last Updated: {new Date(asset.updatedAt).toLocaleString()}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
