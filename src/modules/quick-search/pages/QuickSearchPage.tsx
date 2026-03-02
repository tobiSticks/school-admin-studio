import { useState, useMemo } from "react";
import { Search, User, Phone, MapPin, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Separator } from "@/components/ui/separator";

interface PickupInfo {
  studentId: string;
  studentName: string;
  classSought: string;
  fatherName: string;
  fatherPhone: string;
  fatherWorkplace: string;
  fatherResidence: string;
  motherName: string;
  motherPhone: string;
  motherWorkplace: string;
  admissionNumber: string;
}

export default function QuickSearchPage() {
  const [search, setSearch] = useState("");

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["quick-search-pickup"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrolled_students")
        .select(
          "id, surname, first_name, middle_name, class_sought, father_name, father_phone, father_workplace, father_residence, mother_name, mother_phone, mother_workplace, manual_admission_number, auto_admission_number"
        );
      if (error) throw error;
      return (data || []).map((s) => ({
        studentId: s.id,
        studentName: `${s.surname} ${s.first_name} ${s.middle_name || ""}`.trim(),
        classSought: s.class_sought,
        fatherName: s.father_name,
        fatherPhone: s.father_phone,
        fatherWorkplace: s.father_workplace,
        fatherResidence: s.father_residence,
        motherName: s.mother_name,
        motherPhone: s.mother_phone,
        motherWorkplace: s.mother_workplace,
        admissionNumber: s.manual_admission_number || s.auto_admission_number,
      })) as PickupInfo[];
    },
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.motherName.toLowerCase().includes(q) ||
        s.fatherPhone.includes(q) ||
        s.motherPhone.includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.classSought.toLowerCase().includes(q)
    );
  }, [search, students]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Search className="h-7 w-7 text-primary" />
          Quick Search
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search after-school pickup information for enrolled students
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by student name, parent name, phone, class, or admission number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading students...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {search ? "No matching students found." : "No enrolled students found."}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.studentId} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{s.studentName}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.admissionNumber && `#${s.admissionNumber}`}
                    </p>
                  </div>
                  {s.classSought && (
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {s.classSought}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {/* Father */}
                {s.fatherName && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      <User className="h-3 w-3" /> Father / Guardian
                    </div>
                    <p className="text-sm font-medium">{s.fatherName}</p>
                    {s.fatherPhone && (
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        <a href={`tel:${s.fatherPhone}`} className="hover:text-primary hover:underline">
                          {s.fatherPhone}
                        </a>
                      </div>
                    )}
                    {(s.fatherWorkplace || s.fatherResidence) && (
                      <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                        <span>{s.fatherResidence || s.fatherWorkplace}</span>
                      </div>
                    )}
                  </div>
                )}

                {s.fatherName && s.motherName && <Separator />}

                {/* Mother */}
                {s.motherName && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      <User className="h-3 w-3" /> Mother
                    </div>
                    <p className="text-sm font-medium">{s.motherName}</p>
                    {s.motherPhone && (
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        <a href={`tel:${s.motherPhone}`} className="hover:text-primary hover:underline">
                          {s.motherPhone}
                        </a>
                      </div>
                    )}
                    {s.motherWorkplace && (
                      <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                        <span>{s.motherWorkplace}</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Result count */}
      {!isLoading && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Showing {filtered.length} of {students.length} student{students.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
