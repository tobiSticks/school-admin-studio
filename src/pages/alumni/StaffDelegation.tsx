import { Card, CardContent } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export const StaffDelegationPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Staff Delegation</h1>
        <p className="text-muted-foreground mt-2">Manage staff member permissions for alumni module</p>
      </div>
      <Card>
        <CardContent className="py-12 text-center">
          <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Staff delegation is managed through the school administration settings.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
