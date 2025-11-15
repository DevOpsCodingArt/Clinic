"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/supabase";
import {
  UserPlus,
  Save,
  Settings,
  Sparkles,
  Activity,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/shared/components/ui";

export default function AddPatientPage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});
  const [fieldConfig, setFieldConfig] = useState([]);
  const [bmi, setBmi] = useState(null);

  const fieldOptions = {
    gender: ["Male", "Female", "Other"],
    blood_group: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    marital_status: ["Single", "Married", "Divorced", "Widowed"],
  };

  useEffect(() => {
    const savedConfig = localStorage.getItem("patientFormConfig");
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        const enabledFields = config
          .filter((field) => field.enabled && field.id !== "mrno")
          .sort((a, b) => a.order - b.order);

        setFieldConfig(enabledFields);

        const initialData = {};
        enabledFields.forEach((field) => {
          initialData[field.id] = "";
        });
        setFormData(initialData);
      } catch (error) {
        setDefaultFields();
      }
    } else {
      setDefaultFields();
    }
  }, []);

  const setDefaultFields = () => {
    const defaultFields = [
      {
        id: "name",
        label: "Full Name",
        type: "text",
        required: true,
        order: 1,
      },
      {
        id: "phone",
        label: "Phone Number",
        type: "text",
        required: true,
        order: 2,
      },
      {
        id: "gender",
        label: "Gender",
        type: "select",
        required: true,
        order: 3,
      },
      {
        id: "email",
        label: "Email Address",
        type: "email",
        required: false,
        order: 4,
      },
      {
        id: "date_of_birth",
        label: "Date of Birth",
        type: "date",
        required: false,
        order: 5,
      },
      {
        id: "blood_group",
        label: "Blood Group",
        type: "select",
        required: false,
        order: 6,
      },
      {
        id: "address",
        label: "Address",
        type: "textarea",
        required: false,
        order: 7,
      },
    ];
    setFieldConfig(defaultFields);
    const initialData = {};
    defaultFields.forEach((field) => {
      initialData[field.id] = "";
    });
    setFormData(initialData);
  };

  useEffect(() => {
    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);

    if (height && weight && height > 0) {
      const heightInMeters = height / 100;
      const calculatedBmi = (
        weight /
        (heightInMeters * heightInMeters)
      ).toFixed(2);
      setBmi(calculatedBmi);
      setFormData((prev) => ({ ...prev, bmi: calculatedBmi }));
    } else {
      setBmi(null);
    }
  }, [formData.height, formData.weight]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    for (const field of fieldConfig) {
      if (field.required && !formData[field.id]?.toString().trim()) {
        toast.error(`${field.label} is required`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const patientData = { ...formData };

      // Handle numeric fields
      if (patientData.height)
        patientData.height = parseFloat(patientData.height);
      if (patientData.weight)
        patientData.weight = parseFloat(patientData.weight);
      if (patientData.bmi) patientData.bmi = parseFloat(patientData.bmi);

      // Handle date fields - convert empty strings to null
      if (patientData.date_of_birth === "") {
        patientData.date_of_birth = null;
      }

      // Remove any other empty string fields
      Object.keys(patientData).forEach(key => {
        if (patientData[key] === "") {
          delete patientData[key];
        }
      });

      const newPatient = await db.patients.create(patientData);

      toast.success(
        `✓ Patient registered successfully! MR#: ${newPatient.mr_number}`
      );
      setTimeout(() => router.push("/patients"), 1200);
    } catch (error) {
      toast.error(error.message || "Failed to register patient");
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field) => {
    const { id, label, type, required } = field;
    const value = formData[id] || "";

    const baseClasses =
      "w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder:text-slate-400 text-base";

    switch (type) {
      case "select":
        const options = fieldOptions[id] || [];
        return (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              {label}
              {required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            <select
              name={id}
              value={value}
              onChange={handleChange}
              required={required}
              className={baseClasses}
            >
              <option value="">Choose {label}</option>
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
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              {label}
              {required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            <textarea
              name={id}
              value={value}
              onChange={handleChange}
              required={required}
              rows="4"
              className={`${baseClasses} resize-none`}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              {label}
              {required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            <input
              type={type}
              name={id}
              value={value}
              onChange={handleChange}
              required={required}
              step={type === "number" ? "0.1" : undefined}
              className={baseClasses}
              placeholder={
                type === "date" ? "" : `Enter ${label.toLowerCase()}`
              }
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <div className="max-w-6xl mx-auto px-6">
        {/* Modern Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/30">
                <UserPlus className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  Register New Patient
                </h1>
                <p className="text-base text-slate-600 mt-1">
                  Add patient information to the system
                </p>
              </div>
            </div>
            <Link
              href="/patients/form-designer"
              className="group flex items-center gap-2 px-5 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-slate-200 hover:border-purple-300"
            >
              <Settings className="w-5 h-5 text-purple-600" />
              <span className="text-base font-medium text-slate-700 group-hover:text-purple-600 transition-colors">
                Customize
              </span>
            </Link>
          </div>

          {/* MR Number Banner */}
          <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-xl p-4 shadow-lg">
            <div className="relative z-10 flex items-center gap-3">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-bold text-base">MR Number Auto-Generation</p>
                <p className="text-white/95 text-sm mt-0.5">Unique medical record number will be assigned automatically (Format: MR-YYYY-XXXX)</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24"></div>
          </div>
        </div>

        {/* Modern Form */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fieldConfig.map((field) => (
                <div
                  key={field.id}
                  className={field.type === "textarea" ? "lg:col-span-3" : ""}
                >
                  {renderField(field)}
                </div>
              ))}
            </div>

            {/* BMI Display */}
            {bmi && (
              <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500 rounded-lg">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Body Mass Index (BMI)
                    </p>
                    <p className="text-xl font-bold text-emerald-700 mt-1">
                      {bmi}
                      <span className="text-sm font-normal text-slate-600 ml-2">
                        (
                        {bmi < 18.5
                          ? "Underweight"
                          : bmi < 25
                          ? "Normal Weight"
                          : bmi < 30
                          ? "Overweight"
                          : "Obese"}
                        )
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="bg-slate-50 px-8 py-5 border-t border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => router.push("/patients")}
                disabled={loading}
                className="px-6 py-2.5 bg-white text-slate-700 font-medium text-sm rounded-xl border border-slate-300 hover:bg-slate-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 max-w-md flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Registering Patient...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Register Patient</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="mt-5 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Settings className="w-4 h-4 text-purple-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-600">
                <span className="font-semibold text-slate-900">
                  Customizable Form:
                </span>{" "}
                This form adapts to your preferences. Visit the{" "}
                <Link
                  href="/patients/form-designer"
                  className="text-purple-600 font-semibold hover:text-purple-700 underline decoration-purple-300 hover:decoration-purple-500 transition-colors"
                >
                  Form Designer
                </Link>{" "}
                to enable, disable, or reorder fields.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
