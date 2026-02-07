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
    <div className="rounded-xl border border-white/10 bg-slate-900 shadow-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-white/5">
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Employee
            </TableHead>
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Department
            </TableHead>
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Role
            </TableHead>
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Level
            </TableHead>
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Start Date
            </TableHead>
            <TableHead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow
              key={employee.id}
              className="group cursor-pointer hover:bg-white/5 transition-colors border-white/5"
            >
              <TableCell className="font-medium p-4">
                <Link href={`/employees/${employee.id}`} className="block">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-500/10">
                      {employee.firstName[0]}
                      {employee.lastName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {employee.email}
                      </p>
                    </div>
                  </div>
                </Link>
              </TableCell>
              <TableCell className="text-sm text-slate-300 capitalize font-medium">
                {employee.departmentId.replace("dept_", "")}
              </TableCell>
              <TableCell className="text-sm font-bold text-white">
                {employee.currentTitle}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] uppercase border-blue-500/30 bg-blue-500/10 text-blue-400 px-2 py-0.5"
                >
                  {employee.currentLevel}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-slate-400 font-mono">
                {format(new Date(employee.startDate), "MMM d, yyyy")}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={`capitalize text-[10px] font-bold tracking-wider px-2 py-0.5 ${
                    employee.status === "active"
                      ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                      : "border-slate-500/30 text-slate-400 bg-slate-500/10"
                  }`}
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
