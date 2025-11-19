import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ParentDatabasePage = () => {
  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Parent Database</CardTitle>
          <CardDescription>Manage parent and guardian information</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Parent database management coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ParentDatabasePage;
