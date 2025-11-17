"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { UserPlus, Save, Briefcase, Plus, X, Clock } from "lucide-react";
import { useAddStaff } from "@/hooks/useData";

export default function AddStaffModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { mutateAsync: addStaff, isPending: isAdding } = useAddStaff();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    gender: "",
    address: "",
    qualification: "",
    salary: "",
    date_of_joining: new Date().toISOString().split("T")[0],
  });

  const [workingHours, setWorkingHours] = useState([
    { day: "Monday", start_time: "09:00", end_time: "17:00" },
  ]);

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          role: "",
          department: "",
          gender: "",
          address: "",
          qualification: "",
          salary: "",
          date_of_joining: new Date().toISOString().split("T")[0],
        });
        setWorkingHours([
          { day: "Monday", start_time: "09:00", end_time: "17:00" },
        ]);
      }, 300);
    }
  }, [isOpen]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Removed setError clearing
  };

  const addWorkingHour = () => {
    setWorkingHours((prev) => [
      ...prev,
      { day: "Monday", start_time: "09:00", end_time: "17:00" },
    ]);
  };

  const removeWorkingHour = (index) => {
    setWorkingHours((prev) => prev.filter((_, i) => i !== index));
  };

  const updateWorkingHour = (index, field, value) => {
    setWorkingHours((prev) =>
      prev.map((hour, i) => (i === index ? { ...hour, [field]: value } : hour))
    );
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error("Name is required");
      return false;
    }
    if (!formData.phone?.trim()) {
      toast.error("Phone is required");
      return false;
    }
    if (!formData.gender?.trim()) {
      toast.error("Gender is required");
      return false;
    }
    if (!formData.role?.trim()) {
      toast.error("Role is required");
      return false;
    }
    if (!formData.salary?.trim()) {
      toast.error("Salary is required");
      return false;
    }

    // Validate working hours
    if (workingHours.length === 0) {
      toast.error("At least one working hour must be added");
      return false;
    }

    for (const hour of workingHours) {
      if (!hour.day || !hour.start_time || !hour.end_time) {
        toast.error("All working hour fields must be filled");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Prepare data for submission
      const staffData = { ...formData };

      // Handle salary field - convert to number (required field)
      staffData.salary = parseFloat(staffData.salary);

      // Handle email - can be empty (optional)
      if (!staffData.email || staffData.email.trim() === "") {
        delete staffData.email;
      }

      // Handle date fields - convert empty strings to null
      if (staffData.date_of_joining === "") {
        staffData.date_of_joining = null;
      }

      // Remove empty string fields (except required fields like gender)
      Object.keys(staffData).forEach((key) => {
        if (staffData[key] === "" && key !== "gender") {
          delete staffData[key];
        }
      });

      // Attach structured working hours and available days to payload
      const wh = Array.isArray(workingHours)
        ? workingHours.map((h) => ({
            day: h.day,
            start_time: h.start_time,
            end_time: h.end_time,
          }))
        : [];
      const available_days = Array.from(new Set(wh.map((h) => h.day)));

      staffData.working_hours = wh;
      staffData.available_days = available_days;

      const newStaff = await addStaff(staffData);

      // Call success callback
      if (onSuccess) {
        onSuccess();
      }

      // Show success notification
      toast.success(`${staffData.name || "Staff member"} added successfully`);

      onClose();
    } catch (err) {
      console.error("Error creating staff:", err);
      const msg =
        err?.message || "Failed to add staff member. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Staff Member"
      size="xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information Section */}
        <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary rounded-lg shadow-sm">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-800">Personal Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="John Doe"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="staff@example.com (optional)"
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="03XX-XXXXXXX"
                disabled={loading}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary"
                disabled={loading}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="Street, City, Country"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Professional Information Section */}
        <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary rounded-lg shadow-sm">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-800">Job Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Role */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Role <span className="text-red-500">*</span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary"
                disabled={loading}
              >
                <option value="">Select Role</option>
                <option value="Nurse">Nurse</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Technician">Technician</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Lab Technician">Lab Technician</option>
                <option value="Accountant">Accountant</option>
                <option value="Manager">Manager</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="e.g., Emergency, Pediatrics"
                disabled={loading}
              />
            </div>

            {/* Qualification */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Qualification
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="BSN, Diploma"
                disabled={loading}
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Salary (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                placeholder="50000"
                min="0"
                step="1"
                disabled={loading}
              />
            </div>

            {/* Date of Joining */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Date of Joining
              </label>
              <input
                type="date"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                className="w-full md:w-1/2 px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Working Hours Section */}
        <div className="bg-gradient-to-br from-secondary/5 via-secondary/5 to-secondary/5 rounded-xl border border-secondary/30 shadow-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-secondary rounded-lg shadow-sm">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span>Working Hours</span>
            </h3>
            <button
              type="button"
              onClick={addWorkingHour}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-all text-sm font-medium disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Time
            </button>
          </div>

          <div className="space-y-3">
            {workingHours.map((hour, index) => (
              <div
                key={index}
                className="flex items-center gap-3 bg-white rounded-lg p-4 border border-secondary/20"
              >
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Day
                    </label>
                    <select
                      value={hour.day}
                      onChange={(e) =>
                        updateWorkingHour(index, "day", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-secondary/20 rounded-lg focus:ring-2 focus:ring-secondary outline-none text-sm"
                      disabled={loading}
                    >
                      <option>Monday</option>
                      <option>Tuesday</option>
                      <option>Wednesday</option>
                      <option>Thursday</option>
                      <option>Friday</option>
                      <option>Saturday</option>
                      <option>Sunday</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={hour.start_time}
                      onChange={(e) =>
                        updateWorkingHour(index, "start_time", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-secondary/20 rounded-lg focus:ring-2 focus:ring-secondary outline-none text-sm"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={hour.end_time}
                      onChange={(e) =>
                        updateWorkingHour(index, "end_time", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-secondary/20 rounded-lg focus:ring-2 focus:ring-secondary outline-none text-sm"
                      disabled={loading}
                    />
                  </div>
                </div>
                {workingHours.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkingHour(index)}
                    disabled={loading}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 mt-3">
            Add working hours for this staff member. You can add multiple time
            slots.
          </p>
        </div>

        <div className="flex gap-3 pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary via-primary to-primary text-white rounded-lg hover:from-primary-dark hover:via-primary-dark hover:to-primary-dark transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Adding Staff...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Add Staff</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
