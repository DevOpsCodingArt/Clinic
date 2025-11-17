"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { useUpdateService } from "@/hooks/useData";
import { db } from "@/lib/supabase";
import { Briefcase, Edit, Save } from "lucide-react";

export default function EditServiceModal({
  isOpen,
  onClose,
  onSuccess,
  serviceId,
}) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  const { mutateAsync: updateService } = useUpdateService();
  const [formData, setFormData] = useState({
    name: "",
    service_type: "Consultation",
    fee: "",
    description: "",
    duration: "",
    department: "",
    icon: "",
    status: "Active",
  });

  useEffect(() => {
    if (isOpen && serviceId) {
      loadServiceData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          name: "",
          service_type: "Consultation",
          fee: "",
          description: "",
          duration: "",
          department: "",
          icon: "",
          status: "Active",
        });
        setError("");
      }, 300);
    }
  }, [isOpen, serviceId]);

  const loadServiceData = async () => {
    try {
      setLoadingData(true);
      const result = await db.services.getAll();
      const service = result.data.find((s) => s.id === serviceId);
      if (service) {
        setFormData({
          name: service.name || "",
          service_type: service.service_type || "Consultation",
          fee: service.fee || "",
          description: service.description || "",
          duration: service.duration || "",
          department: service.department || "",
          icon: service.icon || "",
          status: service.status || "Active",
        });
      }
    } catch (err) {
      console.error("Error loading service:", err);
      const msg = err?.message || "Failed to load service data";
      toast.error(msg);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error("Service name is required");
      return false;
    }
    if (!formData.fee) {
      toast.error("Fee is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const serviceData = {
        ...formData,
        fee: parseFloat(formData.fee),
      };

      // Convert duration to integer if provided, otherwise remove empty
      if (formData.duration && String(formData.duration).trim() !== "") {
        serviceData.duration = parseInt(formData.duration);
      } else {
        delete serviceData.duration;
      }

      // Use mutation hook to perform update and emit change
      await updateService({ id: serviceId, data: serviceData });
      toast.success(`${serviceData.name || "Service"} updated successfully`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error("Error updating service:", err);
      const msg = err?.message || "Failed to update service. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Service"
      size="xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Errors are displayed via toast notifications */}

          {/* Service Details Section */}
          <div className="bg-gradient-to-br from-accent/5 via-accent/5 to-accent/5 border border-accent/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent rounded-lg shadow-sm">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Service Details</h3>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Service Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent shadow-sm"
                placeholder="e.g., General Consultation"
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="service_type"
                  value={formData.service_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  disabled={loading}
                >
                  <option value="Consultation">Consultation</option>
                  <option value="Lab Test">Lab Test</option>
                  <option value="Operation">Operation</option>
                  <option value="Imaging">Imaging</option>
                  <option value="Therapy">Therapy</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Fee (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="fee"
                  value={formData.fee}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  placeholder="e.g., 1500"
                  min="0"
                  step="0.01"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  placeholder="e.g., 30"
                  min="0"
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
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent shadow-sm"
                  placeholder="e.g., Cardiology"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Icon
                </label>
                <input
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent shadow-sm"
                  placeholder="e.g., Stethoscope"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  disabled={loading}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter service description (optional)"
                rows="3"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none"
                disabled={loading}
              />
            </div>
          </div>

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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent to-accent text-white rounded-lg hover:from-accent-dark hover:to-accent-dark transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Updating Service...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Update Service</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
