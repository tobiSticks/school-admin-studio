import { StudentListView } from '../components/StudentListView';

const StudentListPage = () => {
  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Student List</h1>
          <p className="text-muted-foreground mt-2">
            View and manage all enrolled students
          </p>
        </div>
        <StudentListView />
      </div>
    </div>
  );
};

export default StudentListPage;
