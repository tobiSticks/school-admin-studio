import { useState, useMemo } from "react";
import { Search, User, Phone, MapPin, ShieldCheck, AlertTriangle } from "lucide-react";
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
  pickupPerson: string;
  pickupOtherName: string;
  pickupOtherPhone: string;
  pickupOtherRelationship: string;
}

function getPickupLabel(p: string) {
  switch (p?.toLowerCase()) {
    case "father": return "Father";
    case "mother": return "Mother";
    case "both": return "Both Parents";
    case "others": return "Designated Person";
    default: return "Not Set";
  }
}

function getPickupBadgeVariant(p: string): "default" | "secondary" | "destructive" | "outline" {
  if (!p) return "destructive";
  return "default";
}

export default function QuickSearchPage() {
  const [search, setSearch] = useState("");

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["quick-search-pickup"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enrolled_students")
        .select(
          "id, surname, first_name, middle_name, class_sought, father_name, father_phone, father_workplace, father_residence, mother_name, mother_phone, mother_workplace, manual_admission_number, auto_admission_number, pickup_person, pickup_other_name, pickup_other_phone, pickup_other_relationship"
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
        pickupPerson: s.pickup_person || "",
        pickupOtherName: s.pickup_other_name || "",
        pickupOtherPhone: s.pickup_other_phone || "",
        pickupOtherRelationship: s.pickup_other_relationship || "",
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
        s.classSought.toLowerCase().includes(q) ||
        s.pickupOtherName.toLowerCase().includes(q)
    );
  }, [search, students]);

  const renderPickupSection = (s: PickupInfo) => {
    const pickup = s.pickupPerson?.toLowerCase();
    const label = getPickupLabel(s.pickupPerson);

    return (
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary uppercase tracking-wide">
            <ShieldCheck className="h-3.5 w-3.5" />
            After-School Pickup
          </div>
          <Badge variant={getPickupBadgeVariant(s.pickupPerson)} className="text-xs">
            {label}
          </Badge>
        </div>

        {pickup === "father" && (
          <div className="text-sm">
            <p className="font-medium">{s.fatherName || "—"}</p>
            {s.fatherPhone && (
              <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5">
                <Phone className="h-3 w-3" />
                <a href={`tel:${s.fatherPhone}`} className="hover:text-primary hover:underline">{s.fatherPhone}</a>
              </div>
            )}
          </div>
        )}

        {pickup === "mother" && (
          <div className="text-sm">
            <p className="font-medium">{s.motherName || "—"}</p>
            {s.motherPhone && (
              <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5">
                <Phone className="h-3 w-3" />
                <a href={`tel:${s.motherPhone}`} className="hover:text-primary hover:underline">{s.motherPhone}</a>
              </div>
            )}
          </div>
        )}

        {pickup === "both" && (
          <div className="text-sm space-y-1">
            <div>
              <span className="text-xs text-muted-foreground">Father:</span>{" "}
              <span className="font-medium">{s.fatherName || "—"}</span>
              {s.fatherPhone && <span className="text-muted-foreground ml-1">({s.fatherPhone})</span>}
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Mother:</span>{" "}
              <span className="font-medium">{s.motherName || "—"}</span>
              {s.motherPhone && <span className="text-muted-foreground ml-1">({s.motherPhone})</span>}
            </div>
          </div>
        )}

        {pickup === "others" && (
          <div className="text-sm">
            <p className="font-medium">{s.pickupOtherName || "—"}</p>
            {s.pickupOtherRelationship && (
              <p className="text-xs text-muted-foreground">Relationship: {s.pickupOtherRelationship}</p>
            )}
            {s.pickupOtherPhone && (
              <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5">
                <Phone className="h-3 w-3" />
                <a href={`tel:${s.pickupOtherPhone}`} className="hover:text-primary hover:underline">{s.pickupOtherPhone}</a>
              </div>
            )}
          </div>
        )}

        {!pickup && (
          <div className="flex items-center gap-1.5 text-xs text-destructive">
            <AlertTriangle className="h-3 w-3" />
            No pickup person designated
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Search className="h-7 w-7 text-primary" />
          Quick Search — After-School Pickup
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search a student to see who is authorized to pick them up after school
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by student name, parent name, phone, class, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11"
          autoFocus
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading students...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {search ? `No students found matching "${search}"` : "No enrolled students found."}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.studentId} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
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
                {/* Pickup Authorization - Primary Focus */}
                {renderPickupSection(s)}

                <Separator />

                {/* Parent Contacts */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {s.fatherName && (
                    <div className="space-y-0.5">
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide" style={{ fontSize: '0.65rem' }}>Father</p>
                      <p className="font-medium text-sm">{s.fatherName}</p>
                      {s.fatherPhone && (
                        <a href={`tel:${s.fatherPhone}`} className="text-muted-foreground hover:text-primary flex items-center gap-1">
                          <Phone className="h-2.5 w-2.5" />{s.fatherPhone}
                        </a>
                      )}
                    </div>
                  )}
                  {s.motherName && (
                    <div className="space-y-0.5">
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide" style={{ fontSize: '0.65rem' }}>Mother</p>
                      <p className="font-medium text-sm">{s.motherName}</p>
                      {s.motherPhone && (
                        <a href={`tel:${s.motherPhone}`} className="text-muted-foreground hover:text-primary flex items-center gap-1">
                          <Phone className="h-2.5 w-2.5" />{s.motherPhone}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Showing {filtered.length} of {students.length} student{students.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
