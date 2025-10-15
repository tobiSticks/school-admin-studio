import { useState } from "react";
import Layout from "../components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, User, Calendar, Heart, CreditCard } from "lucide-react";
import { mockStudents, Student } from "../lib/mockData";
import { Badge } from "@/components/ui/badge";

const Students = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const filteredStudents = mockStudents.filter(
    (student) =>
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.class.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold">Student Search</h1>
          <p className="text-muted-foreground mt-2">
            Search and view individual student records
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, ID, or class..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button>Search</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Search Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {filteredStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`w-full text-left p-4 rounded-lg transition-colors ${
                      selectedStudent?.id === student.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary hover:bg-secondary/80"
                    }`}
                  >
                    <p className="font-semibold">{student.fullName}</p>
                    <p className="text-sm opacity-90">
                      {student.class} • {student.id}
                    </p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {selectedStudent ? (
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{selectedStudent.fullName}</CardTitle>
                      <p className="text-muted-foreground">
                        {selectedStudent.id} • Class {selectedStudent.class}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-success border-success">
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                        <p className="font-semibold">{selectedStudent.dob}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Gender</p>
                        <p className="font-semibold">{selectedStudent.gender}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">National ID</p>
                        <p className="font-semibold">{selectedStudent.nationalId}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Attendance Rate</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-secondary rounded-full h-2">
                          <div
                            className="bg-success h-2 rounded-full transition-all"
                            style={{ width: `${selectedStudent.attendance}%` }}
                          />
                        </div>
                        <span className="font-bold text-success">{selectedStudent.attendance}%</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Heart className="h-5 w-5 text-muted-foreground mt-1" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Health Record</p>
                        <p className="text-sm">{selectedStudent.healthRecord}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Academic Performance</h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    {selectedStudent.performanceReport.map((report) => (
                      <div
                        key={report.subject}
                        className="flex items-center justify-between p-3 rounded-lg bg-secondary"
                      >
                        <span className="font-medium">{report.subject}</span>
                        <Badge
                          variant="outline"
                          className={
                            report.grade === "A"
                              ? "bg-success/10 text-success border-success"
                              : report.grade === "B"
                              ? "bg-info/10 text-info border-info"
                              : "bg-warning/10 text-warning border-warning"
                          }
                        >
                          {report.grade}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Payment History</h3>
                  <div className="space-y-2">
                    {selectedStudent.paymentHistory.map((payment, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-lg bg-secondary"
                      >
                        <div>
                          <p className="font-medium">{payment.term}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">₦{payment.amount.toLocaleString()}</p>
                          <Badge
                            variant="outline"
                            className={
                              payment.status === "Paid"
                                ? "bg-success/10 text-success border-success"
                                : payment.status === "Partial"
                                ? "bg-warning/10 text-warning border-warning"
                                : "bg-destructive/10 text-destructive border-destructive"
                            }
                          >
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="lg:col-span-2 flex items-center justify-center min-h-[500px]">
              <div className="text-center text-muted-foreground">
                <Search className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg">Select a student to view details</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Students;
