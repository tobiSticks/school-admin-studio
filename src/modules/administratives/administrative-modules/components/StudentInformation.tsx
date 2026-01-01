import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const StudentInformation = () => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 text-card-foreground">Student Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="surname">Surname</Label>
          <Input id="surname" placeholder="Enter surname" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" placeholder="Enter first name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="middleName">Middle Name</Label>
          <Input id="middleName" placeholder="Enter middle name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sex">Sex</Label>
          <Select>
            <SelectTrigger id="sex">
              <SelectValue placeholder="Select sex" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="age">Age</Label>
          <Input id="age" type="number" placeholder="Enter age" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dob">Date of Birth</Label>
          <Input id="dob" type="date" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="placeOfBirth">Place of Birth</Label>
          <Input id="placeOfBirth" placeholder="Enter place of birth" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="language">Language Spoken</Label>
          <Input id="language" placeholder="Enter language" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stateOfOrigin">State of Origin</Label>
          <Input id="stateOfOrigin" placeholder="Enter state" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lga">Local Government</Label>
          <Input id="lga" placeholder="Enter LGA" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nationality">Nationality</Label>
          <Input id="nationality" placeholder="Enter nationality" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="religion">Religion</Label>
          <Input id="religion" placeholder="Enter religion" />
        </div>
        <div className="space-y-2 md:col-span-3">
          <Label htmlFor="previousSchools">Previous School(s) Attended</Label>
          <Textarea
            id="previousSchools"
            placeholder="Provide details and dates"
            className="min-h-[100px]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="classCompleted">Class Just Completed</Label>
          <Input id="classCompleted" placeholder="e.g., Primary 5" />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="classSought">Class Into Which Admission Is Sought</Label>
          <Input id="classSought" placeholder="e.g., Primary 6" />
        </div>
      </div>
    </Card>
  );
};

export default StudentInformation;
