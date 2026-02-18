import StudentTable from "../components/StudentTable";
import Layout from "../components/Layout";

const Students = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Student Directory</h1>
          <p className="text-muted-foreground mt-1">Search, filter, and manage student profiles</p>
        </div>
        <StudentTable />
      </div>
    </Layout>
  );
};

export default Students;
