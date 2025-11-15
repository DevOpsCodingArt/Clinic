"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { UserPlus, Save, Briefcase } from "lucide-react";

export default function AddStaffModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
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
    working_days: "",
    shift_time: "",
    date_of_joining: new Date().toISOString().split("T")[0],
    status: "Active",
  });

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
          working_days: "",
          shift_time: "",
          date_of_joining: new Date().toISOString().split("T")[0],
          status: "Active",
        });
        setError("");
      }, 300);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      setError("Name is required");
      return false;
    }
    if (!formData.email?.trim()) {
      setError("Email is required");
      return false;
    }
    if (!formData.phone?.trim()) {
      setError("Phone is required");
      return false;
    }
    if (!formData.role?.trim()) {
      setError("Role is required");
      return false;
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
      setError("");

      // Prepare data for submission
      const staffData = { ...formData };

      // Handle salary field - convert to number or null if empty
      if (staffData.salary && staffData.salary.trim() !== "") {
        staffData.salary = parseFloat(staffData.salary);
      } else {
        staffData.salary = null;
      }

      // Handle optional fields - convert empty strings to null
      if (staffData.date_of_joining === "") {
        staffData.date_of_joining = null;
      }
      if (staffData.gender === "" || !staffData.gender) {
        staffData.gender = null;
      }

      await db.staff.create(staffData);

      // Call success callback
      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (err) {
      console.error("Error creating staff:", err);
      setError("Failed to add staff member. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Staff Member"
      size="2xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Basic Information Section */}
        <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-50 border border-indigo-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-sm">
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
                className="w-full px-4 py-2.5 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white hover:border-indigo-400 shadow-sm"
                placeholder="John Doe"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white hover:border-indigo-400 shadow-sm"
                placeholder="staff@example.com"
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
                className="w-full px-4 py-2.5 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white hover:border-indigo-400 shadow-sm"
                placeholder="03XX-XXXXXXX"
                disabled={loading}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white hover:border-indigo-400"
                disabled={loading}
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
                className="w-full px-4 py-2.5 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white hover:border-indigo-400 shadow-sm"
                placeholder="Street, City, Country"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Professional Information Section */}
        <div className="bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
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
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400"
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
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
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
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
                placeholder="BSN, Diploma"
                disabled={loading}
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Salary (PKR)
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
                placeholder="50000"
                min="0"
                step="1"
                disabled={loading}
              />
            </div>

            {/* Date of Joining */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Date of Joining
              </label>
              <input
                type="date"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
                disabled={loading}
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400"
                disabled={loading}
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Working Days */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Working Days
              </label>
              <input
                type="text"
                name="working_days"
                value={formData.working_days}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
                placeholder="e.g., Mon-Fri, Mon-Sat"
                disabled={loading}
              />
            </div>

            {/* Shift Time */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Shift Time
              </label>
              <input
                type="text"
                name="shift_time"
                value={formData.shift_time}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white hover:border-blue-400 shadow-sm"
                placeholder="e.g., 9 AM - 5 PM"
                disabled={loading}
              />
            </div>
          </div>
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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white rounded-lg hover:from-indigo-700 hover:via-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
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
    </Modal>
  );
}
