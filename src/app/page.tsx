import { db } from "@/lib/firebase";
import { DashboardStats } from "@/components/dashboard-stats";
import { EmployeeTable } from "@/components/employee-table";
import { Database } from "lucide-react";
import Link from "next/link";
import { SeedManager } from "@/components/seed-manager";
import { AddEmployeeButton } from "@/components/add-employee-button";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  try {
    const employeesSnap = await db.collection("employees").get();
    const eventsSnap = await db.collection("career_events").get();

    const employees = employeesSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as any[];
    const events = eventsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as any[];

    return {
      employees,
      stats: {
        totalEmployees: employees.length,
        activeCerts: events.filter((e) => e.type === "certification").length,
        eventsThisMonth: events.length,
        pendingVerifications: events.filter(
          (e) => e.verificationStatus === "pending",
        ).length,
      },
    };
  } catch (error) {
    console.error("Dashboard data fetch error:", error);
    return {
      employees: [],
      stats: {
        totalEmployees: 0,
        activeCerts: 0,
        eventsThisMonth: 0,
        pendingVerifications: 0,
      },
    };
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  if (data.employees.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="h-20 w-20 rounded-full bg-muted/30 flex items-center justify-center shadow-inner">
          <Database className="h-10 w-10 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">No data found</h2>
          <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
            Your demonstration environment is currently empty. Seed it with
            fictional records to begin.
          </p>
        </div>
        <SeedManager />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Overview of your organization and career verification events.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SeedManager />
          <AddEmployeeButton />
        </div>
      </div>

      <DashboardStats {...data.stats} />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight">Employees</h3>
          <Link
            href="/employees"
            className="text-sm font-medium text-blue-500 hover:underline"
          >
            View all
          </Link>
        </div>
        <EmployeeTable employees={data.employees.slice(0, 5)} />
      </div>
    </div>
  );
}
