"use client";

import { useState, useEffect } from "react";
import { Modal, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { UserPlus, Save, User, Briefcase, Clock } from "lucide-react";

export default function AddDoctorModal({ isOpen, onClose, onSuccess }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    department: "",
    license_number: "",
    consultation_fee: "",
    experience_years: "",
    qualification: "",
    date_of_joining: new Date().toISOString().split("T")[0],
    status: "Active",
  });

  const [workingHours, setWorkingHours] = useState({
    monday_enabled: true,
    tuesday_enabled: true,
    wednesday_enabled: true,
    thursday_enabled: true,
    friday_enabled: true,
    saturday_enabled: false,
    sunday_enabled: false,
    start_time: "09:00",
    end_time: "17:00",
  });

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          gender: "",
          specialization: "",
          department: "",
          license_number: "",
          consultation_fee: "",
          experience_years: "",
          qualification: "",
          date_of_joining: new Date().toISOString().split("T")[0],
          status: "Active",
        });
        setWorkingHours({
          monday_enabled: true,
          tuesday_enabled: true,
          wednesday_enabled: true,
          thursday_enabled: true,
          friday_enabled: true,
          saturday_enabled: false,
          sunday_enabled: false,
          start_time: "09:00",
          end_time: "17:00",
        });
      }, 300);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleWorkingHoursChange = (field, value) => {
    setWorkingHours((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error("Name is required");
      return false;
    }
    if (formData.name?.length > 100) {
      toast.error("Name must be less than 100 characters");
      return false;
    }
    if (!formData.email?.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (formData.email?.length > 100) {
      toast.error("Email must be less than 100 characters");
      return false;
    }
    if (!formData.phone?.trim()) {
      toast.error("Phone is required");
      return false;
    }
    if (formData.phone?.length > 20) {
      toast.error("Phone must be less than 20 characters");
      return false;
    }
    if (!formData.gender?.trim()) {
      toast.error("Gender is required");
      return false;
    }
    if (formData.gender.length > 20) {
      toast.error("Gender must be less than 20 characters");
      return false;
    }
    if (!formData.specialization?.trim()) {
      toast.error("Specialization is required");
      return false;
    }
    if (formData.specialization?.length > 100) {
      toast.error("Specialization must be less than 100 characters");
      return false;
    }
    if (!formData.license_number?.trim()) {
      toast.error("License number is required");
      return false;
    }
    if (formData.license_number.length > 100) {
      toast.error("License number must be less than 100 characters");
      return false;
    }
    if (!formData.consultation_fee) {
      toast.error("Consultation fee is required");
      return false;
    }
    if (formData.department && formData.department.length > 100) {
      toast.error("Department must be less than 100 characters");
      return false;
    }
    if (formData.qualification && formData.qualification.length > 200) {
      toast.error("Qualification must be less than 200 characters");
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

      // Prepare data for submission
      const doctorData = { ...formData };

      // Add "Dr. " prefix to name if not already present
      if (doctorData.name && !doctorData.name.toLowerCase().startsWith("dr.")) {
        doctorData.name = `Dr. ${doctorData.name.trim()}`;
      }

      // Handle numeric fields - convert to number or remove if empty
      if (doctorData.consultation_fee && doctorData.consultation_fee !== "") {
        doctorData.consultation_fee = parseFloat(doctorData.consultation_fee);
      } else {
        delete doctorData.consultation_fee; // Remove empty field
      }

      if (doctorData.experience_years && doctorData.experience_years !== "") {
        doctorData.experience_years = parseInt(doctorData.experience_years);
      } else {
        delete doctorData.experience_years; // Remove empty field
      }

      const newDoctor = await db.doctors.create(doctorData);

      // Save working hours to settings
      if (newDoctor && newDoctor.id) {
        // Use a compact category to fit VARCHAR(50) limit in DB schema
        // Previous: `doctor_${newDoctor.id}_schedule` (could exceed 50 chars)
        const workingHoursSettings = Object.entries(workingHours).map(
          ([key, value]) => ({
            category: `doc_${newDoctor.id}`,
            key,
            value:
              typeof value === "boolean" ? value.toString() : value.toString(),
            type: typeof value === "boolean" ? "boolean" : "string",
          })
        );

        await db.settings.upsertMultiple(workingHoursSettings);
      }

      // Call success callback
      if (onSuccess) {
        await onSuccess();
      }

      onClose();
    } catch (err) {
      // Only log actual errors, not empty objects
      if (err && Object.keys(err).length > 0) {
        console.error("Error creating doctor:", err);
      }

      // Extract detailed error message from Supabase error
      let errorMessage = "Failed to create doctor. Please try again.";

      if (err?.message) {
        errorMessage = err.message;
      } else if (err?.error?.message) {
        errorMessage = err.error.message;
      } else if (err?.details) {
        errorMessage = err.details;
      } else if (typeof err === "string") {
        errorMessage = err;
      }

      // Check for specific database errors
      if (errorMessage.includes("duplicate key")) {
        errorMessage =
          "A doctor with this email or license number already exists.";
      } else if (errorMessage.includes("value too long")) {
        errorMessage =
          "One or more fields exceed the maximum length. Please run the database migration to fix this.";
      }

      // Only show toast if there's a real error (not just an empty object from dev mode)
      if (err && Object.keys(err).length > 0) {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Doctor"
      size="2xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information Section */}
        <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 rounded-xl border border-blue-300 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
              <User className="w-5 h-5 text-white" />
            </div>
            <span>Personal Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition-all bg-white hover:border-blue-300 shadow-sm"
                placeholder="John Doe"
                maxLength={100}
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
                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="doctor@example.com"
                maxLength={100}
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
                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="03XX-XXXXXXX"
                maxLength={20}
                disabled={loading}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                disabled={loading}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Professional Information Section */}
        <div className="bg-gradient-to-br from-teal-50 via-emerald-50 to-teal-50 rounded-xl border border-teal-300 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <div className="p-2 bg-teal-600 rounded-lg shadow-sm">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span>Professional Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-teal-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-400 outline-none transition-all bg-white hover:border-teal-300 shadow-sm"
                placeholder="Cardiologist"
                maxLength={100}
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
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="Cardiology"
                maxLength={100}
                disabled={loading}
              />
            </div>

            {/* License Number */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                License Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="LIC-12345"
                maxLength={100}
                disabled={loading}
              />
            </div>

            {/* Consultation Fee */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Consultation Fee (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="consultation_fee"
                value={formData.consultation_fee}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="2000"
                min="0"
                step="1"
                disabled={loading}
              />
            </div>

            {/* Experience Years */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                name="experience_years"
                value={formData.experience_years}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="5"
                min="0"
                disabled={loading}
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                disabled={loading}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            {/* Qualification */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Qualification
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                placeholder="MBBS, MD"
                maxLength={200}
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Working Hours Section */}
        <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 rounded-xl border border-purple-300 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <div className="p-2 bg-purple-600 rounded-lg shadow-sm">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <span>Working Hours</span>
          </h3>

          {/* Date of Joining */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Date of Joining
            </label>
            <input
              type="date"
              name="date_of_joining"
              value={formData.date_of_joining}
              onChange={handleChange}
              className="w-full md:w-1/2 px-4 py-2.5 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-400 outline-none transition-all bg-white hover:border-purple-300 shadow-sm"
              disabled={loading}
            />
          </div>

          {/* Weekly Schedule */}
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <h4 className="text-sm font-bold text-slate-900 mb-3">
              Weekly Schedule
            </h4>

            {/* Day Checkboxes */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Working Days
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  "monday",
                  "tuesday",
                  "wednesday",
                  "thursday",
                  "friday",
                  "saturday",
                  "sunday",
                ].map((day) => (
                  <label
                    key={day}
                    className="flex items-center gap-2 cursor-pointer p-2 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={workingHours[`${day}_enabled`]}
                      onChange={(e) =>
                        handleWorkingHoursChange(
                          `${day}_enabled`,
                          e.target.checked
                        )
                      }
                      disabled={loading}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span className="text-sm font-medium text-slate-700 capitalize">
                      {day}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            <div className="pt-3 border-t border-purple-200">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Working Hours (applies to all enabled days)
              </label>
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg max-w-md">
                <input
                  type="time"
                  value={workingHours.start_time}
                  onChange={(e) =>
                    handleWorkingHoursChange("start_time", e.target.value)
                  }
                  disabled={loading}
                  className="px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm bg-white"
                />
                <span className="text-slate-500 font-medium">to</span>
                <input
                  type="time"
                  value={workingHours.end_time}
                  onChange={(e) =>
                    handleWorkingHoursChange("end_time", e.target.value)
                  }
                  disabled={loading}
                  className="px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm bg-white"
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Enable/disable days and set working hours for each day. Disabled
              days will not be available for appointments.
            </p>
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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Adding Doctor...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Add Doctor</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
