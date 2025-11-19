import { EnrollmentProvider } from '../context/EnrollmentContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EnrollmentForm from './EnrollmentForm';
import { StudentListView } from '../components/StudentListView';

const Index = () => {
  return (
    <EnrollmentProvider>
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="form" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="form">Admission & Enrollment</TabsTrigger>
              <TabsTrigger value="list">Student List</TabsTrigger>
            </TabsList>
            <TabsContent value="form">
              <EnrollmentForm />
            </TabsContent>
            <TabsContent value="list">
              <StudentListView />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </EnrollmentProvider>
  );
};

export default Index;
