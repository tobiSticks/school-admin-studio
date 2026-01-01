import { Asset } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, Calendar, MapPin, User } from 'lucide-react';
import { formatCurrency, getAssetAge } from '../lib/utils';

interface AssetCardProps {
  asset: Asset;
  onView: (asset: Asset) => void;
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
}

export const AssetCard = ({ asset, onView, onEdit, onDelete }: AssetCardProps) => {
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

  const getConditionColor = (condition: Asset['condition']) => {
    const colors = {
      excellent: 'text-success',
      good: 'text-primary',
      fair: 'text-warning',
      poor: 'text-destructive',
      damaged: 'text-destructive',
    };
    return colors[condition] || colors.good;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg font-semibold mb-1 truncate">{asset.name}</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground font-mono truncate">{asset.assetCode}</p>
          </div>
          <Badge className={`${getStatusColor(asset.status)} text-xs whitespace-nowrap`} variant="outline">
            {asset.status.replace('-', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 flex-1 flex flex-col">
        <div className="space-y-1.5 sm:space-y-2 flex-1">
          <div className="flex justify-between text-xs sm:text-sm gap-2">
            <span className="text-muted-foreground">Category:</span>
            <span className="font-medium truncate">{asset.category}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm gap-2">
            <span className="text-muted-foreground">Condition:</span>
            <span className={`font-medium capitalize ${getConditionColor(asset.condition)}`}>
              {asset.condition}
            </span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm gap-2">
            <span className="text-muted-foreground">Purchase:</span>
            <span className="font-medium truncate">{formatCurrency(asset.purchasePrice)}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm gap-2">
            <span className="text-muted-foreground">Current:</span>
            <span className="font-semibold text-primary truncate">{formatCurrency(asset.currentValue)}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm gap-2">
            <span className="text-muted-foreground">Age:</span>
            <span className="font-medium">{getAssetAge(asset.purchaseDate)}</span>
          </div>
        </div>

        <div className="space-y-1 pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
            <span className="truncate">{asset.location}</span>
          </div>
          {asset.assignedTo && (
            <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <User className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
              <span className="truncate">{asset.assignedTo}</span>
            </div>
          )}
          {asset.nextMaintenanceDate && (
            <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
              <span className="truncate">Next: {new Date(asset.nextMaintenanceDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 text-xs sm:text-sm px-2" onClick={() => onView(asset)}>
            <Eye className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
            <span className="hidden sm:inline">View</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-xs sm:text-sm px-2" onClick={() => onEdit(asset)}>
            <Edit className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <Button variant="destructive" size="sm" className="px-2" onClick={() => onDelete(asset.id)}>
            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
