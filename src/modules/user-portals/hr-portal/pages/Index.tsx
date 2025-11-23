import { useState } from 'react';
import { useHRPortal } from '../contexts/HRPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserPlus, Calendar, TrendingUp, Briefcase } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function HRPortalDashboard() {
  const { stats, staff, leaveRequests, recruitments, performanceReviews } = useHRPortal();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Briefcase className="h-8 w-8 text-primary" />
              HR Officer Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Staff management and human resources</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Staff" value={stats.totalStaff} icon={Users} />
          <StatCard title="On Leave" value={stats.onLeave} icon={Calendar} />
          <StatCard title="Pending Recruitment" value={stats.pendingRecruitment} icon={UserPlus} />
          <StatCard title="Upcoming Reviews" value={stats.upcomingReviews} icon={TrendingUp} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="leave">Leave Requests</TabsTrigger>
            <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Pending Leave Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {leaveRequests.filter(l => l.status === 'pending').slice(0, 3).map((leave) => (
                      <div key={leave.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{leave.staffName}</p>
                          <p className="text-sm text-muted-foreground">{leave.leaveType} • {leave.days} days</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">Reject</Button>
                          <Button size="sm">Approve</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Active Recruitments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recruitments.filter(r => r.status === 'open').slice(0, 3).map((recruitment) => (
                      <div key={recruitment.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{recruitment.position}</p>
                          <p className="text-sm text-muted-foreground">{recruitment.department}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{recruitment.applications} applications</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="staff" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Staff Directory</CardTitle>
                <CardDescription>Employee information and management</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {staff.map((member) => (
                    <div key={member.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{member.name}</h4>
                          <p className="text-sm text-muted-foreground">{member.role} • {member.department}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Employee ID: {member.employeeId} • {member.email}
                          </p>
                        </div>
                        <Badge variant={member.status === 'active' ? 'secondary' : 'outline'}>
                          {member.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Hire Date</p>
                          <p className="text-sm">{formatDate(member.hireDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="text-sm">{member.phone}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline">View Profile</Button>
                        <Button size="sm">Edit</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leave" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Leave Requests</CardTitle>
                <CardDescription>Staff leave applications and approvals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaveRequests.map((leave) => (
                    <div key={leave.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{leave.staffName}</h4>
                          <p className="text-sm text-muted-foreground">{leave.employeeId} • {leave.leaveType}</p>
                        </div>
                        <Badge variant={leave.status === 'approved' ? 'secondary' : leave.status === 'rejected' ? 'destructive' : 'outline'}>
                          {leave.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Duration</p>
                          <p className="text-sm">{leave.days} days</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Date Range</p>
                          <p className="text-sm">{formatDate(leave.startDate)} - {formatDate(leave.endDate)}</p>
                        </div>
                      </div>
                      <p className="text-sm">Reason: {leave.reason}</p>
                      <p className="text-xs text-muted-foreground">Submitted: {formatDate(leave.submittedDate)}</p>
                      {leave.status === 'pending' && (
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="outline">Reject</Button>
                          <Button size="sm">Approve</Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recruitment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recruitment Pipeline</CardTitle>
                <CardDescription>Job postings and candidate management</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recruitments.map((recruitment) => (
                    <div key={recruitment.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{recruitment.position}</h4>
                          <p className="text-sm text-muted-foreground">{recruitment.department} • {recruitment.vacancies} vacancies</p>
                        </div>
                        <Badge variant={recruitment.status === 'open' ? 'default' : 'secondary'}>
                          {recruitment.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Applications</p>
                          <p className="text-sm font-semibold">{recruitment.applications}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Shortlisted</p>
                          <p className="text-sm font-semibold">{recruitment.shortlisted}</p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">Deadline: {formatDate(recruitment.deadline)}</p>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline">View Applications</Button>
                        {recruitment.status === 'open' && <Button size="sm">Manage</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Reviews</CardTitle>
                <CardDescription>Staff performance evaluations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceReviews.map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{review.staffName}</h4>
                          <p className="text-sm text-muted-foreground">{review.employeeId} • {review.reviewPeriod}</p>
                        </div>
                        <Badge variant={review.status === 'completed' ? 'secondary' : 'outline'}>
                          {review.status}
                        </Badge>
                      </div>
                      {review.status === 'completed' && review.rating && (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div>
                            <p className="text-xs text-muted-foreground">Rating</p>
                            <p className="text-sm font-semibold">{review.rating}/5.0</p>
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">Scheduled: {formatDate(review.scheduledDate)}</p>
                      <div className="flex gap-2 mt-2">
                        {review.status === 'scheduled' && <Button size="sm">Start Review</Button>}
                        {review.status === 'completed' && <Button size="sm" variant="outline">View Report</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
