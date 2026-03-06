import { useState, useEffect } from "react";
import { CalendarDays, CheckCircle2, XCircle, Clock, Plus, Search, FileText, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave (21 days)' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'maternity', label: 'Maternity Leave (12 weeks)' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'study', label: 'Study Leave' },
  { value: 'compassionate', label: 'Compassionate Leave' },
  { value: 'emergency', label: 'Emergency Leave' },
  { value: 'casual', label: 'Casual Leave' },
];

interface LeaveRequest {
  id: string;
  staff_name: string;
  user_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  reason: string | null;
  status: string;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  review_comment: string | null;
  created_at: string;
}

export default function LeaveManagement() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [reviewDialog, setReviewDialog] = useState<{ request: LeaveRequest; action: 'approved' | 'rejected' } | null>(null);
  const [reviewComment, setReviewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null);

  // Form state
  const [leaveType, setLeaveType] = useState("annual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const { toast } = useToast();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data: sid } = await supabase.rpc('get_user_school_id', { _user_id: userData.user.id });
    if (!sid) return;
    setSchoolId(sid);

    const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', userData.user.id).single();
    setCurrentUser({ id: userData.user.id, name: profile?.full_name || userData.user.email || '' });

    await fetchRequests(sid);
  };

  const fetchRequests = async (sid: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('school_id', sid)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  };

  const calcDays = (s: string, e: string) => {
    if (!s || !e) return 0;
    const diff = new Date(e).getTime() - new Date(s).getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
  };

  const submitRequest = async () => {
    if (!schoolId || !currentUser || !startDate || !endDate) return;
    setSubmitting(true);
    const days = calcDays(startDate, endDate);

    const { error } = await supabase.from('leave_requests').insert({
      school_id: schoolId,
      user_id: currentUser.id,
      staff_name: currentUser.name,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      days_requested: days,
      reason: reason || null,
      status: 'pending',
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Leave request submitted" });
      setShowForm(false);
      setLeaveType("annual");
      setStartDate("");
      setEndDate("");
      setReason("");
      await fetchRequests(schoolId);
    }
    setSubmitting(false);
  };

  const handleReview = async () => {
    if (!reviewDialog || !currentUser || !schoolId) return;
    setSubmitting(true);

    const { error } = await supabase
      .from('leave_requests')
      .update({
        status: reviewDialog.action,
        reviewed_by: currentUser.id,
        reviewed_by_name: currentUser.name,
        reviewed_at: new Date().toISOString(),
        review_comment: reviewComment || null,
      })
      .eq('id', reviewDialog.request.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `Leave request ${reviewDialog.action}` });
      setReviewDialog(null);
      setReviewComment("");
      await fetchRequests(schoolId);
    }
    setSubmitting(false);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge className="bg-green-600 hover:bg-green-700 text-white">Approved</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'cancelled': return <Badge variant="secondary">Cancelled</Badge>;
      default: return <Badge variant="outline" className="border-yellow-500 text-yellow-600"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  const filtered = requests.filter(r => {
    const q = searchQuery.toLowerCase();
    return r.staff_name.toLowerCase().includes(q) || r.leave_type.toLowerCase().includes(q) || r.status.toLowerCase().includes(q);
  });

  const pending = requests.filter(r => r.status === 'pending');
  const approved = requests.filter(r => r.status === 'approved');
  const rejected = requests.filter(r => r.status === 'rejected');
  const onLeaveNow = approved.filter(r => {
    const today = new Date().toISOString().split('T')[0];
    return r.start_date <= today && r.end_date >= today;
  });

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 text-center"><FileText className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{requests.length}</p><p className="text-sm text-muted-foreground">Total Requests</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Clock className="h-8 w-8 mx-auto text-yellow-500 mb-2" /><p className="text-2xl font-bold">{pending.length}</p><p className="text-sm text-muted-foreground">Pending</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><CheckCircle2 className="h-8 w-8 mx-auto text-green-600 mb-2" /><p className="text-2xl font-bold">{approved.length}</p><p className="text-sm text-muted-foreground">Approved</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><CalendarDays className="h-8 w-8 mx-auto text-blue-500 mb-2" /><p className="text-2xl font-bold">{onLeaveNow.length}</p><p className="text-sm text-muted-foreground">Currently On Leave</p></CardContent></Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input type="text" placeholder="Search by name, leave type, or status..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-12" />
        </div>
        <Button onClick={() => setShowForm(true)} className="h-12"><Plus className="h-4 w-4 mr-2" />Submit Leave Request</Button>
      </div>

      {/* Pending Requests */}
      {pending.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-yellow-600"><AlertTriangle className="h-5 w-5" />Pending Requests ({pending.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pending.map(r => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border rounded-lg bg-yellow-50/50 dark:bg-yellow-950/10">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{r.staff_name}</p>
                    <p className="text-sm text-muted-foreground">{LEAVE_TYPES.find(t => t.value === r.leave_type)?.label || r.leave_type} — {r.days_requested} day(s)</p>
                    <p className="text-sm text-muted-foreground">{new Date(r.start_date).toLocaleDateString()} → {new Date(r.end_date).toLocaleDateString()}</p>
                    {r.reason && <p className="text-sm mt-1 italic">"{r.reason}"</p>}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => setReviewDialog({ request: r, action: 'approved' })}><CheckCircle2 className="h-4 w-4 mr-1" />Approve</Button>
                    <Button size="sm" variant="destructive" onClick={() => setReviewDialog({ request: r, action: 'rejected' })}><XCircle className="h-4 w-4 mr-1" />Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Requests */}
      <Card>
        <CardHeader><CardTitle>Leave History</CardTitle></CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8"><CalendarDays className="h-12 w-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">No leave requests found.</p></div>
          ) : (
            <div className="space-y-3">
              {filtered.map(r => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{r.staff_name}</p>
                      {statusBadge(r.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{LEAVE_TYPES.find(t => t.value === r.leave_type)?.label || r.leave_type} — {r.days_requested} day(s)</p>
                    <p className="text-sm text-muted-foreground">{new Date(r.start_date).toLocaleDateString()} → {new Date(r.end_date).toLocaleDateString()}</p>
                    {r.reason && <p className="text-sm mt-1 italic text-muted-foreground">"{r.reason}"</p>}
                    {r.reviewed_by_name && <p className="text-xs text-muted-foreground mt-1">Reviewed by {r.reviewed_by_name}{r.review_comment ? `: "${r.review_comment}"` : ''}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground flex-shrink-0">{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Leave Request</DialogTitle>
            <DialogDescription>Fill in the details for your leave request.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Leave Type</Label>
              <Select value={leaveType} onValueChange={setLeaveType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{LEAVE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Start Date</Label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
              <div><Label>End Date</Label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
            </div>
            {startDate && endDate && <p className="text-sm text-muted-foreground">Duration: {calcDays(startDate, endDate)} day(s)</p>}
            <div><Label>Reason (Optional)</Label><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for leave request..." /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={submitRequest} disabled={!startDate || !endDate || submitting}>{submitting ? 'Submitting...' : 'Submit Request'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Confirmation */}
      <AlertDialog open={!!reviewDialog} onOpenChange={() => { setReviewDialog(null); setReviewComment(""); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{reviewDialog?.action === 'approved' ? 'Approve' : 'Reject'} Leave Request</AlertDialogTitle>
            <AlertDialogDescription>
              {reviewDialog?.action === 'approved' ? 'Approve' : 'Reject'} {reviewDialog?.request.staff_name}'s {reviewDialog?.request.leave_type} leave request for {reviewDialog?.request.days_requested} day(s)?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div><Label>Comment (Optional)</Label><Textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Add a comment..." /></div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReview} disabled={submitting} className={reviewDialog?.action === 'rejected' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}>
              {submitting ? 'Processing...' : reviewDialog?.action === 'approved' ? 'Approve' : 'Reject'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
