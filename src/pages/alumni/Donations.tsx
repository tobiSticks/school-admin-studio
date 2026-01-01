import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { DollarSign, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, getCurrencySymbol } from '@/lib/currency';

export const DonationsPage = () => {
  const { donations, addPledge, currentUser } = useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<string>('');
  const [pledgeAmount, setPledgeAmount] = useState('');

  const handlePledge = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(pledgeAmount);
    if (amount > 0) {
      addPledge(selectedDonation, {
        id: `p${Date.now()}`,
        alumniId: currentUser.id,
        alumniName: currentUser.name,
        amount,
        date: new Date().toISOString().split('T')[0],
      });
      toast.success('Pledge recorded successfully');
      setIsDialogOpen(false);
      setPledgeAmount('');
      setSelectedDonation('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Donations & Projects</h1>
        <p className="text-muted-foreground mt-2">Support school projects and initiatives</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {donations.map((donation) => {
          const progress = (donation.currentAmount / donation.targetAmount) * 100;
          return (
            <Card key={donation.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{donation.projectName}</span>
                  <Badge
                    variant={
                      donation.status === 'active'
                        ? 'default'
                        : donation.status === 'completed'
                        ? 'secondary'
                        : 'destructive'
                    }
                  >
                    {donation.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{donation.description}</p>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{progress.toFixed(1)}%</span>
                  </div>
                  <Progress value={progress} />
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">
                      {formatCurrency(donation.currentAmount)}
                    </span>
                    <span className="text-muted-foreground">
                      of {formatCurrency(donation.targetAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span>{donation.pledges.length} pledges received</span>
                </div>

                <div className="text-sm text-muted-foreground">
                  Deadline: {new Date(donation.deadline).toLocaleDateString()}
                </div>

                {donation.status === 'active' && (
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSelectedDonation(donation.id);
                      setIsDialogOpen(true);
                    }}
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Make a Pledge
                  </Button>
                )}

                {donation.pledges.length > 0 && (
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold text-sm mb-2">Recent Pledges</h4>
                    <div className="space-y-1">
                      {donation.pledges.slice(-3).map((pledge) => (
                        <div
                          key={pledge.id}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-muted-foreground">
                            {pledge.alumniName}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(pledge.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make a Pledge</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePledge} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Pledge Amount ({getCurrencySymbol()}) *</Label>
              <Input
                id="amount"
                type="number"
                value={pledgeAmount}
                onChange={(e) => setPledgeAmount(e.target.value)}
                placeholder="Enter amount"
                required
                min="1"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setPledgeAmount('');
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Confirm Pledge</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
