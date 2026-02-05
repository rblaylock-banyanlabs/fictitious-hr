import { db } from "@/lib/firebase";
import { EmployeeTable } from "@/components/employee-table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { AddEmployeeButton } from "@/components/add-employee-button";

export const dynamic = "force-dynamic";

async function getEmployees() {
  const snapshot = await db.collection("employees").get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as any[];
}

export default async function EmployeesPage() {
  const employees = await getEmployees();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Employees
          </h2>
          <p className="text-muted-foreground">
            Manage your directory and track career milestones.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search employees..."
              className="pl-10 bg-muted/30 border-none shadow-premium focus-visible:ring-blue-500"
            />
          </div>
          <AddEmployeeButton />
        </div>
      </div>

      <EmployeeTable employees={employees} />
    </div>
  );
}
