"use client";

import { useState, useEffect } from "react";
import { Drawer, PersonAvatar, useToast } from "@/shared/components/ui";
import EditStaffModal from "./EditStaffModal";
import { db } from "@/lib/supabase";
import {
  Mail,
  Phone,
  User,
  Briefcase,
  DollarSign,
  Calendar,
  Clock,
  Edit,
  MapPin,
} from "lucide-react";

export default function ViewStaffModal({
  isOpen,
  onClose,
  staffId,
  onUpdate,
  onOpenEdit,
}) {
  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen && staffId) {
      loadStaffData();
    } else if (!isOpen) {
      setTimeout(() => {
        setStaff(null);
      }, 300);
    }
  }, [isOpen, staffId]);

  const loadStaffData = async () => {
    try {
      setLoading(true);
      const { data: allStaff } = await db.staff.getAll({ page: 1, limit: 500 });
      const data = allStaff.find((s) => s.id === staffId);
      setStaff(data);
    } catch (err) {
      console.error("Error loading staff:", err);
      const msg = err?.message || "Failed to load staff details.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    loadStaffData(); // Reload staff data
    if (onUpdate) onUpdate();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-secondary/10 text-secondary-dark border-secondary/20";
      case "On Leave":
        return "bg-accent/10 text-accent-dark border-accent/20";
      case "Inactive":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Staff Details" size="xl">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : staff ? (
        <div className="space-y-6">
          <div className="flex items-start gap-4 pb-4 border-b border-slate-200">
            <PersonAvatar
              role="staff"
              gender={staff.gender}
              size="xl"
              className="shadow-lg"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900">
                {staff.name || "N/A"}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary-dark rounded-full text-sm font-semibold border border-primary/20">
                  <Briefcase className="w-4 h-4 mr-1" />
                  {staff.role || "Staff"}
                </span>
                {staff.status !== undefined && (
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                      staff.status
                    )}`}
                  >
                    {staff.status}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => {
                // If parent provided a handler to open edit at top-level, use it to avoid nested drawer conflicts
                if (onOpenEdit) {
                  onOpenEdit();
                } else {
                  setShowEditModal(true);
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium shadow-md hover:shadow-lg"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Email</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-secondary/10 p-2 rounded-lg">
                  <Phone className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Phone</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.phone || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Employment Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Gender</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.gender || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-accent/10 p-2 rounded-lg">
                  <Briefcase className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Qualification</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.qualification || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-secondary/10 p-2 rounded-lg">
                  <DollarSign className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Salary</p>
                  <p className="text-sm font-medium text-slate-900">
                    PKR{" "}
                    {staff.salary
                      ? parseFloat(staff.salary).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-secondary/10 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Available Days</p>
                  <p className="text-sm font-medium text-slate-900">
                    {Array.isArray(staff.available_days) &&
                    staff.available_days.length > 0
                      ? staff.available_days.join(", ")
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:col-span-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Working Hours</p>
                  <div className="text-sm font-medium text-slate-900 space-y-1">
                    {Array.isArray(staff.working_hours) &&
                    staff.working_hours.length > 0
                      ? staff.working_hours.map((h, idx) => (
                          <div key={idx}>
                            <strong>{h.day || "Day"}:</strong>{" "}
                            {h.start_time || "N/A"} - {h.end_time || "N/A"}
                          </div>
                        ))
                      : (staff.shift_time && <div>{staff.shift_time}</div>) || (
                          <div>N/A</div>
                        )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {staff.address && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Address
              </h4>
              <div className="flex items-start gap-3">
                <div className="bg-slate-100 p-2 rounded-lg">
                  <MapPin className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.address}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-6 border-t border-slate-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all font-semibold"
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

      {/* Edit Staff Modal (fallback when parent doesn't handle opening edits) */}
      {!onOpenEdit && (
        <EditStaffModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          staffId={staffId}
          onSuccess={handleEditSuccess}
        />
      )}
    </Drawer>
  );
}
