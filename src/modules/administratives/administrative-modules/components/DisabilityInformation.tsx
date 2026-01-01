import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const DisabilityInformation = () => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 text-card-foreground">Disability Information</h3>
      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base">Does your child have any disability?</Label>
          <RadioGroup defaultValue="no" className="flex gap-6">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="disability-yes" />
              <Label htmlFor="disability-yes" className="font-normal cursor-pointer">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="disability-no" />
              <Label htmlFor="disability-no" className="font-normal cursor-pointer">No</Label>
            </div>
          </RadioGroup>
        </div>
        <div className="space-y-3">
          <Label className="text-base">Does your child have learning disability?</Label>
          <RadioGroup defaultValue="no" className="flex gap-6">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="learning-yes" />
              <Label htmlFor="learning-yes" className="font-normal cursor-pointer">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="learning-no" />
              <Label htmlFor="learning-no" className="font-normal cursor-pointer">No</Label>
            </div>
          </RadioGroup>
        </div>
      </div>
    </Card>
  );
};

export default DisabilityInformation;
