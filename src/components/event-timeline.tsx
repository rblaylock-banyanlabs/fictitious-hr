"use client";

import { CareerEvent } from "@/lib/types";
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
  ShieldCheck,
  Loader2,
} from "lucide-react";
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
        toast.success("Verification request submitted to HALO!");
        router.refresh();
      } else {
        const error = await res.json();
        toast.error(error.error?.message || "Failed to submit verification");
      }
    } catch (err) {
      toast.error("An error occurred during verification");
    } finally {
      setVerifying(null);
    }
  };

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
                <h4 className="text-sm font-bold tracking-tight text-white">
                  {event.title}
                </h4>
                <time className="text-[10px] font-mono text-slate-400 uppercase">
                  {format(new Date(event.occurredAt), "MMM dd, yyyy")}
                </time>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {event.description}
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
                    <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[120px]">
                      tx: {event.haloTransactionHash.substring(0, 10)}...
                    </span>
                  )}
                </div>

                {event.verificationStatus === "pending" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleVerify(event)}
                    disabled={verifying === event.id}
                    className="h-7 text-[10px] font-bold uppercase tracking-wider text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 gap-1.5"
                  >
                    {verifying === event.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                    Verify on HALO
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
