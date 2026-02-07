"use client";

import { CareerEvent, Employee } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import {
  ArrowUpCircle,
  Award,
  Briefcase,
  GraduationCap,
  Star,
  CheckCircle2,
  Clock,
  User,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const eventIcons: Record<string, any> = {
  promotion: ArrowUpCircle,
  certification: GraduationCap,
  role_change: Briefcase,
  performance_review: Star,
  award: Award,
};

const eventColors: Record<string, string> = {
  promotion: "text-blue-400 bg-blue-500/10",
  certification: "text-purple-400 bg-purple-500/10",
  role_change: "text-orange-400 bg-orange-500/10",
  performance_review: "text-yellow-400 bg-yellow-500/10",
  award: "text-pink-400 bg-pink-500/10",
};

interface ActivityItem extends CareerEvent {
  employeeName: string;
}

interface RecentActivityProps {
  events: ActivityItem[];
}

export function RecentActivity({ events }: RecentActivityProps) {
  const [verifying, setVerifying] = useState<string | null>(null);
  const router = useRouter();

  const handleVerify = async (event: CareerEvent) => {
    setVerifying(event.id);
    try {
      const res = await fetch(`/api/events/${event.id}/verify-halo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "demo-api-key-2026",
        },
      });

      if (res.ok) {
        toast.success("Verification request pushed to HALO!");
        router.refresh();
      } else {
        const error = await res.json();
        toast.error(error.error?.message || "Failed to push verification");
      }
    } catch (err) {
      toast.error("An error occurred during verification");
    } finally {
      setVerifying(null);
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900 shadow-2xl overflow-hidden">
      <div className="p-6 border-b border-white/5">
        <h3 className="text-lg font-bold text-white">Recent Activity</h3>
        <p className="text-xs text-slate-400">
          Latest career milestones across the organization.
        </p>
      </div>
      <div className="divide-y divide-white/5">
        {events.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-500">No recent activity found.</p>
          </div>
        ) : (
          events.map((event) => {
            const Icon = eventIcons[event.type] || Briefcase;
            return (
              <div
                key={event.id}
                className="p-4 hover:bg-white/5 transition-colors group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-1 h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${eventColors[event.type] || "text-slate-400 bg-slate-800"}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <Link
                        href={`/employees/${event.employeeId}`}
                        className="text-sm font-bold text-white hover:text-blue-400 transition-colors truncate"
                      >
                        {event.employeeName}
                      </Link>
                      <time className="text-[10px] font-mono text-slate-500 shrink-0">
                        {format(new Date(event.occurredAt), "MMM d, h:mm a")}
                      </time>
                    </div>
                    <p className="text-sm text-slate-300 font-medium leading-snug">
                      {event.title}
                    </p>
                    <div className="flex items-center justify-between gap-3 mt-2">
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-bold px-1.5 py-0 uppercase tracking-wider
                            ${
                              event.verificationStatus === "verified"
                                ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                                : event.verificationStatus === "pending"
                                  ? "border-amber-500/30 text-amber-400 bg-amber-500/10"
                                  : "border-rose-500/30 text-rose-400 bg-rose-500/10"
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
                          <span className="text-[10px] font-mono text-slate-500 truncate max-w-[100px]">
                            tx: {event.haloTransactionHash.substring(0, 8)}...
                          </span>
                        )}
                      </div>

                      {event.verificationStatus === "pending" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleVerify(event)}
                          disabled={verifying === event.id}
                          className="h-7 px-2 text-[10px] font-bold uppercase tracking-wider text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 gap-1.5"
                        >
                          {verifying === event.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          )}
                          Verify
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
