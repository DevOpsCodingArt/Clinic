"use client";

import { useState, useEffect } from "react";
import { Modal, PersonAvatar } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { format24To12Hour } from "@/shared/utils/timeFormat";
import {
  Eye,
  Stethoscope,
  Mail,
  Phone,
  Building2,
  Calendar,
  Briefcase,
  DollarSign,
  Award,
  User,
} from "lucide-react";

export default function ViewDoctorModal({ isOpen, onClose, doctorId }) {
  const [loading, setLoading] = useState(false);
  const [doctor, setDoctor] = useState(null);
  const [workingHours, setWorkingHours] = useState([]);

  useEffect(() => {
    if (isOpen && doctorId) {
      loadDoctorData();
    } else if (!isOpen) {
      setTimeout(() => {
        setDoctor(null);
        setWorkingHours([]);
      }, 300);
    }
  }, [isOpen, doctorId]);

  const loadDoctorData = async () => {
    try {
      setLoading(true);
      const data = await db.doctors.getById(doctorId);
      setDoctor(data);

      // Load working hours from doctor record
      if (data.working_hours && Array.isArray(data.working_hours) && data.working_hours.length > 0) {
        setWorkingHours(data.working_hours);
      }
    } catch (err) {
      console.error("Error loading doctor:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700 border-green-200";
      case "On Leave":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Inactive":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Doctor Details" size="2xl">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : doctor ? (
        <div className="space-y-6">
          {/* Header with Avatar and Name */}
          <div className="flex items-start gap-4 pb-4 border-b border-slate-200">
            <PersonAvatar
              role="doctor"
              gender={doctor.gender}
              size="xl"
              className="shadow-lg"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900">
                {doctor.name || "N/A"}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold border border-blue-200">
                  <Stethoscope className="w-4 h-4 mr-1" />
                  {doctor.specialization || "General"}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                    doctor.status
                  )}`}
                >
                  {doctor.status || "Active"}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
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
                    {doctor.email || "N/A"}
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
                    {doctor.phone || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Professional Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Building2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Department</p>
                  <p className="text-sm font-medium text-slate-900">
                    {doctor.department || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Award className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">License Number</p>
                  <p className="text-sm font-medium text-slate-900">
                    {doctor.license_number || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <Briefcase className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Experience</p>
                  <p className="text-sm font-medium text-slate-900">
                    {doctor.experience_years || "0"} years
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-cyan-100 p-2 rounded-lg">
                  <Award className="w-5 h-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Qualification</p>
                  <p className="text-sm font-medium text-slate-900">
                    {doctor.qualification || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Consultation Fee</p>
                  <p className="text-sm font-medium text-slate-900">
                    PKR{" "}
                    {doctor.consultation_fee
                      ? parseFloat(doctor.consultation_fee).toLocaleString()
                      : "0"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-pink-100 p-2 rounded-lg">
                  <User className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Gender</p>
                  <p className="text-sm font-medium text-slate-900">
                    {doctor.gender || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Additional Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Date of Joining</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(doctor.date_of_joining)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-slate-100 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Added On</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(doctor.created_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Working Hours */}
          {workingHours.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Working Hours
              </h4>
              <div className="space-y-2">
                {workingHours.map((hour, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                      <span className="font-medium text-slate-900">{hour.day}</span>
                    </div>
                    <div className="text-sm text-slate-600">
                      {format24To12Hour(hour.start_time)} - {format24To12Hour(hour.end_time)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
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
    </Modal>
  );
}
