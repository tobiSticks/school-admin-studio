// Main page component for Student Promotion Module
// This manages the state and coordinates all promotion actions
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dashboard } from '../components/Dashboard';
import { ClassComparisonChart } from '../components/ClassComparisonChart';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { BookOpen, RotateCcw, ChevronDown, ChevronUp, User, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockStudents } from '../data/mockStudents';
import { Student, PromotionStatus, StaffDetails } from '../types/student';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  // State management for student data
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  // Mock staff details - in production, this would come from authentication
  const currentStaff: StaffDetails = {
    staff_id: 'STAFF001',
    staff_name: 'Jane Doe',
    role: 'Academic Coordinator',
    action: '',
    timestamp: new Date().toISOString()
  };

  // Function to reverse a student's promotion
  const handleReversePromotion = (studentId: string) => {
    setStudents(prevStudents =>
      prevStudents.map(student => {
        if (student.student_id === studentId) {
          const staffDetails = {
            ...currentStaff,
            action: 'Reversed promotion',
            timestamp: new Date().toISOString()
          };
          
          return {
            ...student,
            promotion_status: 'not_promoted' as PromotionStatus,
            archived: false,
            timestamp: new Date().toISOString(),
            staff_details: staffDetails
          };
        }
        return student;
      })
    );

    const student = students.find(s => s.student_id === studentId);
    toast({
      title: '↻ Promotion Reversed',
      description: `Promotion for ${student?.first_name} ${student?.last_name} has been reversed.`,
      variant: 'destructive',
      duration: 3000,
    });
  };

  // Function to reverse all promotions for a class
  const handleReverseClassPromotions = (className: string) => {
    let reversedCount = 0;

    setStudents(prevStudents =>
      prevStudents.map(student => {
        if (student.class_name === className && 
            (student.promotion_status === 'promoted' || student.promotion_status === 'conditional')) {
          reversedCount++;
          const staffDetails = {
            ...currentStaff,
            action: `Bulk reversal for ${className}`,
            timestamp: new Date().toISOString()
          };

          return {
            ...student,
            promotion_status: 'not_promoted' as PromotionStatus,
            archived: false,
            timestamp: new Date().toISOString(),
            staff_details: staffDetails
          };
        }
        return student;
      })
    );

    toast({
      title: '↻ Class Promotions Reversed',
      description: `${reversedCount} promotion(s) in ${className} have been reversed.`,
      variant: 'destructive',
      duration: 4000,
    });
  };

  const getStatusBadge = (status: PromotionStatus) => {
    switch (status) {
      case 'promoted':
        return <Badge className="bg-success text-success-foreground">Promoted</Badge>;
      case 'conditional':
        return <Badge className="bg-warning text-warning-foreground">Conditional</Badge>;
      default:
        return <Badge variant="secondary">Not Promoted</Badge>;
    }
  };

  // Filter students based on search query
  const filteredStudents = searchQuery.trim()
    ? students.filter(student => 
        student.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.student_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.class_name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Dashboard at the top as requested */}
        <Dashboard students={students} />
        
        {/* View Grades Button */}
        <div className="mt-8 mb-6">
          <Button 
            onClick={() => navigate('/grades')}
            size="lg"
            className="w-full sm:w-auto shadow-lg hover:shadow-xl transition-smooth bg-primary hover:bg-primary-hover group"
          >
            <BookOpen className="w-5 h-5 mr-2 group-hover:rotate-12 transition-smooth" />
            <span className="font-semibold">Smart Promotion</span>
          </Button>
        </div>

        {/* Search Section */}
        <Card className="mb-8 overflow-hidden shadow-card hover:shadow-xl transition-smooth border-0 gradient-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="bg-gradient-to-r from-card to-card/80 border-b border-border/50">
            <CardTitle className="text-2xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent flex items-center gap-3">
              <Search className="w-6 h-6 text-primary" />
              Search Student Records
            </CardTitle>
            <CardDescription className="text-base">
              Search by name, student ID, or class to view records
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Type to search for students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 pl-10 text-base shadow-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Class Performance Comparison Chart */}
        <div className="mb-8">
          <ClassComparisonChart students={students} />
        </div>
        
        {/* Student Records Section */}
        {!searchQuery.trim() ? (
          <Card className="border-2 text-center py-16 shadow-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Search className="w-12 h-12 text-primary" />
                </div>
                <p className="text-muted-foreground text-lg font-medium">
                  Enter a search query above to find student records
                </p>
              </div>
            </CardContent>
          </Card>
        ) : filteredStudents.length === 0 ? (
          <Card className="border-2 text-center py-16 shadow-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-muted">
                  <Search className="w-12 h-12 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-lg font-medium">
                  No students found matching "{searchQuery}"
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-3xl font-bold text-foreground mb-6 flex items-center gap-3">
              <div className="h-10 w-1 bg-primary rounded-full"></div>
              Search Results ({filteredStudents.length})
            </h2>
            <div className="grid grid-cols-1 gap-6 mb-6">
              {['JSS 3A', 'JSS 3B', 'JSS 3C'].map((className) => {
                const classStudents = filteredStudents.filter(s => s.class_name === className);
                if (classStudents.length === 0) return null;
              const promotedInClass = classStudents.filter(s => s.promotion_status === 'promoted' || s.promotion_status === 'conditional').length;
              const isFullyPromoted = classStudents.length > 0 && promotedInClass === classStudents.length;
              const hasPromotedStudents = promotedInClass > 0;
              const isExpanded = expandedClass === className;
              
              return (
                <Card 
                  key={className} 
                  className="overflow-hidden shadow-card hover:shadow-xl transition-smooth border-0 gradient-card hover-lift"
                >
                  <div className="bg-gradient-to-r from-card to-card/80 border-b border-border/50 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-wrap">
                        <h3 className="font-bold text-xl text-card-foreground">{className}</h3>
                        {isFullyPromoted && (
                          <span className="text-xs bg-success/20 text-success px-3 py-1.5 rounded-full font-semibold border border-success/30 shadow-sm">
                            ✓ Fully Promoted
                          </span>
                        )}
                        <span className="text-sm font-medium text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
                          {promotedInClass} of {classStudents.length} promoted
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {hasPromotedStudents && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                className="shadow-md hover:shadow-lg transition-smooth"
                              >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reverse Class
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reverse All Promotions for {className}?</AlertDialogTitle>
                                <AlertDialogDescription className="space-y-3">
                                  <div>
                                    This will reverse promotions for all {promotedInClass} promoted students in {className}.
                                  </div>
                                  <div className="bg-muted p-3 rounded-lg text-sm">
                                    <strong>What will happen:</strong>
                                    <ul className="list-disc list-inside mt-2 space-y-1">
                                      <li>All promoted and conditionally promoted students will be set to "Not Promoted"</li>
                                      <li>Student records will be unarchived</li>
                                      <li>Action will be logged with timestamp and staff details</li>
                                    </ul>
                                  </div>
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleReverseClassPromotions(className)}
                                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                                >
                                  Confirm Reversal
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedClass(isExpanded ? null : className)}
                          className="font-medium hover:bg-primary/10 hover:text-primary transition-smooth"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-5 h-5 mr-2 transition-smooth" />
                              Hide Students
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-5 h-5 mr-2 transition-smooth" />
                              View Students
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-6 bg-gradient-to-br from-muted/20 to-muted/40 space-y-4 animate-accordion-down">
                      {classStudents.map((student, idx) => (
                        <Card 
                          key={student.student_id} 
                          className="p-5 shadow-md hover:shadow-lg transition-smooth border-l-4 border-primary/30 hover:border-primary gradient-card hover-lift"
                          style={{ animationDelay: `${idx * 0.05}s` }}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 shadow-sm">
                                <User className="w-6 h-6 text-primary" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-bold text-lg text-foreground">
                                    {student.first_name} {student.last_name}
                                  </h4>
                                  {getStatusBadge(student.promotion_status)}
                                </div>
                                <div className="text-sm text-muted-foreground font-medium mb-2">
                                  ID: <span className="text-foreground">{student.student_id}</span>
                                </div>
                                {student.staff_details && (
                                  <div className="mt-3 p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground space-y-1.5 border border-border/50">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-foreground">Last Action:</span>
                                      <span>{student.staff_details.action}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-foreground">By:</span>
                                      <span>{student.staff_details.staff_name} ({student.staff_details.role})</span>
                                    </div>
                                    {student.timestamp && (
                                      <div className="flex items-center gap-2">
                                        <span className="font-semibold text-foreground">Time:</span>
                                        <span>{new Date(student.timestamp).toLocaleString()}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {(student.promotion_status === 'promoted' || student.promotion_status === 'conditional') && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="destructive" 
                                    size="sm"
                                    className="shadow-md hover:shadow-lg transition-smooth"
                                  >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Reverse
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Reverse Promotion?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to reverse the promotion for {student.first_name} {student.last_name}?
                                      This will set their status back to "Not Promoted" and unarchive their record.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleReversePromotion(student.student_id)}
                                      className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                                    >
                                      Confirm Reversal
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
