"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { UserPlus, Save, User, Briefcase, Clock, Plus, X } from "lucide-react";

export default function AddDoctorModal({ isOpen, onClose, onSuccess }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    qualification: "",
    department: "",
    license_number: "",
    experience_years: "",
    consultation_fee: "",
    city: "",
    date_of_joining: new Date().toISOString().split("T")[0],
    about: "",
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
          specialization: "",
          qualification: "",
          department: "",
          license_number: "",
          experience_years: "",
          consultation_fee: "",
          city: "",
          date_of_joining: new Date().toISOString().split("T")[0],
          about: "",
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
    const requiredFields = {
      name: "Name",
      email: "Email",
      phone: "Phone",
      specialization: "Specialization",
      qualification: "Qualification",
      department: "Department",
      experience_years: "Experience Years",
      consultation_fee: "Fee",
      city: "City",
      date_of_joining: "Date of Joining",
    };

    for (const [field, label] of Object.entries(requiredFields)) {
      const value = formData[field];
      if (!value || (typeof value === "string" && !value.trim())) {
        toast.error(`${label} is required`);
        return false;
      }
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
      const doctorData = { ...formData };

      // Add "Dr. " prefix to name if not already present
      if (doctorData.name && !doctorData.name.toLowerCase().startsWith("dr.")) {
        doctorData.name = `Dr. ${doctorData.name.trim()}`;
      }

      // Handle numeric fields - convert to number or remove if empty
      if (doctorData.consultation_fee && doctorData.consultation_fee !== "") {
        doctorData.consultation_fee = parseFloat(doctorData.consultation_fee);
      } else {
        delete doctorData.consultation_fee;
      }

      if (doctorData.experience_years && doctorData.experience_years !== "") {
        doctorData.experience_years = parseInt(doctorData.experience_years);
      } else {
        delete doctorData.experience_years;
      }

      // Handle date fields - set to null if empty
      if (!doctorData.date_of_joining || doctorData.date_of_joining === "") {
        doctorData.date_of_joining = null;
      }

      // Handle license_number - can be empty
      if (
        !doctorData.license_number ||
        doctorData.license_number.trim() === ""
      ) {
        delete doctorData.license_number;
      }

      // Add working hours to doctor data
      doctorData.working_hours = workingHours;

      // Remove any other empty string fields
      Object.keys(doctorData).forEach((key) => {
        if (doctorData[key] === "") {
          delete doctorData[key];
        }
      });

      const newDoctor = await db.doctors.create(doctorData);

      // Call success callback
      if (onSuccess) {
        await onSuccess();
      }

      onClose();
    } catch (err) {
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

      if (errorMessage.includes("duplicate key")) {
        errorMessage = "A doctor with this email already exists.";
      }

      if (err && Object.keys(err).length > 0) {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Doctor"
      size="xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Doctor Information */}
        <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 rounded-xl border border-primary/30 shadow-sm p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <div className="p-2 bg-primary rounded-lg shadow-sm">
              <User className="w-5 h-5 text-white" />
            </div>
            <span>Doctor Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter name"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter email"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter phone"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter specialization"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Qualification <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter qualification"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Department <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter department"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                License Number
              </label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter license number (optional)"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Experience (Years) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="experience_years"
                value={formData.experience_years}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter experience years"
                disabled={loading}
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Consultation Fee (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="consultation_fee"
                value={formData.consultation_fee}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter fee"
                disabled={loading}
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter city"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date of Joining <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                disabled={loading}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                About
              </label>
              <textarea
                name="about"
                value={formData.about}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white hover:border-primary/30 shadow-sm"
                placeholder="Enter about information (optional)"
                rows="3"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Working Hours Section */}
        <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 rounded-xl border border-primary/30 shadow-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-primary rounded-lg shadow-sm">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span>Working Hours</span>
            </h3>
            <button
              type="button"
              onClick={addWorkingHour}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-all text-sm font-medium disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Time Slot
            </button>
          </div>

          <div className="space-y-3">
            {workingHours.map((hour, index) => (
              <div
                key={index}
                className="flex items-center gap-3 bg-white rounded-lg p-4 border border-primary/20"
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
                      className="w-full px-3 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                      disabled={loading}
                    >
                      {daysOfWeek.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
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
                      className="w-full px-3 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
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
                      className="w-full px-3 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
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
            Add working hours for different days. You can add multiple time
            slots for the same day.
          </p>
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
    </Drawer>
  );
}
