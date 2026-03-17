import { useState } from 'react';
import { useMinistryPortal } from '../contexts/MinistryPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Building2,
  Users,
  GraduationCap,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Download,
  Search,
  BarChart3,
  Shield,
  Eye,
  Loader2,
} from 'lucide-react';
import { PortalChatTab } from '@/modules/user-portals/shared/components/PortalChatTab';

interface MinistryPortalDashboardProps {
  externalActiveTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function MinistryPortalDashboard({ externalActiveTab, onTabChange }: MinistryPortalDashboardProps) {
  const { stats, schools, academics, finances, staffDistribution, compliance, reports, regionalDistribution } = useMinistryPortal();
  const [internalActiveTab, setInternalActiveTab] = useState('overview');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [selectedSchool, setSelectedSchool] = useState<string | null>(null);

  const activeTab = externalActiveTab ?? internalActiveTab;
  const handleTabChange = (tab: string) => {
    if (onTabChange) onTabChange(tab);
    else setInternalActiveTab(tab);
  };

  const filteredSchools = schools.filter(s =>
    s.name.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    s.state.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    s.region.toLowerCase().includes(schoolSearch.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000000) return `₦${(amount / 1000000000).toFixed(1)}B`;
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(0)}M`;
    return `₦${amount.toLocaleString()}`;
  };

  const getAccreditationColor = (status: string) => {
    switch (status) {
      case 'accredited': return 'bg-emerald-500/10 text-emerald-700 border-emerald-200';
      case 'provisional': return 'bg-amber-500/10 text-amber-700 border-amber-200';
      case 'expired': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'pending': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-destructive';
  };

  const getFlagColor = (flag: string | null) => {
    switch (flag) {
      case 'critical': return 'bg-destructive/10 text-destructive';
      case 'warning': return 'bg-amber-500/10 text-amber-700';
      default: return 'bg-emerald-500/10 text-emerald-700';
    }
  };

  // ── OVERVIEW TAB ──
  const renderOverview = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Ministry Overview</h2>
        <p className="text-muted-foreground">National education supervision dashboard</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Schools', value: stats.totalSchools.toLocaleString(), icon: Building2, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Total Students', value: stats.totalStudents.toLocaleString(), icon: GraduationCap, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: 'Total Staff', value: stats.totalStaff.toLocaleString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
          { label: 'Avg Pass Rate', value: `${stats.avgPassRate}%`, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-500/10' },
        ].map((kpi) => (
          <Card key={kpi.label} className="border shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{kpi.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{kpi.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                  <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Fee Collection Rate', value: `${stats.avgFeeCollection}%`, sub: 'Across all schools' },
          { label: 'Accredited Schools', value: stats.accreditedSchools.toString(), sub: `of ${stats.totalSchools} total` },
          { label: 'Flagged Schools', value: stats.flaggedSchools.toString(), sub: 'Require attention' },
          { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), sub: 'Current academic year' },
        ].map((item) => (
          <Card key={item.label} className="border shadow-sm">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="text-xl font-bold text-foreground mt-1">{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Regional Distribution */}
      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Regional Distribution</CardTitle>
          <CardDescription>Schools and students by geo-political zone</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {regionalDistribution.map((region) => (
              <div key={region.region} className="flex items-center gap-4">
                <span className="text-sm font-medium text-foreground w-32 shrink-0">{region.region}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">{region.count} schools</span>
                    <span className="text-xs text-muted-foreground">{region.students.toLocaleString()} students</span>
                  </div>
                  <Progress value={(region.count / 68) * 100} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top & Bottom Schools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Top Performing Schools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schools.sort((a, b) => b.healthScore - a.healthScore).slice(0, 5).map((school, i) => (
                <div key={school.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-muted-foreground w-6">#{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{school.name}</p>
                      <p className="text-xs text-muted-foreground">{school.state}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${getHealthColor(school.healthScore)}`}>{school.healthScore}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Schools Requiring Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schools.sort((a, b) => a.healthScore - b.healthScore).slice(0, 5).map((school) => (
                <div key={school.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{school.name}</p>
                    <p className="text-xs text-muted-foreground">{school.state} · Pass rate: {school.passRate}%</p>
                  </div>
                  <Badge variant="outline" className={getAccreditationColor(school.accreditationStatus)}>
                    {school.accreditationStatus}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // ── SCHOOLS TAB ──
  const renderSchools = () => (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Schools Directory</h2>
          <p className="text-muted-foreground">{stats.totalSchools} registered schools nationwide</p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search schools..." value={schoolSearch} onChange={(e) => setSchoolSearch(e.target.value)} className="pl-10" />
        </div>
      </div>

      {selectedSchool ? (
        (() => {
          const school = schools.find(s => s.id === selectedSchool);
          if (!school) return null;
          return (
            <Card className="border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{school.name}</CardTitle>
                  <CardDescription>{school.state}, {school.region}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedSchool(null)}>Back to List</Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Students', value: school.totalStudents.toLocaleString() },
                    { label: 'Staff', value: school.totalStaff.toString() },
                    { label: 'Pass Rate', value: `${school.passRate}%` },
                    { label: 'Fee Collection', value: `${school.feeCollectionRate}%` },
                    { label: 'Teacher:Student', value: school.teacherStudentRatio },
                    { label: 'Health Score', value: `${school.healthScore}%` },
                    { label: 'Accreditation', value: school.accreditationStatus },
                    { label: 'Last Inspection', value: school.lastInspection },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-lg font-semibold text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })()
      ) : (
        <Card className="border shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>School Name</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Students</TableHead>
                  <TableHead className="text-right">Pass Rate</TableHead>
                  <TableHead className="text-right">Fee Collection</TableHead>
                  <TableHead>Accreditation</TableHead>
                  <TableHead className="text-right">Health</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSchools.map((school) => (
                  <TableRow key={school.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedSchool(school.id)}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{school.name}</p>
                        <p className="text-xs text-muted-foreground">{school.state}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{school.region}</TableCell>
                    <TableCell className="text-right font-medium">{school.totalStudents.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">{school.passRate}%</TableCell>
                    <TableCell className="text-right font-medium">{school.feeCollectionRate}%</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getAccreditationColor(school.accreditationStatus)}>
                        {school.accreditationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-bold ${getHealthColor(school.healthScore)}`}>{school.healthScore}</TableCell>
                    <TableCell><Eye className="h-4 w-4 text-muted-foreground" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // ── ACADEMICS TAB ──
  const renderAcademics = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Academic Performance</h2>
        <p className="text-muted-foreground">Aggregate performance metrics across all schools</p>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Subject Performance Overview</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Avg Score</TableHead>
                <TableHead className="text-right">Pass Rate</TableHead>
                <TableHead>Top School</TableHead>
                <TableHead>Bottom School</TableHead>
                <TableHead>Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {academics.map((subject) => (
                <TableRow key={subject.subject}>
                  <TableCell className="font-medium text-foreground">{subject.subject}</TableCell>
                  <TableCell className="text-right">{subject.avgScore}%</TableCell>
                  <TableCell className="text-right font-medium">{subject.passRate}%</TableCell>
                  <TableCell className="text-sm text-emerald-600">{subject.topSchool}</TableCell>
                  <TableCell className="text-sm text-destructive">{subject.bottomSchool}</TableCell>
                  <TableCell>
                    {subject.trend === 'up' && <TrendingUp className="h-4 w-4 text-emerald-600" />}
                    {subject.trend === 'down' && <TrendingDown className="h-4 w-4 text-destructive" />}
                    {subject.trend === 'stable' && <Minus className="h-4 w-4 text-muted-foreground" />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Overall Avg Score</p>
            <p className="text-3xl font-bold text-foreground mt-2">
              {(academics.reduce((s, a) => s + a.avgScore, 0) / academics.length).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Overall Pass Rate</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">
              {(academics.reduce((s, a) => s + a.passRate, 0) / academics.length).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Subjects Trending Up</p>
            <p className="text-3xl font-bold text-primary mt-2">
              {academics.filter(a => a.trend === 'up').length}/{academics.length}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // ── FINANCE TAB ──
  const renderFinance = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Financial Overview</h2>
        <p className="text-muted-foreground">Revenue, fee collection, and budget utilization across schools</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold text-foreground mt-1">{formatCurrency(stats.totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Avg Collection Rate</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.avgFeeCollection}%</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Schools with Flags</p>
            <p className="text-2xl font-bold text-destructive mt-1">{finances.filter(f => f.flag).length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">School Financial Health</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>School</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Collected</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead className="text-right">Collection %</TableHead>
                <TableHead className="text-right">Budget Used</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {finances.map((f) => (
                <TableRow key={f.schoolName}>
                  <TableCell className="font-medium text-foreground">{f.schoolName}</TableCell>
                  <TableCell className="text-right">{formatCurrency(f.totalRevenue)}</TableCell>
                  <TableCell className="text-right text-emerald-600">{formatCurrency(f.feeCollected)}</TableCell>
                  <TableCell className="text-right text-destructive">{formatCurrency(f.feeOutstanding)}</TableCell>
                  <TableCell className="text-right font-medium">{f.collectionRate}%</TableCell>
                  <TableCell className="text-right">{((f.budgetSpent / f.budgetAllocated) * 100).toFixed(0)}%</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getFlagColor(f.flag)}>
                      {f.flag || 'Healthy'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // ── STAFF TAB ──
  const renderStaff = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Staff Analytics</h2>
        <p className="text-muted-foreground">{stats.totalStaff.toLocaleString()} total staff across {stats.totalSchools} schools</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Teacher:Student Ratio</p>
            <p className="text-2xl font-bold text-foreground mt-1">1:{Math.round(stats.totalStudents / staffDistribution[0].count)}</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Teaching Staff</p>
            <p className="text-2xl font-bold text-primary mt-1">{staffDistribution[0].count.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{staffDistribution[0].percentage}% of total</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Admin & Support Staff</p>
            <p className="text-2xl font-bold text-foreground mt-1">{(stats.totalStaff - staffDistribution[0].count).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Staff Distribution by Role</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {staffDistribution.map((staff) => (
              <div key={staff.role} className="flex items-center gap-4">
                <span className="text-sm font-medium text-foreground w-40 shrink-0">{staff.role}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">{staff.count.toLocaleString()}</span>
                    <span className="text-xs font-medium text-foreground">{staff.percentage}%</span>
                  </div>
                  <Progress value={staff.percentage} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // ── COMPLIANCE TAB ──
  const renderCompliance = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Compliance & Accreditation</h2>
        <p className="text-muted-foreground">School accreditation status and policy compliance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Accredited', count: compliance.filter(c => c.accreditation === 'accredited').length, color: 'text-emerald-600' },
          { label: 'Provisional', count: compliance.filter(c => c.accreditation === 'provisional').length, color: 'text-amber-600' },
          { label: 'Expired', count: compliance.filter(c => c.accreditation === 'expired').length, color: 'text-destructive' },
          { label: 'Avg Compliance', count: Math.round(compliance.reduce((s, c) => s + c.policyCompliance, 0) / compliance.length), color: 'text-primary', suffix: '%' },
        ].map((item) => (
          <Card key={item.label} className="border shadow-sm">
            <CardContent className="p-5 text-center">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.count}{item.suffix || ''}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>School</TableHead>
                <TableHead>Accreditation</TableHead>
                <TableHead>Last Inspection</TableHead>
                <TableHead>Next Inspection</TableHead>
                <TableHead className="text-right">Compliance</TableHead>
                <TableHead>Flags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {compliance.map((item) => (
                <TableRow key={item.schoolName}>
                  <TableCell className="font-medium text-foreground">{item.schoolName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getAccreditationColor(item.accreditation)}>{item.accreditation}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.lastInspection}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.nextInspection}</TableCell>
                  <TableCell className="text-right">
                    <span className={`font-medium ${item.policyCompliance >= 80 ? 'text-emerald-600' : item.policyCompliance >= 60 ? 'text-amber-600' : 'text-destructive'}`}>
                      {item.policyCompliance}%
                    </span>
                  </TableCell>
                  <TableCell>
                    {item.flags.length === 0 ? (
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {item.flags.map((flag) => (
                          <Badge key={flag} variant="outline" className="text-xs bg-destructive/10 text-destructive border-destructive/20">{flag}</Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // ── REPORTS TAB ──
  const renderReports = () => (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Reports</h2>
        <p className="text-muted-foreground">Pre-built reports and export-ready summaries</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report) => (
          <Card key={report.id} className="border shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <Badge variant="outline" className="text-xs">{report.category}</Badge>
                <Badge variant="outline" className={
                  report.status === 'ready' ? 'bg-emerald-500/10 text-emerald-700 border-emerald-200' :
                  report.status === 'generating' ? 'bg-amber-500/10 text-amber-700 border-amber-200' :
                  'bg-muted text-muted-foreground border-border'
                }>
                  {report.status === 'generating' && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                  {report.status === 'scheduled' && <Clock className="h-3 w-3 mr-1" />}
                  {report.status}
                </Badge>
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">{report.title}</h3>
              <p className="text-xs text-muted-foreground mb-4">{report.generatedAt} · {report.format.toUpperCase()}</p>
              {report.status === 'ready' && (
                <Button variant="outline" size="sm" className="w-full">
                  <Download className="h-3 w-3 mr-2" />
                  Download {report.format.toUpperCase()}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // ── MESSAGES TAB ──
  const renderMessages = () => (
    <div className="h-[calc(100vh-120px)]">
      <PortalChatTab />
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'schools': return renderSchools();
      case 'academics': return renderAcademics();
      case 'finance': return renderFinance();
      case 'staff': return renderStaff();
      case 'compliance': return renderCompliance();
      case 'reports': return renderReports();
      case 'messages': return renderMessages();
      default: return renderOverview();
    }
  };

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      {renderContent()}
    </ScrollArea>
  );
}
