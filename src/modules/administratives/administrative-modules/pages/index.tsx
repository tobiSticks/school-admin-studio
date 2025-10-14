import AdmissionHeader from "../components/AdmissionHeader";
import PictureUpload from "../components/PictureUpload";
import StudentInformation from "../components/StudentInformation";
import ParentInformation from "../components/ParentInformation";
import DisabilityInformation from "../components/DisabilityInformation";
import FormActions from "../components/FormActions";
// import { AdmissionEnrollment} from "@/modules/administratives";


const Index = () => {
  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-card rounded-lg shadow-lg overflow-hidden">
          <AdmissionHeader />
          
          <div className="p-8 space-y-6">
            <PictureUpload />
            <StudentInformation />
            <ParentInformation />
            <DisabilityInformation />
            <FormActions />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
