"use client";

import React, { useState, ChangeEvent, FormEvent } from "react";
import {
  Plus,
  Loader2,
  Award,
  ArrowUpCircle,
  GraduationCap,
  Star,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Employee } from "@/lib/types";

interface CreateEventDialogProps {
  employee: Employee;
}

export function CreateEventDialog({ employee }: CreateEventDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [eventType, setEventType] = useState<string>("promotion");
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    newTitle: employee.currentTitle,
    newLevel: employee.currentLevel,
    certName: "",
    issuingBody: "",
    reviewPeriod: "Q1 2026",
    rating: "5",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let metadata: any = {
      effectiveDate: new Date().toISOString(),
    };

    if (eventType === "promotion" || eventType === "role_change") {
      metadata = {
        ...metadata,
        previousTitle: employee.currentTitle,
        newTitle: formData.newTitle,
        previousLevel: employee.currentLevel,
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
      const res = await fetch(`/api/employees/${employee.id}/events`, {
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
        toast.success("Event created and queued for verification!");
        setOpen(false);
        router.refresh();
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="border-blue-500/30 hover:bg-blue-500/10 text-blue-400"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px] bg-slate-900 border-white/10 shadow-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white">
              Log Career Event
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Record a milestone for {employee.firstName}. This will be queued
              for HALO verification.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-6">
            <div className="grid gap-2">
              <Label className="text-slate-200">Event Type</Label>
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10 text-white">
                  <SelectItem value="promotion">
                    <div className="flex items-center gap-2">
                      <ArrowUpCircle className="h-4 w-4 text-blue-400" />
                      Promotion
                    </div>
                  </SelectItem>
                  <SelectItem value="certification">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-purple-400" />
                      Certification
                    </div>
                  </SelectItem>
                  <SelectItem value="performance_review">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-400" />
                      Performance Review
                    </div>
                  </SelectItem>
                  <SelectItem value="role_change">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-orange-400" />
                      Role Change
                    </div>
                  </SelectItem>
                  <SelectItem value="award">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-pink-400" />
                      Award / Recognition
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="title" className="text-slate-200">
                Event Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g. Promoted to Senior Engineering Manager"
                required
                className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
              />
            </div>

            {/* Conditional Fields Based on Type */}
            {(eventType === "promotion" || eventType === "role_change") && (
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-slate-200">New Title</Label>
                  <Input
                    value={formData.newTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, newTitle: e.target.value })
                    }
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="grid gap-2">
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
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-slate-200">Cert Name</Label>
                  <Input
                    value={formData.certName}
                    onChange={(e) =>
                      setFormData({ ...formData, certName: e.target.value })
                    }
                    placeholder="AWS Solutions Architect"
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="grid gap-2">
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
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-slate-200">Review Period</Label>
                  <Input
                    value={formData.reviewPeriod}
                    onChange={(e) =>
                      setFormData({ ...formData, reviewPeriod: e.target.value })
                    }
                    className="bg-slate-950 border-white/10 text-white"
                  />
                </div>
                <div className="grid gap-2">
                  <Label className="text-slate-200">Rating (1-5)</Label>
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

            <div className="grid gap-2">
              <Label htmlFor="description" className="text-slate-200">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Optional details about this event..."
                className="bg-slate-950 border-white/10 text-white min-h-[80px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 w-full"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Verified Event
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
