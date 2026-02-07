import { db } from "@/lib/firebase";
import { DashboardStats } from "@/components/dashboard-stats";
import { EmployeeTable } from "@/components/employee-table";
import { Database } from "lucide-react";
import Link from "next/link";
import { SeedManager } from "@/components/seed-manager";
import { AddEmployeeButton } from "@/components/add-employee-button";
import { RecentActivity } from "@/components/recent-activity";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  try {
    const employeesSnap = await db.collection("employees").get();
    const eventsSnap = await db
      .collection("career_events")
      .orderBy("occurredAt", "desc")
      .limit(10)
      .get();

    const employees = employeesSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as any[];

    const employeeMap = new Map(
      employees.map((e) => [e.id, `${e.firstName} ${e.lastName}`]),
    );

    const recentEvents = eventsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      employeeName:
        employeeMap.get((doc.data() as any).employeeId) || "Unknown Employee",
    })) as any[];

    // Fetch all events for stats (non-limited)
    const allEventsSnap = await db.collection("career_events").get();
    const allEvents = allEventsSnap.docs.map((doc) => doc.data()) as any[];

    return {
      employees,
      recentEvents,
      stats: {
        totalEmployees: employees.length,
        activeCerts: allEvents.filter((e) => e.type === "certification").length,
        eventsThisMonth: allEvents.length,
        pendingVerifications: allEvents.filter(
          (e) => e.verificationStatus === "pending",
        ).length,
      },
    };
  } catch (error) {
    console.error("Dashboard data fetch error:", error);
    return {
      employees: [],
      recentEvents: [],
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
        <div className="h-20 w-20 rounded-full bg-muted/30 flex items-center justify-center shadow-inner text-white">
          <Database className="h-10 w-10 text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white line-clamp-2">
            No data found
          </h2>
          <p className="text-slate-400 mt-2 max-w-xs mx-auto">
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
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Dashboard
          </h2>
          <p className="text-slate-400">
            Overview of your organization and career verification events.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SeedManager />
          <AddEmployeeButton />
        </div>
      </div>

      <DashboardStats {...data.stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-white">
              Featured Employees
            </h3>
            <Link
              href="/employees"
              className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              View all directory
            </Link>
          </div>
          <EmployeeTable employees={data.employees.slice(0, 6)} />
        </div>

        <div className="xl:col-span-1">
          <RecentActivity events={data.recentEvents} />
        </div>
      </div>
    </div>
  );
}
