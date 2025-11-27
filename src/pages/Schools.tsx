/**
 * Schools Page
 * Manage all schools in the multi-tenancy system
 * Includes table view and creation dialog
 */

import { CreateSchoolDialog } from "@/components/schools/CreateSchoolDialog";
import { SchoolsTable } from "@/components/schools/SchoolsTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter } from "lucide-react";

export default function Schools() {
  return (
    <div className="space-y-6">
      {/* Page header with actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Schools</h1>
          <p className="text-muted-foreground">
            Manage all schools in your multi-tenancy system
          </p>
        </div>
        <CreateSchoolDialog />
      </div>

      {/* Filters and search bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search schools..."
            className="pl-9"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>

      {/* Schools data table */}
      <SchoolsTable />
    </div>
  );
}
