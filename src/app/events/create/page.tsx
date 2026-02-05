"use client";

import { useState, useEffect } from "react";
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
import { toast } from "sonner";
import { CareerEventType, Employee } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreateEventPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data.data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const employeeId = formData.get("employeeId") as string;

    const payload = {
      type: formData.get("type"),
      title: formData.get("title"),
      description: formData.get("description"),
      occurredAt: new Date().toISOString(),
      metadata: {
        // Simple metadata for demo
        effectiveDate: new Date().toISOString(),
      },
    };

    try {
      const res = await fetch(`/api/employees/${employeeId}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "demo-api-key-2026",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Event created and queued for HALO verification");
        router.push(`/employees/${employeeId}`);
      } else {
        toast.error("Failed to create event");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Create Career Event
        </h2>
        <p className="text-muted-foreground">
          Log a new achievement or role change for an employee.
        </p>
      </div>

      <Card className="border-none shadow-premium bg-card/50 backdrop-blur-sm">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="employeeId">Select Employee</Label>
              <Select name="employeeId" required>
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Event Type</Label>
              <Select name="type" required>
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="promotion">Promotion</SelectItem>
                  <SelectItem value="certification">Certification</SelectItem>
                  <SelectItem value="role_change">Role Change</SelectItem>
                  <SelectItem value="performance_review">
                    Performance Review
                  </SelectItem>
                  <SelectItem value="award">Reward / Award</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Event Title</Label>
              <Input
                name="title"
                placeholder="e.g., Promoted to Staff Engineer"
                required
                className="bg-muted/30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                name="description"
                placeholder="Short summary of the event"
                className="bg-muted/30"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20"
            >
              {loading ? "Creating..." : "Create Event"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
