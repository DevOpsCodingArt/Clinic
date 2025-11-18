"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Save, User, Briefcase, Clock, Plus, X } from "lucide-react";

export default function EditDoctorModal({
  isOpen,
  onClose,
  onSuccess,
  doctorId,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    qualification: "",
    department: "",
    license_number: "",
    experience_years: "",
    consultation_fee: "",
    city: "",
    date_of_joining: "",
    about: "",
  });

  const [workingHours, setWorkingHours] = useState([
    { day: "Monday", start_time: "09:00", end_time: "17:00" },
  ]);

  useEffect(() => {
    if (isOpen && doctorId) {
      loadDoctorData();
    } else if (!isOpen) {
      // Reset form when modal closes
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          gender: "",
          specialization: "",
          qualification: "",
          department: "",
          license_number: "",
          experience_years: "",
          consultation_fee: "",
          city: "",
          date_of_joining: "",
          about: "",
        });
        setWorkingHours([
          { day: "Monday", start_time: "09:00", end_time: "17:00" },
        ]);
      }, 300);
    }
  }, [isOpen, doctorId]);

  const loadDoctorData = async () => {
    try {
      setLoadingData(true);
      const doctor = await db.doctors.getById(doctorId);

      setFormData({
        name: doctor.name || "",
        email: doctor.email || "",
        phone: doctor.phone || "",
        gender: doctor.gender || "",
        specialization: doctor.specialization || "",
        qualification: doctor.qualification || "",
        department: doctor.department || "",
        license_number: doctor.license_number || "",
        experience_years: doctor.experience_years || "",
        consultation_fee: doctor.consultation_fee || "",
        city: doctor.city || "",
        date_of_joining: doctor.date_of_joining
          ? doctor.date_of_joining.split("T")[0]
          : "",
        about: doctor.about || "",
      });

      // Load working hours from doctor record
      if (
        doctor.working_hours &&
        Array.isArray(doctor.working_hours) &&
        doctor.working_hours.length > 0
      ) {
        setWorkingHours(doctor.working_hours);
      }
    } catch (err) {
      toast.error("Failed to load doctor data");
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
    if (workingHours.length > 1) {
      setWorkingHours((prev) => prev.filter((_, i) => i !== index));
    }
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
    if (!formData.email?.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (!formData.phone?.trim()) {
      toast.error("Phone is required");
      return false;
    }
    if (!formData.specialization?.trim()) {
      toast.error("Specialization is required");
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

      // Handle numeric fields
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

      // Handle date fields
      if (!doctorData.date_of_joining || doctorData.date_of_joining === "") {
        doctorData.date_of_joining = null;
      }

      // Add working hours to doctor data
      doctorData.working_hours = workingHours;

      // Remove empty string fields
      Object.keys(doctorData).forEach((key) => {
        if (doctorData[key] === "") {
          delete doctorData[key];
        }
      });

      await db.doctors.update(doctorId, doctorData);

      toast.success("Doctor updated successfully");
      if (onSuccess) {
        await onSuccess();
      }

      onClose();
    } catch (err) {
      let errorMessage = "Failed to update doctor. Please try again.";

      if (err?.message) {
        errorMessage = err.message;
      }

      if (errorMessage.includes("duplicate key")) {
        errorMessage =
          "A doctor with this email or license number already exists.";
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Doctor"
      size="xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary rounded-lg shadow-sm">
                <User className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Personal Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  placeholder="e.g., John Smith"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., doctor@example.com"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., +92 300 1234567"
                  disabled={loading}
                />
              </div>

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
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary rounded-lg shadow-sm">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">
                Professional Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Specialization <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., Cardiologist"
                  disabled={loading}
                />
              </div>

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
                  placeholder="e.g., MBBS, MD"
                  disabled={loading}
                />
              </div>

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
                  placeholder="e.g., Cardiology"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  License Number
                </label>
                <input
                  type="text"
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., PMC-12345"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  name="experience_years"
                  value={formData.experience_years}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., 10"
                  min="0"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Consultation Fee (PKR)
                </label>
                <input
                  type="number"
                  name="consultation_fee"
                  value={formData.consultation_fee}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., 2000"
                  min="0"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm"
                  placeholder="e.g., Karachi"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Date of Joining
                </label>
                <input
                  type="date"
                  name="date_of_joining"
                  value={formData.date_of_joining}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary"
                  disabled={loading}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  About
                </label>
                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white hover:border-primary shadow-sm resize-none"
                  placeholder="Brief description about the doctor"
                  rows="3"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Working Hours */}
          <div className="bg-gradient-to-br from-secondary/5 via-secondary/5 to-secondary/5 border border-secondary/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg shadow-sm">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Working Hours</h3>
              </div>
              <button
                type="button"
                onClick={addWorkingHour}
                className="flex items-center gap-2 px-3 py-2 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-all text-sm font-medium shadow-sm"
                disabled={loading}
              >
                <Plus className="w-4 h-4" />
                Add Time
              </button>
            </div>

            <div className="space-y-3">
              {workingHours.map((hour, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-white rounded-lg border border-secondary/20"
                >
                  <select
                    value={hour.day}
                    onChange={(e) =>
                      updateWorkingHour(index, "day", e.target.value)
                    }
                    className="flex-1 px-3 py-2 border border-secondary/30 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                    disabled={loading}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>

                  <input
                    type="time"
                    value={hour.start_time}
                    onChange={(e) =>
                      updateWorkingHour(index, "start_time", e.target.value)
                    }
                    className="px-3 py-2 border border-secondary/30 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                    disabled={loading}
                  />

                  <span className="text-slate-500 font-medium">to</span>

                  <input
                    type="time"
                    value={hour.end_time}
                    onChange={(e) =>
                      updateWorkingHour(index, "end_time", e.target.value)
                    }
                    className="px-3 py-2 border border-secondary/30 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                    disabled={loading}
                  />

                  {workingHours.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeWorkingHour(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      disabled={loading}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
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
                  <span>Updating Doctor...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Update Doctor</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
