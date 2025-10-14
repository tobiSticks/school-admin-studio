import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ParentInformation = () => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 text-card-foreground">Parent/Guardian Information</h3>
      <Tabs defaultValue="father" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="father">Father/Guardian</TabsTrigger>
          <TabsTrigger value="mother">Mother</TabsTrigger>
        </TabsList>
        <TabsContent value="father" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fatherName">Name of Father/Guardian</Label>
              <Input id="fatherName" placeholder="Enter full name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fatherOccupation">Occupation</Label>
              <Input id="fatherOccupation" placeholder="Enter occupation" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fatherState">State of Origin</Label>
              <Input id="fatherState" placeholder="Enter state" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fatherNationality">Nationality</Label>
              <Input id="fatherNationality" placeholder="Enter nationality" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fatherPhone">Phone</Label>
              <Input id="fatherPhone" type="tel" placeholder="Enter phone number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fatherEmail">Email</Label>
              <Input id="fatherEmail" type="email" placeholder="Enter email address" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="fatherWorkplace">Workplace Address</Label>
              <Input id="fatherWorkplace" placeholder="Enter workplace address" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="fatherResidence">Residential Address</Label>
              <Input id="fatherResidence" placeholder="Enter residential address" />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="mother" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="motherName">Mother's Name</Label>
              <Input id="motherName" placeholder="Enter full name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherOccupation">Occupation</Label>
              <Input id="motherOccupation" placeholder="Enter occupation" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherState">State of Origin</Label>
              <Input id="motherState" placeholder="Enter state" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherNationality">Nationality</Label>
              <Input id="motherNationality" placeholder="Enter nationality" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherPhone">Phone</Label>
              <Input id="motherPhone" type="tel" placeholder="Enter phone number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherEmail">Email</Label>
              <Input id="motherEmail" type="email" placeholder="Enter email address" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="motherWorkplace">Workplace Address</Label>
              <Input id="motherWorkplace" placeholder="Enter workplace address" />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};

export default ParentInformation;
