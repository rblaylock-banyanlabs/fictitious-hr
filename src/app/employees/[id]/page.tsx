import { db } from "@/lib/firebase";
import { EventTimeline } from "@/components/event-timeline";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import {
  Mail,
  Calendar,
  MapPin,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { notFound } from "next/navigation";
import { CreateEventDialog } from "@/components/create-event-dialog";

export const dynamic = "force-dynamic";

async function getEmployeeData(id: string) {
  const empDoc = await db.collection("employees").doc(id).get();
  if (!empDoc.exists) return null;

  const eventsSnap = await db
    .collection("career_events")
    .where("employeeId", "==", id)
    .orderBy("occurredAt", "desc")
    .get();

  return {
    employee: { id: empDoc.id, ...empDoc.data() } as any,
    events: eventsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as any[],
  };
}

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getEmployeeData(id);

  if (!data) notFound();

  const { employee, events } = data;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="h-32 w-32 rounded-3xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-blue-500/20">
          {employee.firstName[0]}
          {employee.lastName[0]}
        </div>
        <div className="flex-1 space-y-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold tracking-tight">
              {employee.firstName} {employee.lastName}
            </h1>
            <div className="flex items-center gap-3">
              <p className="text-lg text-muted-foreground font-medium">
                {employee.currentTitle}
              </p>
              <Badge
                variant="secondary"
                className="bg-blue-500/10 text-blue-500 border-none px-2 uppercase text-[10px] font-bold tracking-widest"
              >
                {employee.currentLevel}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {employee.email}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Joined {format(new Date(employee.startDate), "MMMM yyyy")}
            </div>
            {employee.haloId && (
              <div className="flex items-center gap-2 text-blue-500 font-semibold">
                <ShieldCheck className="h-4 w-4" />
                HALO Verified: {employee.haloId.substring(0, 10)}...
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <CreateEventDialog employee={employee} />
        </div>
      </div>

      <Tabs defaultValue="timeline" className="w-full">
        <TabsList className="bg-muted/50 p-1 mb-8 shadow-inner">
          <TabsTrigger value="timeline" className="px-8 flex gap-2">
            Timeline
          </TabsTrigger>
          <TabsTrigger value="details" className="px-8">
            Personal Details
          </TabsTrigger>
        </TabsList>
        <TabsContent value="timeline" className="max-w-2xl mx-auto py-4">
          <EventTimeline events={events} />
        </TabsContent>
        <TabsContent value="details">
          <Card className="border-none shadow-2xl bg-slate-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Employee Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Full Name
                  </label>
                  <p className="mt-1 text-white font-medium">
                    {employee.firstName} {employee.lastName}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Email Address
                  </label>
                  <p className="mt-1 text-white font-medium">
                    {employee.email}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Department
                  </label>
                  <p className="mt-1 text-white font-medium capitalize">
                    {employee.departmentId.replace("dept_", "")}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Current Level
                  </label>
                  <p className="mt-1 text-white font-medium">
                    {employee.currentLevel}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Start Date
                  </label>
                  <p className="mt-1 text-white font-medium">
                    {format(new Date(employee.startDate), "MMMM dd, yyyy")}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Status
                  </label>
                  <Badge
                    variant={
                      employee.status === "active" ? "default" : "secondary"
                    }
                    className={`mt-1 capitalize ${employee.status === "active" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : ""}`}
                  >
                    {employee.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
