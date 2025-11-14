"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
import EditPatientModal from "./EditPatientModal";
import { db } from "@/lib/supabase";
import {
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Heart,
  FileText,
  Shield,
  Users,
  Activity,
  Edit,
  UserCircle,
} from "lucide-react";

export default function ViewPatientModal({
  isOpen,
  onClose,
  patient,
  onUpdate,
}) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEditSuccess = (updatedPatient) => {
    setShowEditModal(false);
    if (onUpdate) onUpdate(updatedPatient);
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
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

  if (!patient) return null;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Patient Details"
        size="2xl"
      >
        <div className="space-y-6">
          {/* Header with Avatar and Name */}
          <div className="flex items-start gap-4 pb-4 border-b border-slate-200 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 -mx-6 px-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold shadow-md ring-4 ring-green-100">
              {patient.name
                ? patient.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()
                : "P"}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900">
                {patient.name || "N/A"}
              </h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="inline-flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold border border-blue-200 shadow-sm">
                  <UserCircle className="w-4 h-4 mr-1" />
                  {patient.mr_number || "N/A"}
                </span>
                {patient.gender && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold border border-purple-200 shadow-sm">
                    {patient.gender}
                  </span>
                )}
                {patient.date_of_birth && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-pink-100 text-pink-700 rounded-full text-sm font-semibold border border-pink-200 shadow-sm">
                    {calculateAge(patient.date_of_birth)} years old
                  </span>
                )}
                {patient.blood_group && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-semibold border border-red-200 shadow-sm">
                    <Activity className="w-4 h-4 mr-1" />
                    {patient.blood_group}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Phone className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Phone</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.phone || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Email</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">City</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.city || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Address</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.address || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Personal Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="bg-cyan-100 p-2 rounded-lg">
                  <User className="w-5 h-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">CNIC</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.cnic || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-pink-100 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Date of Birth</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(patient.date_of_birth)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Users className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Marital Status</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.marital_status || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Nationality</p>
                  <p className="text-sm font-medium text-slate-900">
                    {patient.nationality || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Physical Information */}
          {(patient.height || patient.weight || patient.bmi) && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Physical Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {patient.height && (
                  <div className="flex items-start gap-3">
                    <div className="bg-teal-100 p-2 rounded-lg">
                      <Activity className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">Height</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.height} cm
                      </p>
                    </div>
                  </div>
                )}
                {patient.weight && (
                  <div className="flex items-start gap-3">
                    <div className="bg-lime-100 p-2 rounded-lg">
                      <Activity className="w-5 h-5 text-lime-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">Weight</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.weight} kg
                      </p>
                    </div>
                  </div>
                )}
                {patient.bmi && (
                  <div className="flex items-start gap-3">
                    <div className="bg-amber-100 p-2 rounded-lg">
                      <Activity className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">BMI</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.bmi}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Emergency Contact */}
          {(patient.emergency_contact_name ||
            patient.emergency_contact_phone) && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Emergency Contact
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="bg-red-100 p-2 rounded-lg">
                    <User className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Contact Name</p>
                    <p className="text-sm font-medium text-slate-900">
                      {patient.emergency_contact_name || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-rose-100 p-2 rounded-lg">
                    <Phone className="w-5 h-5 text-rose-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Contact Phone</p>
                    <p className="text-sm font-medium text-slate-900">
                      {patient.emergency_contact_phone || "N/A"}
                    </p>
                  </div>
                </div>

                {patient.emergency_contact_relation && (
                  <div className="flex items-start gap-3 md:col-span-2">
                    <div className="bg-fuchsia-100 p-2 rounded-lg">
                      <Users className="w-5 h-5 text-fuchsia-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">Relation</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.emergency_contact_relation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Medical Information */}
          {(patient.medical_history ||
            patient.current_medications ||
            patient.allergies) && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Medical Information
              </h4>
              <div className="space-y-3">
                {patient.medical_history && (
                  <div className="flex items-start gap-3">
                    <div className="bg-violet-100 p-2 rounded-lg">
                      <FileText className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600">Medical History</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.medical_history}
                      </p>
                    </div>
                  </div>
                )}
                {patient.current_medications && (
                  <div className="flex items-start gap-3">
                    <div className="bg-sky-100 p-2 rounded-lg">
                      <Heart className="w-5 h-5 text-sky-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600">
                        Current Medications
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.current_medications}
                      </p>
                    </div>
                  </div>
                )}
                {patient.allergies && (
                  <div className="flex items-start gap-3">
                    <div className="bg-red-100 p-2 rounded-lg">
                      <Heart className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600">Allergies</p>
                      <p className="text-sm font-medium text-slate-900">
                        {patient.allergies}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Insurance Information */}
          {(patient.insurance_provider || patient.insurance_policy_number) && (
            <div>
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Insurance Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <Shield className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Insurance Provider</p>
                    <p className="text-sm font-medium text-slate-900">
                      {patient.insurance_provider || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <Shield className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Policy Number</p>
                    <p className="text-sm font-medium text-slate-900">
                      {patient.insurance_policy_number || "N/A"}
                    </p>
                  </div>
                </div>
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
      </Modal>

      {/* Edit Patient Modal */}
      <EditPatientModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        patient={patient}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}
