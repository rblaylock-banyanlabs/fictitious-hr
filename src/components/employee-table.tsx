import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Employee } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import Link from "next/link";

interface EmployeeTableProps {
  employees: Employee[];
}

export function EmployeeTable({ employees }: EmployeeTableProps) {
  return (
    <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Employee</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow
              key={employee.id}
              className="group cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <TableCell className="font-medium">
                <Link href={`/employees/${employee.id}`} className="block">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {employee.firstName[0]}
                      {employee.lastName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {employee.email}
                      </p>
                    </div>
                  </div>
                </Link>
              </TableCell>
              <TableCell className="text-sm">
                {employee.departmentId.replace("dept_", "")}
              </TableCell>
              <TableCell className="text-sm font-medium">
                {employee.currentTitle}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] uppercase border-blue-200 bg-blue-50 text-blue-700"
                >
                  {employee.currentLevel}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {format(new Date(employee.startDate), "MMM d, yyyy")}
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    employee.status === "active" ? "default" : "secondary"
                  }
                  className={
                    employee.status === "active"
                      ? "bg-green-500 hover:bg-green-600"
                      : ""
                  }
                >
                  {employee.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
