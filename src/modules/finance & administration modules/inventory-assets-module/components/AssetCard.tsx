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
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold mb-1">{asset.name}</CardTitle>
            <p className="text-sm text-muted-foreground font-mono">{asset.assetCode}</p>
          </div>
          <Badge className={getStatusColor(asset.status)} variant="outline">
            {asset.status.replace('-', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Category:</span>
            <span className="font-medium">{asset.category}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Condition:</span>
            <span className={`font-medium capitalize ${getConditionColor(asset.condition)}`}>
              {asset.condition}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Purchase Price:</span>
            <span className="font-medium">{formatCurrency(asset.purchasePrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Current Value:</span>
            <span className="font-semibold text-primary">{formatCurrency(asset.currentValue)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Age:</span>
            <span className="font-medium">{getAssetAge(asset.purchaseDate)}</span>
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{asset.location}</span>
          </div>
          {asset.assignedTo && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>{asset.assignedTo}</span>
            </div>
          )}
          {asset.nextMaintenanceDate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Next Maintenance: {new Date(asset.nextMaintenanceDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onView(asset)}>
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(asset)}>
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(asset.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
