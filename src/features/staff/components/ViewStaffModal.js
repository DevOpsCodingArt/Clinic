"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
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

export default function ViewStaffModal({ isOpen, onClose, staffId, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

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
        return "bg-green-100 text-green-700 border-green-200";
      case "On Leave":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "Inactive":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Staff Details" size="2xl">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : staff ? (
        <div className="space-y-6">
          <div className="flex items-start gap-4 pb-4 border-b border-slate-200">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {staff.name
                ? staff.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()
                : "ST"}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900">
                {staff.name || "N/A"}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold border border-indigo-200">
                  <Briefcase className="w-4 h-4 mr-1" />
                  {staff.role || "Staff"}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                    staff.status
                  )}`}
                >
                  {staff.status || "Active"}
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-md hover:shadow-lg"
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
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Email</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Phone className="w-5 h-5 text-green-600" />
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
                <div className="bg-purple-100 p-2 rounded-lg">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Gender</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.gender || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Briefcase className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Qualification</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.qualification || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-600" />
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
                <div className="bg-cyan-100 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Working Days</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.working_days || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-pink-100 p-2 rounded-lg">
                  <Clock className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Shift Time</p>
                  <p className="text-sm font-medium text-slate-900">
                    {staff.shift_time || "N/A"}
                  </p>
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

      {/* Edit Staff Modal */}
      <EditStaffModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        staffId={staffId}
        onSuccess={handleEditSuccess}
      />
    </Modal>
  );
}
