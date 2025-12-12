"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { db, supabase } from "@/lib/supabase";
import {
  Building2,
  Clock,
  Save,
  Check,
  Settings as SettingsIcon,
  Upload,
  Camera,
  X,
  Printer,
} from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { useAuth } from "@/lib/AuthContext";
import { PrinterSettings } from "@/features/settings/components";
import { useClinicSettings } from "@/lib/ClinicSettingsContext";

export default function SettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const { reload: reloadClinicSettings } = useClinicSettings();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("clinic");
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef(null);

  // Settings State
  const [clinicSettings, setClinicSettings] = useState({});
  const [businessHours, setBusinessHours] = useState({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setInitialLoading(true);
      const categories = ["clinic", "business_hours"];
      const allSettings = await db.settings.getBulk(categories);

      // Group settings by category
      const grouped = allSettings.reduce((acc, setting) => {
        if (!acc[setting.category]) {
          acc[setting.category] = {};
        }
        acc[setting.category][setting.setting_key] = parseSettingValue(
          setting.setting_value,
          setting.setting_type
        );
        return acc;
      }, {});

      // Set defaults if no data exists
      setClinicSettings({
        clinic_name:
          grouped.clinic?.clinic_name || "Clinical Management System",
        registration_number: grouped.clinic?.registration_number || "REG-12345",
        phone: grouped.clinic?.phone || "+1-800-CLINIC",
        email: grouped.clinic?.email || "info@clinic.com",
        website: grouped.clinic?.website || "www.clinic.com",
        address:
          grouped.clinic?.address || "123 Medical Center, Healthcare City",
        logo_url: grouped.clinic?.logo_url || "",
        ...grouped.clinic,
      });

      setBusinessHours({
        monday_enabled: grouped.business_hours?.monday_enabled ?? true,
        monday_open: grouped.business_hours?.monday_open || "09:00",
        monday_close: grouped.business_hours?.monday_close || "17:00",
        tuesday_enabled: grouped.business_hours?.tuesday_enabled ?? true,
        tuesday_open: grouped.business_hours?.tuesday_open || "09:00",
        tuesday_close: grouped.business_hours?.tuesday_close || "17:00",
        wednesday_enabled: grouped.business_hours?.wednesday_enabled ?? true,
        wednesday_open: grouped.business_hours?.wednesday_open || "09:00",
        wednesday_close: grouped.business_hours?.wednesday_close || "17:00",
        thursday_enabled: grouped.business_hours?.thursday_enabled ?? true,
        thursday_open: grouped.business_hours?.thursday_open || "09:00",
        thursday_close: grouped.business_hours?.thursday_close || "17:00",
        friday_enabled: grouped.business_hours?.friday_enabled ?? true,
        friday_open: grouped.business_hours?.friday_open || "09:00",
        friday_close: grouped.business_hours?.friday_close || "17:00",
        saturday_enabled: grouped.business_hours?.saturday_enabled ?? true,
        saturday_open: grouped.business_hours?.saturday_open || "09:00",
        saturday_close: grouped.business_hours?.saturday_close || "13:00",
        sunday_enabled: grouped.business_hours?.sunday_enabled ?? false,
        sunday_open: grouped.business_hours?.sunday_open || "09:00",
        sunday_close: grouped.business_hours?.sunday_close || "17:00",
        ...grouped.business_hours,
      });

      // Load appointments settings
      const appointmentsSettings = await db.settings.getByCategory(
        "appointments"
      );
      const appointmentGap = appointmentsSettings.find(
        (s) => s.setting_key === "appointment_gap_minutes"
      );
      if (!appointmentGap) {
        // Set default value if not exists
        await db.settings.upsert(
          "appointments",
          "appointment_gap_minutes",
          "15",
          "number"
        );
        setBusinessHours((prev) => ({ ...prev, appointment_gap_minutes: 15 }));
      } else {
        setBusinessHours((prev) => ({
          ...prev,
          appointment_gap_minutes: parseFloat(appointmentGap.setting_value),
        }));
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      toast.error("Failed to load settings. Using defaults.");
    } finally {
      setInitialLoading(false);
    }
  };

  const parseSettingValue = (value, type) => {
    if (type === "boolean") return value === "true" || value === true;
    if (type === "number") return parseFloat(value);
    if (type === "json") return JSON.parse(value);
    return value;
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const saveSettings = async (category, settings) => {
    setLoading(true);
    try {
      const settingsArray = Object.entries(settings).map(([key, value]) => ({
        category,
        key,
        value: typeof value === "boolean" ? value.toString() : value.toString(),
        type:
          typeof value === "boolean"
            ? "boolean"
            : typeof value === "number"
            ? "number"
            : "string",
      }));

      await db.settings.upsertMultiple(settingsArray);

      // Reload clinic settings context if we saved clinic settings
      if (category === "clinic") {
        await reloadClinicSettings();
      }

      showSuccess(
        `${
          category.charAt(0).toUpperCase() + category.slice(1)
        } settings saved successfully!`
      );
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error(`Failed to save ${category} settings. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size should be less than 5MB");
      return;
    }

    // Show quick preview while uploading
    const previewUrl = URL.createObjectURL(file);
    setClinicSettings((prev) => ({ ...prev, logo_url: previewUrl }));
    toast.info("Uploading logo...");

    try {
      console.log("[Logo Upload] Starting upload:", {
        fileSize: file.size,
        fileType: file.type,
      });

      // Upload via API route (uses service role key, bypasses RLS)
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "logo");

      const response = await fetch("/api/storage/upload", {
        method: "POST",
        body: formData,
      });

      console.log("[Logo Upload] Response status:", response.status);
      console.log(
        "[Logo Upload] Response headers:",
        response.headers.get("content-type")
      );

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error(
          "[Logo Upload] Non-JSON response:",
          text.substring(0, 200)
        );
        throw new Error(
          "Server returned invalid response. Please restart dev server."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Upload failed");
      }

      console.log("[Logo Upload] Upload successful:", result);

      setClinicSettings((prev) => ({ ...prev, logo_url: result.publicUrl }));
      toast.success(
        "Logo uploaded successfully! Don't forget to save settings."
      );
    } catch (err) {
      console.error("[Logo Upload] Failed:", err);
      toast.error(
        `Upload failed: ${
          err?.message || "Unknown error"
        }. Falling back to local preview.`
      );

      // Fallback: convert to base64 for storage in settings table
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result;
        setClinicSettings((prev) => ({ ...prev, logo_url: base64String }));
        toast.success(
          "Logo saved locally (base64). Don't forget to save settings."
        );
      };
      reader.onerror = () => {
        console.error("[Logo Upload] FileReader error", reader.error);
        toast.error("Failed to read file. Please try again.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setClinicSettings((prev) => ({
      ...prev,
      logo_url: "",
    }));
    toast.success("Logo removed! Don't forget to save changes.");
  };

  const tabs = [
    {
      id: "clinic",
      label: "Clinic Profile",
      icon: Building2,
      color: "from-primary to-primary-dark",
    },
    {
      id: "hours",
      label: "Business Hours",
      icon: Clock,
      color: "from-primary to-primary-dark",
    },
    {
      id: "printer",
      label: "Printer",
      icon: Printer,
      color: "from-primary to-primary-dark",
    },
  ];

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary/5 to-primary/5">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white px-8 py-8 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                <SettingsIcon className="w-10 h-10" />
                System Settings
              </h1>
              <p className="text-white/80 text-lg">
                Manage your clinic configuration and preferences
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
          <div className="bg-primary text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3">
            <Check className="w-6 h-6" />
            <span className="font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="flex overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-md`
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Clinic Profile Tab */}
          {activeTab === "clinic" && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-primary" />
                  Clinic Profile
                </h2>
                <button
                  onClick={() => saveSettings("clinic", clinicSettings)}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                  <Save className="w-5 h-5" />
                  {loading ? "Saving..." : "Save Clinic Profile"}
                </button>
              </div>

              {/* Logo Section */}
              <div className="mb-8 p-6 bg-gradient-to-r from-primary/5 to-primary/5 rounded-xl border-2 border-primary/20">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-primary" />
                  Clinic Logo
                </h3>
                <div className="flex items-start gap-6">
                  {/* Logo Preview */}
                  <div className="relative">
                    {clinicSettings.logo_url ? (
                      <div className="relative group">
                        <img
                          src={clinicSettings.logo_url}
                          alt="Clinic Logo"
                          className="w-32 h-32 object-cover rounded-xl border-4 border-white shadow-lg"
                        />
                        <button
                          onClick={handleRemoveLogo}
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-32 h-32 bg-gradient-to-br from-primary/10 to-primary/10 rounded-xl border-4 border-white shadow-lg flex items-center justify-center">
                        <Building2 className="w-12 h-12 text-primary" />
                      </div>
                    )}
                  </div>

                  {/* Upload Button */}
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark transition-all shadow-md hover:shadow-lg"
                    >
                      <Upload className="w-5 h-5" />
                      Upload Logo
                    </button>
                    <p className="text-sm text-slate-500 mt-2">
                      Recommended: Square image, max 5MB (JPG, PNG)
                    </p>
                  </div>
                </div>
              </div>

              {/* Clinic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Clinic Name
                  </label>
                  <input
                    type="text"
                    value={clinicSettings.clinic_name || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        clinic_name: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter clinic name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    value={clinicSettings.registration_number || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        registration_number: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter registration number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={clinicSettings.phone || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        phone: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={clinicSettings.email || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    value={clinicSettings.website || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        website: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter website URL"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address
                  </label>
                  <textarea
                    value={clinicSettings.address || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        address: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder="Enter full address"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Business Hours Tab */}
          {activeTab === "hours" && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-primary" />
                  Business Hours
                </h2>
                <button
                  onClick={async () => {
                    // Save both business hours and appointment gap setting
                    await saveSettings("business_hours", businessHours);
                    // Save appointment gap to appointments category
                    await db.settings.upsert(
                      "appointments",
                      "appointment_gap_minutes",
                      businessHours.appointment_gap_minutes?.toString() || "15",
                      "number"
                    );
                  }}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary hover:to-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                  <Save className="w-5 h-5" />
                  {loading ? "Saving..." : "Save Business Hours"}
                </button>
              </div>

              {/* Appointment Scheduling Settings */}
              <div className="mb-6 p-5 bg-gradient-to-r from-primary/5 to-primary/5 rounded-xl border-2 border-primary/20">
                <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Appointment Scheduling
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Appointment Gap (minutes)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="120"
                      step="5"
                      value={businessHours.appointment_gap_minutes || 15}
                      onChange={(e) =>
                        setBusinessHours({
                          ...businessHours,
                          appointment_gap_minutes:
                            parseInt(e.target.value) || 15,
                        })
                      }
                      className="w-full px-4 py-2 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    />
                    <p className="text-sm text-slate-500 mt-1">
                      Minimum time gap between appointments
                    </p>
                  </div>
                </div>
              </div>

              {/* Weekly Schedule */}
              <div className="space-y-4">
                {[
                  "monday",
                  "tuesday",
                  "wednesday",
                  "thursday",
                  "friday",
                  "saturday",
                  "sunday",
                ].map((day) => (
                  <div
                    key={day}
                    className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={businessHours[`${day}_enabled`] || false}
                        onChange={(e) =>
                          setBusinessHours({
                            ...businessHours,
                            [`${day}_enabled`]: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-primary rounded focus:ring-primary"
                      />
                      <span className="font-medium text-slate-900 w-32 capitalize">
                        {day}
                      </span>
                      {businessHours[`${day}_enabled`] && (
                        <div className="flex items-center gap-4 flex-1">
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Open
                            </label>
                            <input
                              type="time"
                              value={businessHours[`${day}_open`] || "09:00"}
                              onChange={(e) =>
                                setBusinessHours({
                                  ...businessHours,
                                  [`${day}_open`]: e.target.value,
                                })
                              }
                              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Close
                            </label>
                            <input
                              type="time"
                              value={businessHours[`${day}_close`] || "17:00"}
                              onChange={(e) =>
                                setBusinessHours({
                                  ...businessHours,
                                  [`${day}_close`]: e.target.value,
                                })
                              }
                              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                          </div>
                        </div>
                      )}
                      {!businessHours[`${day}_enabled`] && (
                        <span className="text-slate-400 italic">Closed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Printer Tab */}
          {activeTab === "printer" && <PrinterSettings />}
        </div>
      </div>
    </div>
  );
}
