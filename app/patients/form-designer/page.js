"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Eye,
  Save,
  RotateCcw,
  CheckCircle,
  GripVertical,
  AlertCircle,
} from "lucide-react";
import { useToast, ConfirmDialog } from "@/shared/components/ui";

const DEFAULT_FIELDS = [
  {
    id: "mrno",
    label: "MR Number",
    type: "text",
    enabled: true,
    required: true,
    order: 1,
  },
  {
    id: "name",
    label: "Name",
    type: "text",
    enabled: true,
    required: true,
    order: 2,
  },
  {
    id: "cnic",
    label: "CNIC",
    type: "text",
    enabled: true,
    required: false,
    order: 3,
  },
  {
    id: "email",
    label: "Email",
    type: "email",
    enabled: true,
    required: false,
    order: 4,
  },
  {
    id: "gender",
    label: "Gender",
    type: "select",
    enabled: true,
    required: true,
    order: 5,
  },
  {
    id: "date_of_birth",
    label: "Date of Birth",
    type: "date",
    enabled: true,
    required: false,
    order: 6,
  },
  {
    id: "phone",
    label: "Phone",
    type: "text",
    enabled: true,
    required: true,
    order: 7,
  },
  {
    id: "blood_group",
    label: "Blood Group",
    type: "select",
    enabled: false,
    required: false,
    order: 8,
  },
  {
    id: "height",
    label: "Height",
    type: "number",
    enabled: false,
    required: false,
    order: 9,
  },
  {
    id: "weight",
    label: "Weight",
    type: "number",
    enabled: false,
    required: false,
    order: 10,
  },
  {
    id: "bmi",
    label: "BMI",
    type: "number",
    enabled: false,
    required: false,
    order: 11,
  },
  {
    id: "address",
    label: "Address",
    type: "textarea",
    enabled: true,
    required: false,
    order: 12,
  },
  {
    id: "city",
    label: "City",
    type: "text",
    enabled: false,
    required: false,
    order: 13,
  },
  {
    id: "emergency_contact_name",
    label: "Emergency Contact Name",
    type: "text",
    enabled: false,
    required: false,
    order: 14,
  },
  {
    id: "emergency_contact_phone",
    label: "Emergency Contact Phone",
    type: "text",
    enabled: false,
    required: false,
    order: 15,
  },
  {
    id: "emergency_contact_relation",
    label: "Emergency Contact Relation",
    type: "text",
    enabled: false,
    required: false,
    order: 16,
  },
  {
    id: "medical_history",
    label: "Medical History",
    type: "textarea",
    enabled: false,
    required: false,
    order: 17,
  },
  {
    id: "current_medications",
    label: "Current Medications",
    type: "textarea",
    enabled: false,
    required: false,
    order: 18,
  },
  {
    id: "allergies",
    label: "Allergies",
    type: "textarea",
    enabled: false,
    required: false,
    order: 19,
  },
  {
    id: "insurance_provider",
    label: "Insurance Provider",
    type: "text",
    enabled: false,
    required: false,
    order: 20,
  },
  {
    id: "insurance_policy_number",
    label: "Insurance Policy Number",
    type: "text",
    enabled: false,
    required: false,
    order: 21,
  },
  {
    id: "marital_status",
    label: "Marital Status",
    type: "select",
    enabled: false,
    required: false,
    order: 22,
  },
  {
    id: "nationality",
    label: "Nationality",
    type: "text",
    enabled: false,
    required: false,
    order: 23,
  },
  {
    id: "profession",
    label: "Profession",
    type: "text",
    enabled: false,
    required: false,
    order: 24,
  },
  {
    id: "reference",
    label: "Reference",
    type: "text",
    enabled: false,
    required: false,
    order: 25,
  },
  {
    id: "tags",
    label: "Tags",
    type: "text",
    enabled: false,
    required: false,
    order: 26,
  },
  {
    id: "picture_url",
    label: "Picture URL",
    type: "text",
    enabled: false,
    required: false,
    order: 27,
  },
];

export default function PatientFormDesignerPage() {
  const toast = useToast();
  const [fields, setFields] = useState(DEFAULT_FIELDS);
  const [saving, setSaving] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Load configuration from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem("patientFormConfig");
    if (savedConfig) {
      try {
        const parsedConfig = JSON.parse(savedConfig);
        setFields(parsedConfig);
      } catch (error) {
        console.error("Error loading saved configuration:", error);
      }
    }
    setLoadingConfig(false);
  }, []);

  const handleToggleEnabled = (fieldId) => {
    setFields((prevFields) =>
      prevFields.map((field) =>
        field.id === fieldId ? { ...field, enabled: !field.enabled } : field
      )
    );
  };

  const handleToggleRequired = (fieldId) => {
    setFields((prevFields) =>
      prevFields.map((field) =>
        field.id === fieldId ? { ...field, required: !field.required } : field
      )
    );
  };

  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;

    const newFields = [...fields];
    const draggedField = newFields[draggedItem];
    newFields.splice(draggedItem, 1);
    newFields.splice(index, 0, draggedField);

    // Update order
    const updatedFields = newFields.map((field, idx) => ({
      ...field,
      order: idx + 1,
    }));

    setFields(updatedFields);
    setDraggedItem(index);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Save to localStorage
      localStorage.setItem("patientFormConfig", JSON.stringify(fields));

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      toast.success("Patient form configuration saved successfully!");
    } catch (error) {
      console.error("Error saving form configuration:", error);
      toast.error("Failed to save form configuration. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setFields(DEFAULT_FIELDS);
    localStorage.removeItem("patientFormConfig");
    setShowResetConfirm(false);
    toast.success("Form configuration reset to default");
  };

  const enabledFields = fields
    .filter((field) => field.enabled)
    .sort((a, b) => a.order - b.order);

  if (loadingConfig) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Patient Form Designer
          </h1>
          <p className="text-slate-600 mt-1">
            Customize patient registration form fields with drag and drop
            ordering
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Available Fields */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white text-lg">
                  Available Fields
                </h2>
                <p className="text-sm text-white/90">
                  Configure fields, drag to reorder
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 max-h-[600px] overflow-y-auto">
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`bg-slate-50 border-2 rounded-lg p-4 transition-all duration-200 cursor-move hover:shadow-md ${
                    field.enabled
                      ? "border-primary/30 bg-primary/5/50"
                      : "border-slate-200"
                  } ${draggedItem === index ? "opacity-50" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    {/* Drag Handle */}
                    <div className="pt-1">
                      <GripVertical className="w-5 h-5 text-slate-400" />
                    </div>

                    {/* Checkbox */}
                    <div className="pt-1">
                      <input
                        type="checkbox"
                        checked={field.enabled}
                        onChange={() => handleToggleEnabled(field.id)}
                        className="w-5 h-5 accent-primary border-slate-300 rounded focus:ring-2 focus:ring-primary cursor-pointer"
                      />
                    </div>

                    {/* Field Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-slate-900">
                          {field.label}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-600 rounded">
                          {field.type}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-600 rounded">
                          #{field.order}
                        </span>
                      </div>

                      {/* Required Toggle */}
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={() => handleToggleRequired(field.id)}
                          disabled={!field.enabled}
                          className="w-4 h-4 text-red-600 border-slate-300 rounded focus:ring-2 focus:ring-red-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <span
                          className={`text-sm ${
                            field.enabled ? "text-slate-700" : "text-slate-400"
                          }`}
                        >
                          Required field
                        </span>
                        {field.required && field.enabled && (
                          <AlertCircle className="w-4 h-4 text-red-500" />
                        )}
                      </label>
                    </div>

                    {/* Status Indicator */}
                    {field.enabled && (
                      <div className="pt-1">
                        <CheckCircle className="w-5 h-5 text-secondary" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Form Preview */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white text-lg">
                  Form Preview
                </h2>
                <p className="text-sm text-white/90">
                  {enabledFields.length} field
                  {enabledFields.length !== 1 ? "s" : ""} enabled
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 max-h-[600px] overflow-y-auto">
            {enabledFields.length > 0 ? (
              <div className="space-y-4">
                {enabledFields.map((field) => (
                  <div
                    key={field.id}
                    className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-lg border-2 border-slate-200 hover:border-primary/30 transition-colors"
                  >
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {field.label}
                      {field.required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        disabled
                        className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg bg-white text-slate-500 cursor-not-allowed focus:border-primary transition-colors"
                        rows="3"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    ) : field.type === "select" ? (
                      <select
                        disabled
                        className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg bg-white text-slate-500 cursor-not-allowed focus:border-primary transition-colors"
                      >
                        <option>Select {field.label}</option>
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        disabled
                        className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg bg-white text-slate-500 cursor-not-allowed focus:border-primary transition-colors"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-slate-500">
                <Settings className="w-20 h-20 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-semibold">No fields selected</p>
                <p className="text-sm mt-2">
                  Enable fields from the left panel to preview the form
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl shadow-lg border-2 border-slate-200 p-6">
        <div className="flex gap-4 justify-end">
          <button
            onClick={handleReset}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
          >
            <RotateCcw className="w-5 h-5" />
            <span className="font-semibold">Reset to Default</span>
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span className="font-semibold">Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span className="font-semibold">Save Configuration</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-gradient-to-r from-primary/5 to-primary/5 rounded-xl p-6 border-2 border-primary/20 shadow-md">
        <div className="flex gap-4">
          <div className="flex-shrink-0">
            <div className="bg-gradient-to-br from-primary to-primary p-3 rounded-lg shadow-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-3 text-lg">
              Form Designer Instructions
            </h3>
            <ul className="text-sm text-slate-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>Enable/Disable:</strong> Check the box next to each
                  field to include it in the patient registration form
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>Reorder:</strong> Drag and drop fields using the grip
                  handle to change their order in the form
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>Required:</strong> Mark fields as required to make
                  them mandatory during patient registration
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>Preview:</strong> The right panel shows a live preview
                  of how the form will appear to users
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>Save:</strong> Click Save to apply the configuration
                  (stored in localStorage)
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={confirmReset}
        title="Reset Configuration"
        message="Are you sure you want to reset to default configuration? This will restore all fields to their original state."
        confirmText="Reset"
        cancelText="Cancel"
        type="warning"
      />
    </div>
  );
}
