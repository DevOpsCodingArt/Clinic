"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/supabase";
import { UserPlus, Save, RotateCcw, Settings } from "lucide-react";
import Link from "next/link";
import { useToast, ConfirmDialog } from "@/src/shared/components/ui";

export default function AddDoctorPage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});
  const [fieldConfig, setFieldConfig] = useState([]);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Default field configuration
  const defaultFields = [
    {
      name: "name",
      label: "Name",
      type: "text",
      enabled: true,
      required: true,
      order: 0,
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      enabled: true,
      required: true,
      order: 1,
    },
    {
      name: "phone",
      label: "Phone",
      type: "tel",
      enabled: true,
      required: true,
      order: 2,
    },
    {
      name: "specialization",
      label: "Specialization",
      type: "text",
      enabled: true,
      required: true,
      order: 3,
    },
    {
      name: "department",
      label: "Department",
      type: "text",
      enabled: true,
      required: false,
      order: 4,
    },
    {
      name: "license_number",
      label: "License Number",
      type: "text",
      enabled: true,
      required: false,
      order: 5,
    },
    {
      name: "consultation_fee",
      label: "Consultation Fee",
      type: "number",
      enabled: true,
      required: false,
      order: 6,
    },
  ];

  useEffect(() => {
    // Load field configuration from localStorage
    const savedConfig = localStorage.getItem("doctorFormConfig");
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        // Filter only enabled fields and sort by order
        const enabledFields = config
          .filter((field) => field.enabled)
          .sort((a, b) => a.order - b.order);
        setFieldConfig(enabledFields);

        // Initialize form data with empty values for enabled fields
        const initialData = {};
        enabledFields.forEach((field) => {
          // Set default value for status if it exists
          if (field.name === "status") {
            initialData[field.name] = "Active";
          } else if (field.name === "date_of_joining") {
            initialData[field.name] = new Date().toISOString().split("T")[0];
          } else {
            initialData[field.name] = "";
          }
        });
        setFormData(initialData);
      } catch (error) {
        console.error("Error loading form config:", error);
        setFieldConfig(defaultFields);
        initializeFormData(defaultFields);
      }
    } else {
      setFieldConfig(defaultFields);
      initializeFormData(defaultFields);
    }
  }, []);

  const initializeFormData = (fields) => {
    const initialData = {};
    fields.forEach((field) => {
      if (field.name === "status") {
        initialData[field.name] = "Active";
      } else if (field.name === "date_of_joining") {
        initialData[field.name] = new Date().toISOString().split("T")[0];
      } else {
        initialData[field.name] = "";
      }
    });
    setFormData(initialData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    // Check all required fields
    for (const field of fieldConfig) {
      if (field.required && !formData[field.name]?.toString().trim()) {
        toast.error(`${field.label} is required`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("handleSubmit called", { time: new Date().toISOString() });
    console.log("Current formData:", formData);
    console.log("Current fieldConfig:", fieldConfig);

    // Quick check for required fields to help debugging
    const missingRequired = fieldConfig
      .filter((f) => f.required && !formData[f.name]?.toString().trim())
      .map((f) => ({ name: f.name, label: f.label }));

    if (missingRequired.length) {
      console.warn(
        "Missing required fields before validation:",
        missingRequired
      );
    } else {
      console.log("No missing required fields detected before validation");
    }
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Convert numeric fields
      console.log("enter");

      const doctorData = { ...formData };
      console.log("first if");

      if (doctorData.consultation_fee)
        doctorData.consultation_fee = parseFloat(doctorData.consultation_fee);
      console.log("first if done");
      if (doctorData.experience)
        doctorData.experience = parseInt(doctorData.experience);
      console.log("second if done");

      console.log(doctorData);

      await db.doctors.create(doctorData);

      // Show success toast
      toast.success("Doctor added successfully!");

      // Redirect to doctors list
      setTimeout(() => {
        router.push("/doctors");
      }, 1000);
    } catch (error) {
      console.error("Error creating doctor:", error);
      toast.error("Failed to create doctor. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    const resetData = {};
    fieldConfig.forEach((field) => {
      if (field.name === "status") {
        resetData[field.name] = "Active";
      } else if (field.name === "date_of_joining") {
        resetData[field.name] = new Date().toISOString().split("T")[0];
      } else {
        resetData[field.name] = "";
      }
    });
    setFormData(resetData);
    setShowResetConfirm(false);
    toast.success("Form reset successfully");
  };

  const getFieldOptions = (fieldName) => {
    switch (fieldName) {
      case "gender":
        return ["Male", "Female", "Other"];
      case "blood_group":
        return ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
      case "status":
        return ["Active", "Inactive", "On Leave"];
      default:
        return [];
    }
  };

  const renderField = (field) => {
    const { name, label, type, required } = field;
    const value = formData[name] || "";

    const inputClasses =
      "w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all";

    switch (type) {
      case "select":
        const options = getFieldOptions(name);
        return (
          <div key={name}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <select
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              className={inputClasses}
            >
              <option value="">Select {label}</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case "textarea":
        return (
          <div key={name} className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <textarea
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              rows="4"
              className={`${inputClasses} resize-none`}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          </div>
        );

      case "checkbox":
        return (
          <div key={name} className="flex items-center">
            <input
              type="checkbox"
              name={name}
              checked={value === true}
              onChange={handleChange}
              className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
            />
            <label className="ml-2 text-sm font-medium text-slate-700">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
          </div>
        );

      default:
        return (
          <div key={name}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={type}
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              step={type === "number" ? "0.1" : undefined}
              min={type === "number" ? "0" : undefined}
              className={inputClasses}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Add New Doctor</h1>
          <p className="text-slate-600 mt-1">Enter doctor information below</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/doctors/form-designer"
            className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Customize Form Fields</span>
          </Link>
          <a
            href="/doctors"
            className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            <span className="font-medium">Back to Doctors</span>
          </a>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">
                Doctor Information
              </h2>
              <p className="text-sm text-slate-600">Enter doctor details</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fieldConfig.map((field) => renderField(field))}
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="font-medium">Reset Form</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-lg hover:from-emerald-700 hover:to-teal-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span className="font-medium">Adding Doctor...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span className="font-medium">Add Doctor</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={confirmReset}
        title="Reset Form"
        message="Are you sure you want to reset the form? All unsaved changes will be lost."
        confirmText="Reset"
        cancelText="Cancel"
        type="warning"
      />
    </div>
  );
}
