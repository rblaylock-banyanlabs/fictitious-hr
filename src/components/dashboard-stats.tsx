import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Award, Calendar, CheckCircle } from "lucide-react";

interface StatsProps {
  totalEmployees: number;
  activeCerts: number;
  eventsThisMonth: number;
  pendingVerifications: number;
}

export function DashboardStats({
  totalEmployees,
  activeCerts,
  eventsThisMonth,
  pendingVerifications,
}: StatsProps) {
  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Active Certifications",
      value: activeCerts,
      icon: Award,
      color: "text-purple-500",
    },
    {
      title: "Events This Month",
      value: eventsThisMonth,
      icon: Calendar,
      color: "text-orange-500",
    },
    {
      title: "Pending Verifications",
      value: pendingVerifications,
      icon: CheckCircle,
      color: "text-green-500",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="overflow-hidden border-none shadow-premium transition-all hover:shadow-premium-hover"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
