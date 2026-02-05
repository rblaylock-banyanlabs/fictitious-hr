"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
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

export function AddEmployeeButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    departmentId: "dept_engineering",
    currentTitle: "",
    currentLevel: "IC1",
    startDate: new Date().toISOString().split("T")[0],
    haloId: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "demo-api-key-2026",
        },
        body: JSON.stringify({
          ...formData,
          startDate: new Date(formData.startDate).toISOString(),
        }),
      });

      if (res.ok) {
        toast.success("Employee added successfully!");
        setOpen(false);
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          departmentId: "dept_engineering",
          currentTitle: "",
          currentLevel: "IC1",
          startDate: new Date().toISOString().split("T")[0],
          haloId: "",
        });
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error?.message || "Failed to add employee");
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
        <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 px-6">
          <Plus className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px] bg-slate-900 border-white/10 shadow-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white">
              Add New Employee
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Enter the employee's details here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="firstName" className="text-slate-200">
                  First Name
                </Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  placeholder="Jane"
                  required
                  className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName" className="text-slate-200">
                  Last Name
                </Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  placeholder="Doe"
                  required
                  className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-slate-200">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="jane.doe@meridiantech.io"
                required
                className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="department" className="text-slate-200">
                  Department
                </Label>
                <Select
                  value={formData.departmentId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, departmentId: value })
                  }
                >
                  <SelectTrigger
                    id="department"
                    className="bg-slate-950 border-white/10 w-full text-white"
                  >
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="dept_engineering">
                      Engineering
                    </SelectItem>
                    <SelectItem value="dept_product">Product</SelectItem>
                    <SelectItem value="dept_marketing">Marketing</SelectItem>
                    <SelectItem value="dept_operations">Operations</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="level" className="text-slate-200">
                  Level
                </Label>
                <Select
                  value={formData.currentLevel}
                  onValueChange={(value) =>
                    setFormData({ ...formData, currentLevel: value })
                  }
                >
                  <SelectTrigger
                    id="level"
                    className="bg-slate-950 border-white/10 w-full text-white"
                  >
                    <SelectValue placeholder="Select Level" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="IC1">IC1</SelectItem>
                    <SelectItem value="IC2">IC2</SelectItem>
                    <SelectItem value="IC3">IC3</SelectItem>
                    <SelectItem value="Senior">Senior</SelectItem>
                    <SelectItem value="Staff">Staff</SelectItem>
                    <SelectItem value="Lead">Lead</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Director">Director</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="title" className="text-slate-200">
                Current Title
              </Label>
              <Input
                id="title"
                value={formData.currentTitle}
                onChange={(e) =>
                  setFormData({ ...formData, currentTitle: e.target.value })
                }
                placeholder="Software Engineer"
                required
                className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startDate" className="text-slate-200">
                  Start Date
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  required
                  className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="haloId" className="text-slate-200">
                  Halo Profile ID
                </Label>
                <Input
                  id="haloId"
                  value={formData.haloId}
                  onChange={(e) =>
                    setFormData({ ...formData, haloId: e.target.value })
                  }
                  placeholder="halo_0x..."
                  className="bg-slate-950 border-white/10 text-white focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
