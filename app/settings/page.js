"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/supabase";
import {
  Building2,
  Clock,
  CreditCard,
  Database,
  Save,
  Check,
  Settings as SettingsIcon,
  Upload,
  Download,
  Trash2,
  Lock,
} from "lucide-react";
import { useToast, ConfirmDialog } from "@/shared/components/ui";
import { useAuth } from "@/lib/AuthContext";
import { ExportModal, ImportModal } from "@/features/settings/components";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function SettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("clinic");
  const [successMessage, setSuccessMessage] = useState("");

  // Password state
  const [adminPassword, setAdminPassword] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Export modal state
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportSelection, setExportSelection] = useState({
    patients: true,
    doctors: true,
    staff: true,
    appointments: true,
    services: true,
    invoices: true,
  });
  const [exportFormat, setExportFormat] = useState("json"); // json, excel, pdf

  // Import modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importPreviewData, setImportPreviewData] = useState(null);
  const [importFile, setImportFile] = useState(null);

  // Settings State
  const [clinicSettings, setClinicSettings] = useState({});
  const [businessHours, setBusinessHours] = useState({});
  const [billingSettings, setBillingSettings] = useState({});
  const [backupSettings, setBackupSettings] = useState({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setInitialLoading(true);
      const categories = ["clinic", "business_hours", "billing", "backup"];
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

      setBillingSettings({
        currency: grouped.billing?.currency || "PKR",
        tax_rate: grouped.billing?.tax_rate || "10",
        payment_cash: grouped.billing?.payment_cash ?? true,
        payment_card: grouped.billing?.payment_card ?? true,
        payment_insurance: grouped.billing?.payment_insurance ?? true,
        payment_cheque: grouped.billing?.payment_cheque ?? false,
        ...grouped.billing,
      });

      setBackupSettings({
        last_backup: grouped.backup?.last_backup || new Date().toLocaleString(),
        auto_backup: grouped.backup?.auto_backup ?? true,
        backup_frequency: grouped.backup?.backup_frequency || "Daily",
        ...grouped.backup,
      });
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

  const verifyAdminPassword = async (password) => {
    // Verify against current logged-in user's actual password via API
    try {
      if (!user || !user.email) {
        console.error("No user logged in");
        toast.error("No user logged in. Please refresh the page.");
        return false;
      }

      console.log("Verifying password for user:", user.email);

      // Call the API endpoint to verify password (bcrypt comparison must happen server-side)
      const response = await fetch('/api/auth/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          password
        })
      });

      const result = await response.json();
      console.log("Password verification result:", result);

      if (!result.success) {
        console.error("Password verification failed for:", user.email);
      }

      return result.success;
    } catch (error) {
      console.error("Password verification error:", error);
      return false;
    }
  };

  const handlePasswordProtectedAction = (action) => {
    setPendingAction(action);
    setShowPasswordDialog(true);
  };

  const executeProtectedAction = async () => {
    // Verify password
    const isValid = await verifyAdminPassword(adminPassword);

    if (!isValid) {
      toast.error("Incorrect password. Please enter your account password.");
      return;
    }

    setShowPasswordDialog(false);
    setAdminPassword("");

    if (pendingAction === "backup") {
      handleCreateBackup();
    } else if (pendingAction === "import") {
      handleImportData();
    } else if (pendingAction === "export") {
      // Show export modal instead of directly exporting
      setShowExportModal(true);
    } else if (pendingAction === "clear") {
      handleClearData();
    }

    setPendingAction(null);
  };

  const handleCreateBackup = async () => {
    setLoading(true);
    try {
      // Fetch all data from database
      const [patients, doctors, staff, appointments, services, invoices] =
        await Promise.all([
          db.patients.getAll({}),
          db.doctors.getAll({}),
          db.staff.getAll({}),
          db.appointments.getAll({}),
          db.services.getAll({}),
          db.invoices.getAll({}),
        ]);

      const backupData = {
        created_at: new Date().toISOString(),
        version: "1.0",
        clinic_name: clinicSettings.clinic_name || "Clinical Management System",
        settings: {
          clinicSettings,
          businessHours,
          billingSettings,
          backupSettings,
        },
        data: {
          patients,
          doctors,
          staff,
          appointments,
          services,
          invoices,
        },
        statistics: {
          total_patients: patients.length,
          total_doctors: doctors.length,
          total_staff: staff.length,
          total_appointments: appointments.length,
          total_services: services.length,
          total_invoices: invoices.length,
        },
      };

      // Save backup to localStorage
      localStorage.setItem(
        "clinical_latest_backup",
        JSON.stringify(backupData)
      );

      // Download as JSON file
      const blob = new Blob([JSON.stringify(backupData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `clinical-backup-${new Date().toISOString().split("T")[0]}-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      const now = new Date().toLocaleString();
      setBackupSettings((prev) => ({ ...prev, last_backup: now }));
      await db.settings.upsert("backup", "last_backup", now, "string");

      toast.success("Backup created and downloaded successfully!");
    } catch (error) {
      console.error("Backup error:", error);
      toast.error("Failed to create backup. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImportData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        setLoading(true);
        try {
          const text = await file.text();
          const backupData = JSON.parse(text);

          // Validate backup data structure
          if (!backupData.data || !backupData.version) {
            throw new Error("Invalid backup file format");
          }

          // Import data to database
          const { data, settings } = backupData;

          // Import patients
          if (data.patients?.length > 0) {
            for (const patient of data.patients) {
              await db.patients.create(patient);
            }
          }

          // Import doctors
          if (data.doctors?.length > 0) {
            for (const doctor of data.doctors) {
              await db.doctors.create(doctor);
            }
          }

          // Import staff
          if (data.staff?.length > 0) {
            for (const staffMember of data.staff) {
              await db.staff.create(staffMember);
            }
          }

          // Import services
          if (data.services?.length > 0) {
            for (const service of data.services) {
              await db.services.create(service);
            }
          }

          // Import appointments
          if (data.appointments?.length > 0) {
            for (const appointment of data.appointments) {
              await db.appointments.create(appointment);
            }
          }

          // Import invoices
          if (data.invoices?.length > 0) {
            for (const invoice of data.invoices) {
              await db.invoices.create(invoice);
            }
          }

          // Import settings if available
          if (settings) {
            if (settings.clinicSettings) {
              for (const [key, value] of Object.entries(
                settings.clinicSettings
              )) {
                await db.settings.upsert("clinic", key, value, typeof value);
              }
            }
          }

          toast.success(
            `Data imported successfully! Imported ${
              data.patients?.length || 0
            } patients, ${data.doctors?.length || 0} doctors, ${
              data.appointments?.length || 0
            } appointments.`
          );

          // Reload page to reflect changes
          setTimeout(() => router.refresh(), 2000);
        } catch (error) {
          console.error("Import error:", error);
          toast.error(
            "Failed to import data. Invalid file format or database error."
          );
        } finally {
          setLoading(false);
        }
      }
    };
    input.click();
  };

  const handleExportData = async () => {
    setLoading(true);
    try {
      // Fetch all data from database
      const [patients, doctors, staff, appointments, services, invoices] =
        await Promise.all([
          db.patients.getAll({}),
          db.doctors.getAll({}),
          db.staff.getAll({}),
          db.appointments.getAll({}),
          db.services.getAll({}),
          db.invoices.getAll({}),
        ]);

      const exportData = {
        exported_at: new Date().toISOString(),
        version: "1.0",
        clinic_name: clinicSettings.name || "Clinical Management System",
        settings: {
          clinicSettings,
          businessHours,
          billingSettings,
          backupSettings,
        },
        data: {
          patients,
          doctors,
          staff,
          appointments,
          services,
          invoices,
        },
        statistics: {
          total_patients: patients.length,
          total_doctors: doctors.length,
          total_staff: staff.length,
          total_appointments: appointments.length,
          total_services: services.length,
          total_invoices: invoices.length,
        },
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `clinical-backup-${
        new Date().toISOString().split("T")[0]
      }-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(
        `Data exported successfully! ${exportData.statistics.total_patients} patients, ${exportData.statistics.total_appointments} appointments included.`
      );
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export data.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearData = async () => {
    setLoading(true);
    try {
      // WARNING: This clears all data from the database
      // In production, you might want to keep certain data or create an automatic backup first

      // Create automatic backup before clearing
      const backupData = {
        created_at: new Date().toISOString(),
        version: "1.0",
        auto_backup_before_clear: true,
        settings: {
          clinicSettings,
          businessHours,
          billingSettings,
          backupSettings,
        },
        data: {
          patients: await db.patients.getAll({}),
          doctors: await db.doctors.getAll({}),
          staff: await db.staff.getAll({}),
          appointments: await db.appointments.getAll({}),
          services: await db.services.getAll({}),
          invoices: await db.invoices.getAll({}),
        },
      };
      localStorage.setItem(
        "clinical_backup_before_clear",
        JSON.stringify(backupData)
      );

      // Clear all data tables
      await Promise.all([
        db.appointments.deleteAll?.() || Promise.resolve(),
        db.invoices.deleteAll?.() || Promise.resolve(),
        db.patients.deleteAll?.() || Promise.resolve(),
        db.doctors.deleteAll?.() || Promise.resolve(),
        db.staff.deleteAll?.() || Promise.resolve(),
        db.services.deleteAll?.() || Promise.resolve(),
      ]);

      toast.success(
        "All data cleared successfully! An automatic backup was saved to browser storage."
      );

      // Reload page to reflect changes
      setTimeout(() => router.refresh(), 2000);
    } catch (error) {
      console.error("Clear data error:", error);
      toast.warning(
        "Some data could not be cleared. This feature requires additional database permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    {
      id: "clinic",
      label: "Clinic Info",
      icon: Building2,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: "hours",
      label: "Business Hours",
      icon: Clock,
      color: "from-teal-500 to-teal-600",
    },
    {
      id: "billing",
      label: "Billing",
      icon: CreditCard,
      color: "from-emerald-500 to-emerald-600",
    },
    {
      id: "backup",
      label: "Backup & Security",
      icon: Database,
      color: "from-indigo-500 to-indigo-600",
    },
  ];

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Password Dialog */}
      <ConfirmDialog
        isOpen={showPasswordDialog}
        onClose={() => {
          setShowPasswordDialog(false);
          setAdminPassword("");
          setPendingAction(null);
        }}
        onConfirm={executeProtectedAction}
        title="Admin Authentication Required"
        message={
          <div className="space-y-4">
            <p className="text-slate-600">
              Please enter your account password to continue:
            </p>
            {user && (
              <p className="text-sm text-slate-500">
                Logged in as: <span className="font-semibold">{user.email}</span>
              </p>
            )}
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              onKeyPress={(e) => e.key === "Enter" && executeProtectedAction()}
              autoFocus
            />
            <p className="text-xs text-slate-500">
              Enter the password for your account ({user?.email})
            </p>
          </div>
        }
        confirmText="Confirm"
        cancelText="Cancel"
        type="info"
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600 mt-1">
            Manage your system configuration and preferences
          </p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
          <SettingsIcon className="w-8 h-8 text-white" />
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 animate-fade-in">
          <div className="bg-green-500 rounded-full p-1">
            <Check className="w-4 h-4 text-white" />
          </div>
          <p className="text-green-800 font-medium">{successMessage}</p>
        </div>
      )}

      {/* Modern Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50">
          <div className="flex overflow-x-auto">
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

        <div className="p-6">
          {/* Clinic Information Tab */}
          {activeTab === "clinic" && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-purple-600" />
                Clinic Information
              </h2>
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
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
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
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={clinicSettings.phone || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        phone: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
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
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Website
                  </label>
                  <input
                    type="text"
                    value={clinicSettings.website || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        website: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={clinicSettings.address || ""}
                    onChange={(e) =>
                      setClinicSettings({
                        ...clinicSettings,
                        address: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings("clinic", clinicSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Clinic Information
                </button>
              </div>
            </div>
          )}

          {/* Business Hours Tab */}
          {activeTab === "hours" && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-teal-600" />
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
                      businessHours.appointment_gap_minutes.toString(),
                      "number"
                    );
                  }}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save{" "}
                </button>
              </div>

              {/* Appointment Gap Setting */}
              <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl border-2 border-teal-200">
                <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-teal-600" />
                  Appointment Scheduling
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Minimum Gap Between Appointments (minutes)
                    </label>
                    <input
                      type="number"
                      value={businessHours.appointment_gap_minutes || 15}
                      onChange={(e) =>
                        setBusinessHours({
                          ...businessHours,
                          appointment_gap_minutes:
                            parseInt(e.target.value) || 15,
                        })
                      }
                      min="5"
                      max="120"
                      step="5"
                      className="w-full px-4 py-2 border-2 border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    />
                    <p className="text-xs text-slate-600 mt-2">
                      Set the minimum time gap required between consecutive
                      appointments. This helps prevent scheduling conflicts and
                      ensures adequate time for each patient.
                    </p>
                  </div>
                  <div className="flex items-center p-4 bg-white rounded-lg border border-teal-200">
                    <div>
                      <p className="text-sm font-medium text-slate-700">
                        Current Setting
                      </p>
                      <p className="text-3xl font-bold text-teal-600 mt-1">
                        {businessHours.appointment_gap_minutes || 15} min
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {businessHours.appointment_gap_minutes < 10
                          ? "Very short gap - may cause scheduling issues"
                          : businessHours.appointment_gap_minutes < 20
                          ? "Standard gap for most clinics"
                          : businessHours.appointment_gap_minutes < 40
                          ? "Comfortable gap with buffer time"
                          : "Extended gap for complex appointments"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                        Day
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                        Enabled
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                        Opening Time
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
                        Closing Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {[
                      "monday",
                      "tuesday",
                      "wednesday",
                      "thursday",
                      "friday",
                      "saturday",
                      "sunday",
                    ].map((day) => (
                      <tr key={day} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900 capitalize">
                          {day}
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={businessHours[`${day}_enabled`] ?? true}
                            onChange={(e) =>
                              setBusinessHours({
                                ...businessHours,
                                [`${day}_enabled`]: e.target.checked,
                              })
                            }
                            className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="time"
                            value={businessHours[`${day}_open`] || "09:00"}
                            onChange={(e) =>
                              setBusinessHours({
                                ...businessHours,
                                [`${day}_open`]: e.target.value,
                              })
                            }
                            disabled={!businessHours[`${day}_enabled`]}
                            className="px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="time"
                            value={businessHours[`${day}_close`] || "17:00"}
                            onChange={(e) =>
                              setBusinessHours({
                                ...businessHours,
                                [`${day}_close`]: e.target.value,
                              })
                            }
                            disabled={!businessHours[`${day}_enabled`]}
                            className="px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === "billing" && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-emerald-600" />
                Billing Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Currency
                  </label>
                  <select
                    value={billingSettings.currency || "PKR"}
                    onChange={(e) =>
                      setBillingSettings({
                        ...billingSettings,
                        currency: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="PKR">PKR - Pakistani Rupee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    value={billingSettings.tax_rate || "10"}
                    onChange={(e) =>
                      setBillingSettings({
                        ...billingSettings,
                        tax_rate: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Payment Methods
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {["cash", "card", "insurance", "cheque"].map((method) => (
                    <label
                      key={method}
                      className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={billingSettings[`payment_${method}`] ?? true}
                        onChange={(e) =>
                          setBillingSettings({
                            ...billingSettings,
                            [`payment_${method}`]: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <span className="text-sm font-medium text-slate-700 capitalize">
                        {method}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings("billing", billingSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Billing Settings
                </button>
              </div>
            </div>
          )}

          {/* Backup & Security Tab */}
          {activeTab === "backup" && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Database className="w-6 h-6 text-indigo-600" />
                Backup Management
              </h2>

              <div className="space-y-6">
                {/* Backup Section */}
                <div className="p-6 bg-indigo-50 rounded-lg border border-indigo-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">
                    Backup Information
                  </h3>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">
                        Last Backup
                      </label>
                      <p className="text-lg font-semibold text-indigo-600 mt-1">
                        {backupSettings.last_backup}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white rounded-lg mb-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">
                        Auto Backup
                      </label>
                      <p className="text-xs text-slate-500 mt-1">
                        Automatically backup data based on schedule
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setBackupSettings({
                          ...backupSettings,
                          auto_backup: !backupSettings.auto_backup,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        backupSettings.auto_backup
                          ? "bg-green-500"
                          : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          backupSettings.auto_backup
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Backup Frequency
                    </label>
                    <select
                      value={backupSettings.backup_frequency || "Daily"}
                      onChange={(e) =>
                        setBackupSettings({
                          ...backupSettings,
                          backup_frequency: e.target.value,
                        })
                      }
                      disabled={!backupSettings.auto_backup}
                      className="w-full md:w-1/2 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                {/* Password Protected Actions */}
                <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6 border border-orange-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock className="w-5 h-5 text-orange-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      Protected Actions
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">
                    These actions require admin password verification
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => handlePasswordProtectedAction("backup")}
                      disabled={loading}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
                    >
                      <Database className="w-5 h-5" />
                      {loading ? "Creating..." : "Create Backup Now"}
                    </button>

                    <button
                      onClick={() => handlePasswordProtectedAction("import")}
                      className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                    >
                      <Upload className="w-5 h-5" />
                      Import Data
                    </button>

                    <button
                      onClick={() => handlePasswordProtectedAction("export")}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                    >
                      <Download className="w-5 h-5" />
                      Export Data
                    </button>

                    <button
                      onClick={() => handlePasswordProtectedAction("clear")}
                      className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                    >
                      <Trash2 className="w-5 h-5" />
                      Clear All Data
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => saveSettings("backup", backupSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
