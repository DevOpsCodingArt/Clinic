"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Edit, Save } from "lucide-react";
import { formatErrorMessage, logError } from "@/shared/utils/errorUtils";

export default function EditStaffModal({
  isOpen,
  onClose,
  onSuccess,
  staffId,
}) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    address: "",
    qualification: "",
    gender: "",
    salary: "",
    // legacy fields preserved in DB but not used in new UI
    // working_days: "",
    // shift_time: "",
    date_of_joining: "",
    status: "Active",
  });

  const [workingHours, setWorkingHours] = useState([
    { day: "Monday", start_time: "09:00", end_time: "17:00" },
  ]);

  useEffect(() => {
    if (isOpen && staffId) {
      loadStaffData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          role: "",
          department: "",
          address: "",
          qualification: "",
          gender: "",
          salary: "",
          // working_days: "",
          // shift_time: "",
          date_of_joining: "",
          status: "Active",
        });
        // cleared
        setWorkingHours([
          { day: "Monday", start_time: "09:00", end_time: "17:00" },
        ]);
      }, 300);
    }
  }, [isOpen, staffId]);

  const loadStaffData = async () => {
    try {
      setLoadingData(true);
      const { data: allStaff } = await db.staff.getAll({ page: 1, limit: 500 });
      const staff = allStaff.find((s) => s.id === staffId);

      if (staff) {
        setFormData({
          name: staff.name || "",
          email: staff.email || "",
          phone: staff.phone || "",
          role: staff.role || "",
          department: staff.department || "",
          address: staff.address || "",
          qualification: staff.qualification || "",
          gender: staff.gender || "",
          salary: staff.salary || "",
          // legacy fields left alone in formData for now
          // working_days: staff.working_days || "",
          // shift_time: staff.shift_time || "",
          date_of_joining: staff.date_of_joining || "",
          status: staff.status || "Active",
        });
        // Load structured working_hours if available
        if (
          staff.working_hours &&
          Array.isArray(staff.working_hours) &&
          staff.working_hours.length > 0
        ) {
          setWorkingHours(
            staff.working_hours.map((h) => ({
              day: h.day || "Monday",
              start_time: h.start_time || "09:00",
              end_time: h.end_time || "17:00",
            }))
          );
        } else if (staff.shift_time) {
          // Fallback parse (best-effort) from legacy shift_time strings
          const parts = staff.shift_time.split(",").map((p) => p.trim());
          const parsed = [];
          parts.forEach((part) => {
            const dayMatch = part.match(/^(\\w+)\\s+/);
            const timePart = dayMatch ? part.replace(dayMatch[0], "") : part;
            const day = dayMatch ? dayMatch[1] : "Monday";
            const times = timePart.split("-").map((t) => t.trim());
            if (times.length === 2) {
              parsed.push({ day, start_time: times[0], end_time: times[1] });
            }
          });
          if (parsed.length > 0) setWorkingHours(parsed);
        }
      }
    } catch (err) {
      logError("Staff Load", err);
      const errorMessage = formatErrorMessage(err, "Failed to load staff data");
      toast.error(errorMessage);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error("Name is required");
      return false;
    }
    if (!formData.email?.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (!formData.phone?.trim()) {
      toast.error("Phone is required");
      return false;
    }
    if (!formData.role?.trim()) {
      toast.error("Role is required");
      return false;
    }
    // Validate working hours
    if (!workingHours || workingHours.length === 0) {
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

      // Clean up data before sending
      const cleanedData = { ...formData };

      // Convert empty strings to null for date fields
      if (cleanedData.date_of_joining === "")
        cleanedData.date_of_joining = null;

      // Convert empty strings to null for numeric fields
      if (cleanedData.salary === "") cleanedData.salary = null;

      // Prepare structured working hours and available days
      const wh = Array.isArray(workingHours)
        ? workingHours.map((h) => ({
            day: h.day,
            start_time: h.start_time,
            end_time: h.end_time,
          }))
        : [];
      const available_days = Array.from(new Set(wh.map((h) => h.day)));

      cleanedData.working_hours = wh;
      cleanedData.available_days = available_days;

      // Remove legacy fields if present to avoid ambiguity
      if (cleanedData.shift_time !== undefined) delete cleanedData.shift_time;
      if (cleanedData.working_days !== undefined)
        delete cleanedData.working_days;

      // Some deployments/schema variants have removed `status` from staff table.
      // Ensure we don't send `status` when the column does not exist to avoid PGRST204 errors.
      if (cleanedData.status !== undefined) delete cleanedData.status;

      await db.staff.update(staffId, cleanedData);

      if (onSuccess) {
        onSuccess();
      }

      // Notify success
      toast.success(
        `${cleanedData.name || "Staff member"} updated successfully`
      );

      onClose();
    } catch (err) {
      logError("Staff Update", err);
      const errorMessage = formatErrorMessage(
        err,
        "Failed to update staff member. Please try again."
      );
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Staff"
      size="xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Staff Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="Enter staff name"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="staff@example.com"
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="03XX-XXXXXXX"
                disabled={loading}
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Role <span className="text-red-500">*</span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                disabled={loading}
              >
                <option value="">Select Role</option>
                <option value="Nurse">Nurse</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Technician">Technician</option>
                <option value="Lab Technician">Lab Technician</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Accountant">Accountant</option>
                <option value="Manager">Manager</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                disabled={loading}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Qualification */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Qualification
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="e.g., BSc Nursing, Diploma"
                disabled={loading}
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="e.g., Emergency, Pediatrics"
                disabled={loading}
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Salary (PKR)
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="50000"
                min="0"
                disabled={loading}
              />
            </div>

            {/* Date of Joining */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date of Joining
              </label>
              <input
                type="date"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                disabled={loading}
              />
            </div>

            {/* Working Hours (day + start/end) */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Working Hours
              </label>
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
                            updateWorkingHour(
                              index,
                              "start_time",
                              e.target.value
                            )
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
                        <Edit className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={addWorkingHour}
                  disabled={loading}
                  className="flex items-center gap-2 px-3 py-2 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-all text-sm font-medium disabled:opacity-50"
                >
                  <Edit className="w-4 h-4" />
                  Add Time
                </button>
              </div>
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none"
                placeholder="Full address..."
                disabled={loading}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Updating Staff...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Update Staff</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
