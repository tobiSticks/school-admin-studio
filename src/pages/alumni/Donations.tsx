import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, DollarSign, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, getCurrencySymbol } from '@/lib/currency';

const DONATION_CATEGORIES = [
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'scholarship', label: 'Scholarship Fund' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'welfare', label: 'Staff Welfare' },
];

export const DonationsPage = () => {
  const { donations, pledges, addDonation, addPledge, isLoading, schoolId } = useAlumni();
  const [isPledgeOpen, setIsPledgeOpen] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState('');
  const [pledgeForm, setPledgeForm] = useState({ amount: '', alumni_name: '', payment_reference: '' });
  const [donationForm, setDonationForm] = useState({ project_name: '', description: '', target_amount: '', deadline: '', category: 'infrastructure' });

  const handlePledge = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(pledgeForm.amount);
    if (amount > 0) {
      await addPledge({
        donation_id: selectedDonation,
        alumni_name: pledgeForm.alumni_name,
        amount,
        payment_status: 'pledged',
        payment_reference: pledgeForm.payment_reference,
        date: new Date().toISOString().split('T')[0],
        school_id: schoolId!,
      });
      setIsPledgeOpen(false);
      setPledgeForm({ amount: '', alumni_name: '', payment_reference: '' });
    }
  };

  const handleNewDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    await addDonation({
      project_name: donationForm.project_name,
      description: donationForm.description,
      target_amount: parseFloat(donationForm.target_amount),
      current_amount: 0,
      deadline: donationForm.deadline || undefined,
      status: 'active',
      category: donationForm.category,
      school_id: schoolId!,
    } as any);
    setIsDonationOpen(false);
    setDonationForm({ project_name: '', description: '', target_amount: '', deadline: '', category: 'infrastructure' });
  };

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{[1,2].map(i => <Skeleton key={i} className="h-64" />)}</div></div>;

  const getDonationPledges = (donationId: string) => pledges.filter(p => p.donation_id === donationId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Donations & Projects</h1>
          <p className="text-muted-foreground mt-2">Support school projects and initiatives</p>
        </div>
        <Button onClick={() => setIsDonationOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {donations.map(donation => {
          const progress = donation.target_amount > 0 ? (donation.current_amount / donation.target_amount) * 100 : 0;
          const donPledges = getDonationPledges(donation.id);
          const categoryLabel = DONATION_CATEGORIES.find(c => c.value === donation.category)?.label || donation.category;
          return (
            <Card key={donation.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{donation.project_name}</span>
                  <div className="flex gap-2">
                    <Badge variant="outline">{categoryLabel}</Badge>
                    <Badge variant={donation.status === 'active' ? 'default' : donation.status === 'completed' ? 'secondary' : 'destructive'}>{donation.status}</Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{donation.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{progress.toFixed(1)}%</span>
                  </div>
                  <Progress value={Math.min(progress, 100)} />
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{formatCurrency(donation.current_amount)}</span>
                    <span className="text-muted-foreground">of {formatCurrency(donation.target_amount)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span>{donPledges.length} pledges received</span>
                </div>
                {donation.deadline && <div className="text-sm text-muted-foreground">Deadline: {new Date(donation.deadline).toLocaleDateString()}</div>}
                {donation.status === 'active' && (
                  <Button className="w-full" onClick={() => { setSelectedDonation(donation.id); setIsPledgeOpen(true); }}>
                    <DollarSign className="h-4 w-4 mr-2" />Make a Pledge
                  </Button>
                )}
                {donPledges.length > 0 && (
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold text-sm mb-2">Recent Pledges</h4>
                    <div className="space-y-2">
                      {donPledges.slice(0, 5).map(pledge => (
                        <div key={pledge.id} className="flex justify-between items-center text-sm">
                          <div>
                            <span className="text-muted-foreground">{pledge.alumni_name}</span>
                            {pledge.payment_reference && <span className="text-xs text-muted-foreground ml-2">Ref: {pledge.payment_reference}</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{formatCurrency(pledge.amount)}</span>
                            <Badge variant={pledge.payment_status === 'paid' ? 'default' : 'outline'} className="text-xs">{pledge.payment_status}</Badge>
                          </div>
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

      {donations.length === 0 && <div className="text-center py-12"><p className="text-muted-foreground">No donation projects yet</p></div>}

      {/* Pledge Dialog */}
      <Dialog open={isPledgeOpen} onOpenChange={setIsPledgeOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Make a Pledge</DialogTitle></DialogHeader>
          <form onSubmit={handlePledge} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Name *</Label>
              <Input value={pledgeForm.alumni_name} onChange={e => setPledgeForm({ ...pledgeForm, alumni_name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Pledge Amount ({getCurrencySymbol()}) *</Label>
              <Input type="number" value={pledgeForm.amount} onChange={e => setPledgeForm({ ...pledgeForm, amount: e.target.value })} required min="1" />
            </div>
            <div className="space-y-2">
              <Label>Payment Reference (Bank Transfer)</Label>
              <Input value={pledgeForm.payment_reference} onChange={e => setPledgeForm({ ...pledgeForm, payment_reference: e.target.value })} placeholder="e.g., TRF/2024/001" />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsPledgeOpen(false)}>Cancel</Button>
              <Button type="submit">Confirm Pledge</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* New Donation Dialog */}
      <Dialog open={isDonationOpen} onOpenChange={setIsDonationOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Donation Project</DialogTitle></DialogHeader>
          <form onSubmit={handleNewDonation} className="space-y-4">
            <div className="space-y-2">
              <Label>Project Name *</Label>
              <Input value={donationForm.project_name} onChange={e => setDonationForm({ ...donationForm, project_name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={donationForm.description} onChange={e => setDonationForm({ ...donationForm, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Target Amount ({getCurrencySymbol()}) *</Label>
                <Input type="number" value={donationForm.target_amount} onChange={e => setDonationForm({ ...donationForm, target_amount: e.target.value })} required min="1" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={donationForm.category} onValueChange={v => setDonationForm({ ...donationForm, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DONATION_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Deadline</Label>
              <Input type="date" value={donationForm.deadline} onChange={e => setDonationForm({ ...donationForm, deadline: e.target.value })} />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsDonationOpen(false)}>Cancel</Button>
              <Button type="submit">Create Project</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
