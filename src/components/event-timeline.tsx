import { CareerEvent } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  ArrowUpCircle,
  Award,
  Briefcase,
  GraduationCap,
  Star,
  CheckCircle2,
  Clock,
} from "lucide-react";

const eventIcons: Record<string, any> = {
  promotion: ArrowUpCircle,
  certification: GraduationCap,
  role_change: Briefcase,
  performance_review: Star,
  award: Award,
};

const eventColors: Record<string, string> = {
  promotion: "text-blue-500 bg-blue-500/10",
  certification: "text-purple-500 bg-purple-500/10",
  role_change: "text-orange-500 bg-orange-500/10",
  performance_review: "text-yellow-500 bg-yellow-500/10",
  award: "text-pink-500 bg-pink-500/10",
};

interface EventTimelineProps {
  events: CareerEvent[];
}

export function EventTimeline({ events }: EventTimelineProps) {
  return (
    <div className="space-y-8 relative before:absolute before:inset-0 before:left-5 before:w-px before:bg-border/60 before:content-['']">
      {events.map((event) => {
        const Icon = eventIcons[event.type] || Briefcase;
        return (
          <div key={event.id} className="relative pl-12">
            <div
              className={`absolute left-0 top-0 h-10 w-10 rounded-full flex items-center justify-center border-4 border-background shadow-sm ${eventColors[event.type] || "text-muted-foreground bg-muted"}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-sm font-bold tracking-tight">
                  {event.title}
                </h4>
                <time className="text-[10px] font-mono text-muted-foreground uppercase">
                  {format(new Date(event.occurredAt), "MMM dd, yyyy")}
                </time>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {event.description}
              </p>

              <div className="flex items-center gap-3 mt-2">
                <Badge
                  variant="outline"
                  className={`text-[10px] font-bold px-1.5 py-0 uppercase tracking-wider
                    ${
                      event.verificationStatus === "verified"
                        ? "border-green-500/50 text-green-600 bg-green-50"
                        : event.verificationStatus === "pending"
                          ? "border-amber-500/50 text-amber-600 bg-amber-50"
                          : "border-red-500/50 text-red-600 bg-red-50"
                    }`}
                >
                  {event.verificationStatus === "verified" ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {event.verificationStatus}
                    </span>
                  )}
                </Badge>

                {event.haloTransactionHash && (
                  <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[120px]">
                    tx: {event.haloTransactionHash.substring(0, 10)}...
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
