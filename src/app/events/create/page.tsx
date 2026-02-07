"use client";

import React, { useState, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Employee, CareerEventType } from "@/lib/types";
import {
  ArrowUpCircle,
  GraduationCap,
  Star,
  Briefcase,
  Award,
  Loader2,
} from "lucide-react";

export default function CreateEventPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingEmployees, setFetchingEmployees] = useState(true);
  const [eventType, setEventType] = useState<string>("promotion");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    newTitle: "",
    newLevel: "IC1",
    certName: "",
    issuingBody: "",
    reviewPeriod: "Q1 2026",
    rating: "5",
  });

  useEffect(() => {
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => {
        setEmployees(data.data || []);
        setFetchingEmployees(false);
      })
      .catch(() => setFetchingEmployees(false));
  }, []);

  // Update defaults when employee changes
  useEffect(() => {
    const emp = employees.find((e) => e.id === selectedEmployeeId);
    if (emp) {
      setFormData((prev) => ({
        ...prev,
        newTitle: emp.currentTitle,
        newLevel: emp.currentLevel,
      }));
    }
  }, [selectedEmployeeId, employees]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      toast.error("Please select an employee");
      return;
    }

    setLoading(true);

    const emp = employees.find((e) => e.id === selectedEmployeeId);

    let metadata: any = {
      effectiveDate: new Date().toISOString(),
    };

    if (eventType === "promotion" || eventType === "role_change") {
      metadata = {
        ...metadata,
        previousTitle: emp?.currentTitle,
        newTitle: formData.newTitle,
        previousLevel: emp?.currentLevel,
        newLevel: formData.newLevel,
      };
    } else if (eventType === "certification") {
      metadata = {
        ...metadata,
        name: formData.certName,
        issuingBody: formData.issuingBody,
      };
    } else if (eventType === "performance_review") {
      metadata = {
        ...metadata,
        reviewPeriod: formData.reviewPeriod,
        overallRating: parseInt(formData.rating),
      };
    }

    try {
      const res = await fetch(`/api/employees/${selectedEmployeeId}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "demo-api-key-2026",
        },
        body: JSON.stringify({
          type: eventType,
          title:
            formData.title ||
            `${eventType.charAt(0).toUpperCase() + eventType.slice(1)}: ${formData.newTitle || formData.certName || formData.reviewPeriod}`,
          description: formData.description,
          occurredAt: new Date().toISOString(),
          metadata,
        }),
      });

      if (res.ok) {
        toast.success("Event created and queued for HALO verification!");
        router.push(`/employees/${selectedEmployeeId}`);
      } else {
        const data = await res.json();
        toast.error(data.error?.message || "Failed to create event");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">
          Create Career Event
        </h2>
        <p className="text-slate-400">
          Log a new achievement, promotion, or milestone. Verifiable on-chain
          via HALO.
        </p>
      </div>

      <Card className="bg-slate-900 border-white/10 shadow-2xl">
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-200">Target Employee</Label>
                <Select
                  value={selectedEmployeeId}
                  onValueChange={setSelectedEmployeeId}
                >
                  <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                    <SelectValue
                      placeholder={
                        fetchingEmployees ? "Loading..." : "Select an employee"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Event Type</Label>
                <Select value={eventType} onValueChange={setEventType}>
                  <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="promotion">
                      <div className="flex items-center gap-2">
                        <ArrowUpCircle className="h-4 w-4 text-blue-400" />{" "}
                        Promotion
                      </div>
                    </SelectItem>
                    <SelectItem value="certification">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-purple-400" />{" "}
                        Certification
                      </div>
                    </SelectItem>
                    <SelectItem value="performance_review">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-400" /> Performance
                        Review
                      </div>
                    </SelectItem>
                    <SelectItem value="role_change">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-orange-400" /> Role
                        Change
                      </div>
                    </SelectItem>
                    <SelectItem value="award">
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-pink-400" /> Award
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title" className="text-slate-200">
                Event Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g. Promoted to Staff Engineer"
                required
                className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
              />
            </div>

            {/* Conditional Content */}
            {(eventType === "promotion" || eventType === "role_change") && (
              <div className="grid grid-cols-2 gap-6 p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="space-y-2">
                  <Label className="text-slate-200">New Title</Label>
                  <Input
                    value={formData.newTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, newTitle: e.target.value })
                    }
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">New Level</Label>
                  <Select
                    value={formData.newLevel}
                    onValueChange={(v) =>
                      setFormData({ ...formData, newLevel: v as any })
                    }
                  >
                    <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {[
                        "IC1",
                        "IC2",
                        "IC3",
                        "Senior",
                        "Staff",
                        "Lead",
                        "Manager",
                        "Director",
                      ].map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {eventType === "certification" && (
              <div className="grid grid-cols-2 gap-6 p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="space-y-2">
                  <Label className="text-slate-200">Certification Name</Label>
                  <Input
                    value={formData.certName}
                    onChange={(e) =>
                      setFormData({ ...formData, certName: e.target.value })
                    }
                    placeholder="AWS Solutions Architect"
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Issuing Body</Label>
                  <Input
                    value={formData.issuingBody}
                    onChange={(e) =>
                      setFormData({ ...formData, issuingBody: e.target.value })
                    }
                    placeholder="Amazon Web Services"
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
              </div>
            )}

            {eventType === "performance_review" && (
              <div className="grid grid-cols-2 gap-6 p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="space-y-2">
                  <Label className="text-slate-200">Review Period</Label>
                  <Input
                    value={formData.reviewPeriod}
                    onChange={(e) =>
                      setFormData({ ...formData, reviewPeriod: e.target.value })
                    }
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Overall Rating (1-5)</Label>
                  <Select
                    value={formData.rating}
                    onValueChange={(v) =>
                      setFormData({ ...formData, rating: v })
                    }
                  >
                    <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["1", "2", "3", "4", "5"].map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="description" className="text-slate-200">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Optional details or context for this event..."
                className="bg-slate-950 border-white/10 text-white min-h-[120px]"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || fetchingEmployees}
              className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg font-bold shadow-lg shadow-blue-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Career Event...
                </>
              ) : (
                "Create Verified Event"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
