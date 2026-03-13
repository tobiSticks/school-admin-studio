import { Alumni } from '@/types/alumni';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, Edit, Trash2, UserCircle2, MapPin, Briefcase } from 'lucide-react';

interface AlumniCardProps {
  alumni: Alumni;
  onEdit?: (alumni: Alumni) => void;
  onDelete?: (id: string) => void;
  canEdit?: boolean;
}

export const AlumniCard = ({ alumni, onEdit, onDelete, canEdit = true }: AlumniCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            {alumni.photo_url ? (
              <img src={alumni.photo_url} alt={alumni.name} className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <UserCircle2 className="h-10 w-10 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-lg">{alumni.name}</h3>
                <p className="text-sm text-muted-foreground">{alumni.class_set}</p>
              </div>
              <Badge variant={alumni.status === 'active' ? 'default' : 'secondary'}>
                {alumni.status}
              </Badge>
            </div>
            {(alumni.occupation || alumni.company) && (
              <div className="flex items-center gap-1.5 text-sm font-medium text-primary mt-2">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{[alumni.occupation, alumni.company].filter(Boolean).join(' at ')}</span>
              </div>
            )}
            {(alumni.location_state || alumni.location_city) && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                <MapPin className="h-3.5 w-3.5" />
                <span>{[alumni.location_city, alumni.location_state].filter(Boolean).join(', ')}</span>
              </div>
            )}
            {alumni.bio && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{alumni.bio}</p>
            )}
            <div className="flex flex-col gap-1 mt-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span className="truncate">{alumni.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>{alumni.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      {canEdit && (
        <CardFooter className="bg-muted/50 p-4 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onEdit?.(alumni)} className="flex-1">
            <Edit className="h-4 w-4 mr-2" />Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete?.(alumni.id)} className="flex-1">
            <Trash2 className="h-4 w-4 mr-2" />Delete
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
