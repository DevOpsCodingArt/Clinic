"use client";

import { useState, useEffect } from "react";
import { Modal, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Edit, Save, User, Briefcase, Clock } from "lucide-react";

// Default fields if no form configuration exists
const DEFAULT_FIELDS = [
  { id: 'name', label: 'Name', type: 'text', enabled: true, required: true, order: 1 },
  { id: 'email', label: 'Email', type: 'email', enabled: true, required: true, order: 2 },
  { id: 'phone', label: 'Phone', type: 'text', enabled: true, required: true, order: 3 },
  { id: 'gender', label: 'Gender', type: 'select', enabled: true, required: true, order: 4 },
  { id: 'specialization', label: 'Specialization', type: 'text', enabled: true, required: true, order: 5 },
  { id: 'qualification', label: 'Qualification', type: 'text', enabled: true, required: false, order: 6 },
  { id: 'department', label: 'Department', type: 'select', enabled: true, required: false, order: 7 },
  { id: 'license_number', label: 'License Number', type: 'text', enabled: true, required: false, order: 8 },
  { id: 'experience_years', label: 'Experience Years', type: 'number', enabled: false, required: false, order: 9 },
  { id: 'consultation_fee', label: 'Consultation Fee', type: 'number', enabled: true, required: false, order: 10 },
  { id: 'city', label: 'City', type: 'text', enabled: false, required: false, order: 11 },
  { id: 'address', label: 'Address', type: 'textarea', enabled: true, required: false, order: 12 },
  { id: 'date_of_joining', label: 'Date of Joining', type: 'date', enabled: false, required: false, order: 13 },
  { id: 'available_days', label: 'Available Days', type: 'text', enabled: false, required: false, order: 14 },
  { id: 'image_url', label: 'Image URL', type: 'text', enabled: false, required: false, order: 15 },
  { id: 'about', label: 'About', type: 'textarea', enabled: false, required: false, order: 16 },
  { id: 'rating', label: 'Rating', type: 'number', enabled: false, required: false, order: 17 },
  { id: 'status', label: 'Status', type: 'select', enabled: true, required: false, order: 18 }
];

export default function EditDoctorModal({
  isOpen,
  onClose,
  onSuccess,
  doctorId,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [formFields, setFormFields] = useState(DEFAULT_FIELDS);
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
    date_of_joining: "",
    status: "Active",
  });

  // Load form configuration from localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('doctorFormConfig');
    if (savedConfig) {
      try {
        const parsedConfig = JSON.parse(savedConfig);
        setFormFields(parsedConfig);
      } catch (error) {
        console.error('Error loading form configuration:', error);
        setFormFields(DEFAULT_FIELDS);
      }
    }
  }, []);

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
          department: "",
          license_number: "",
          consultation_fee: "",
          experience_years: "",
          qualification: "",
          date_of_joining: "",
          status: "Active",
        });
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
        department: doctor.department || "",
        license_number: doctor.license_number || "",
        consultation_fee: doctor.consultation_fee || "",
        experience_years: doctor.experience_years || "",
        qualification: doctor.qualification || "",
        date_of_joining: doctor.date_of_joining
          ? doctor.date_of_joining.split("T")[0]
          : "",
        status: doctor.status || "Active",
      });

      // Load working hours from settings
      try {
        // Read from compact category to respect VARCHAR(50) limit
        const scheduleSettings = await db.settings.getByCategory(
          `doc_${doctorId}`
        );
        if (scheduleSettings && scheduleSettings.length > 0) {
          const scheduleObj = scheduleSettings.reduce((acc, setting) => {
            acc[setting.setting_key] =
              setting.setting_type === "boolean"
                ? setting.setting_value === "true"
                : setting.setting_value;
            return acc;
          }, {});
          setWorkingHours((prev) => ({ ...prev, ...scheduleObj }));
        }
      } catch (scheduleErr) {
        console.error("Error loading working hours:", scheduleErr);
        // Keep default working hours if loading fails
      }
    } catch (err) {
      console.error("Error loading doctor:", err);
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

  const handleWorkingHoursChange = (field, value) => {
    setWorkingHours((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    // Get only enabled fields
    const enabledFields = formFields.filter(field => field.enabled);

    // Validate each required field
    for (const field of enabledFields) {
      if (field.required) {
        const value = formData[field.id];

        // Check if value exists and is not empty
        if (!value || (typeof value === 'string' && !value.trim())) {
          toast.error(`${field.label} is required`);
          return false;
        }
      }

      // Validate length constraints for text fields
      const value = formData[field.id];
      if (value && typeof value === 'string') {
        const maxLengths = {
          name: 100,
          email: 100,
          phone: 20,
          gender: 20,
          specialization: 100,
          license_number: 100,
          department: 100,
          qualification: 200,
          city: 100,
          available_days: 200,
          image_url: 500,
        };

        const maxLength = maxLengths[field.id];
        if (maxLength && value.length > maxLength) {
          toast.error(`${field.label} must be less than ${maxLength} characters`);
          return false;
        }
      }
    }

    return true;
  };

  // Helper function to render field based on type
  const renderField = (field) => {
    const value = formData[field.id] || "";

    const fieldClasses = "w-full px-4 py-2.5 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition-all bg-white hover:border-blue-300 shadow-sm";

    if (field.type === 'textarea') {
      return (
        <textarea
          name={field.id}
          value={value}
          onChange={handleChange}
          className={fieldClasses}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          rows="3"
          disabled={loading}
        />
      );
    }

    if (field.type === 'select') {
      // Handle specific select fields
      if (field.id === 'gender') {
        return (
          <select
            name={field.id}
            value={value}
            onChange={handleChange}
            className={fieldClasses}
            disabled={loading}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        );
      }

      if (field.id === 'status') {
        return (
          <select
            name={field.id}
            value={value}
            onChange={handleChange}
            className={fieldClasses}
            disabled={loading}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="On Leave">On Leave</option>
          </select>
        );
      }

      if (field.id === 'department') {
        return (
          <input
            type="text"
            name={field.id}
            value={value}
            onChange={handleChange}
            className={fieldClasses}
            placeholder="Enter department"
            disabled={loading}
          />
        );
      }

      // Default select
      return (
        <select
          name={field.id}
          value={value}
          onChange={handleChange}
          className={fieldClasses}
          disabled={loading}
        >
          <option value="">Select {field.label}</option>
        </select>
      );
    }

    // Default input field
    return (
      <input
        type={field.type}
        name={field.id}
        value={value}
        onChange={handleChange}
        className={fieldClasses}
        placeholder={`Enter ${field.label.toLowerCase()}`}
        disabled={loading}
        min={field.type === 'number' ? '0' : undefined}
        step={field.type === 'number' ? '1' : undefined}
      />
    );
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

      if (doctorData.rating && doctorData.rating !== "") {
        doctorData.rating = parseFloat(doctorData.rating);
      } else {
        delete doctorData.rating; // Remove empty field
      }

      // Handle date fields - set to null if empty
      if (!doctorData.date_of_joining || doctorData.date_of_joining === "") {
        doctorData.date_of_joining = null;
      }

      // Remove any other empty string fields to prevent database errors
      Object.keys(doctorData).forEach(key => {
        if (doctorData[key] === "") {
          delete doctorData[key];
        }
      });

      await db.doctors.update(doctorId, doctorData);

      // Save working hours to settings
      const workingHoursSettings = Object.entries(workingHours).map(
        ([key, value]) => ({
          category: `doc_${doctorId}`,
          key,
          value:
            typeof value === "boolean" ? value.toString() : value.toString(),
          type: typeof value === "boolean" ? "boolean" : "string",
        })
      );

      await db.settings.upsertMultiple(workingHoursSettings);

      // Call success callback
      if (onSuccess) {
        await onSuccess();
      }

      onClose();
    } catch (err) {
      // Only log actual errors, not empty objects
      if (err && Object.keys(err).length > 0) {
        console.error("Error updating doctor:", err);
      }

      // Extract detailed error message from Supabase error
      let errorMessage = "Failed to update doctor. Please try again.";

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

  // Get enabled fields sorted by order
  const enabledFields = formFields
    .filter(field => field.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Doctor"
      size="2xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dynamic Form Fields */}
          <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 rounded-xl border border-blue-300 shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
                <User className="w-5 h-5 text-white" />
              </div>
              <span>Doctor Information</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enabledFields.map((field) => (
                <div
                  key={field.id}
                  className={field.type === 'textarea' ? 'md:col-span-2' : ''}
                >
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
            </div>
          </div>

          {/* Working Hours Section */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 p-5">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Working Hours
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
                className="w-full md:w-1/2 px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-white"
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
    </Modal>
  );
}
