"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { useAddService } from "@/hooks/useData";
import { db } from "@/lib/supabase";
import { Briefcase, Save } from "lucide-react";

export default function AddServiceModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { mutateAsync: addService } = useAddService();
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
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error("Service name is required");
      return false;
    }
    if (
      formData.fee === "" ||
      formData.fee === null ||
      formData.fee === undefined
    ) {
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

      // Convert duration to integer if provided, otherwise remove it
      if (formData.duration && String(formData.duration).trim() !== "") {
        serviceData.duration = parseInt(formData.duration);
      } else {
        delete serviceData.duration;
      }

      // Use mutation hook which emits data-change for refetch
      await addService(serviceData);
      toast.success(`${serviceData.name || "Service"} added successfully`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error("Error creating service:", err);
      const msg = err?.message || "Failed to create service. Please try again.";
      toast.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Service"
      size="xl"
      closeOnBackdropClick={!loading}
    >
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
                className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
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
                className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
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
              className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all resize-none hover:border-accent"
              disabled={loading}
            />
          </div>
        </div>

        <div className="flex gap-3 pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent via-accent to-accent text-white rounded-lg hover:from-accent-dark hover:via-accent-dark hover:to-accent-dark transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Adding Service...</span>
              </>
            ) : (
              <>
                <Briefcase className="w-5 h-5" />
                <span>Add Service</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
