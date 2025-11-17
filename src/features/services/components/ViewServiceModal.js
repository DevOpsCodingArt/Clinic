"use client";

import { useState, useEffect } from "react";
import { Drawer } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Briefcase, DollarSign, FileText } from "lucide-react";

export default function ViewServiceModal({ isOpen, onClose, serviceId }) {
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState(null);

  useEffect(() => {
    if (isOpen && serviceId) {
      loadServiceData();
    } else if (!isOpen) {
      setTimeout(() => setService(null), 300);
    }
  }, [isOpen, serviceId]);

  const loadServiceData = async () => {
    try {
      setLoading(true);
      const result = await db.services.getAll();
      const data = result.data.find((s) => s.id === serviceId);
      setService(data);
    } catch (err) {
      console.error("Error loading service:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return status === "active" || status === "Active"
      ? "bg-secondary/10 text-secondary-dark border-secondary/20"
      : "bg-gray-100 text-gray-700 border-gray-200";
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Service Details" size="xl">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : service ? (
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-200">
            <h3 className="text-2xl font-bold text-slate-900">
              {service.service_name || service.name || "N/A"}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary-dark rounded-full text-sm font-semibold border border-primary/20">
                <Briefcase className="w-4 h-4 mr-1" />
                {service.service_type || "General"}
              </span>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                  service.status
                )}`}
              >
                {service.status || "Active"}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Service Information
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-secondary/10 p-2 rounded-lg">
                  <DollarSign className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Service Fee</p>
                  <p className="text-xl font-bold text-secondary">
                    Rs{" "}
                    {service.fees || service.fee
                      ? parseFloat(service.fees || service.fee).toLocaleString()
                      : "0"}
                  </p>
                </div>
              </div>

              {service.description && (
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-600 mb-1">Description</p>
                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                      {service.description}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-slate-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-all font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02]"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-slate-600">No data available</p>
        </div>
      )}
    </Drawer>
  );
}
