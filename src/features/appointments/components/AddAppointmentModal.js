"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
import { SearchableSelect } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Calendar, Save } from "lucide-react";

export default function AddAppointmentModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    reason: "",
    status: "Scheduled",
    consultation_fee: 0,
    paid_amount: 0,
    payment_status: "Pending",
    payment_method: "",
  });

  useEffect(() => {
    if (isOpen) {
      loadData();
    } else {
      setTimeout(() => {
        setFormData({
          patient_id: "",
          doctor_id: "",
          appointment_date: "",
          reason: "",
          status: "Scheduled",
          consultation_fee: 0,
          paid_amount: 0,
          payment_status: "Pending",
          payment_method: "",
        });
        setError("");
      }, 300);
    }
  }, [isOpen]);

  const loadData = async () => {
    try {
      const [patientsData, doctorsData] = await Promise.all([
        db.patients.getAll(),
        db.doctors.getAll(),
      ]);
      setPatients(patientsData);
      setDoctors(doctorsData);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Auto-fill consultation fee when doctor is selected
    if (name === "doctor_id" && value) {
      const doctor = doctors.find((d) => d.id === value);
      if (doctor && doctor.consultation_fee) {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          consultation_fee: doctor.consultation_fee,
        }));
      } else {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else if (name === "paid_amount") {
      // Auto-update payment status based on paid amount
      const paidAmount = parseFloat(value) || 0;
      const consultationFee = parseFloat(formData.consultation_fee) || 0;

      let paymentStatus = "Pending";
      if (paidAmount >= consultationFee) {
        paymentStatus = "Paid";
      } else if (paidAmount > 0) {
        paymentStatus = "Partially Paid";
      }

      setFormData((prev) => ({
        ...prev,
        [name]: value,
        payment_status: paymentStatus,
      }));
    } else if (name === "payment_status") {
      // Auto-fill paid amount when "Paid" is selected
      if (value === "Paid") {
        const consultationFee = parseFloat(formData.consultation_fee) || 0;
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          paid_amount: consultationFee,
        }));
      } else if (value === "Pending") {
        // Clear paid amount when Pending is selected
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          paid_amount: 0,
        }));
      } else {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    setError("");
  };

  const validateForm = () => {
    if (!formData.patient_id) {
      setError("Patient is required");
      return false;
    }
    if (!formData.doctor_id) {
      setError("Doctor is required");
      return false;
    }
    if (!formData.appointment_date) {
      setError("Appointment date is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");

      // Fix timezone issue: append local timezone to the datetime value
      const appointmentData = { ...formData };
      if (appointmentData.appointment_date) {
        // The datetime-local input gives us a value like "2025-11-09T19:18"
        // We need to append the timezone offset to preserve the local time
        const localDatetime = appointmentData.appointment_date;
        const date = new Date(localDatetime);

        // Get timezone offset in minutes and convert to hours:minutes format
        const offset = -date.getTimezoneOffset();
        const offsetHours = Math.floor(Math.abs(offset) / 60);
        const offsetMinutes = Math.abs(offset) % 60;
        const offsetSign = offset >= 0 ? '+' : '-';
        const offsetString = `${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;

        // Append timezone to create proper ISO 8601 format
        appointmentData.appointment_date = `${localDatetime}:00${offsetString}`;
      }

      await db.appointments.create(appointmentData);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error("Error creating appointment:", err);
      setError("Failed to create appointment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Calculate outstanding amount
  const outstandingAmount =
    (parseFloat(formData.consultation_fee) || 0) -
    (parseFloat(formData.paid_amount) || 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Appointment"
      size="2xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Patient <span className="text-red-500">*</span>
          </label>
          <SearchableSelect
            options={patients}
            value={formData.patient_id}
            onChange={(value) =>
              handleChange({ target: { name: "patient_id", value } })
            }
            placeholder="Select Patient"
            searchPlaceholder="Search patients..."
            displayKey="name"
            valueKey="id"
            secondaryKey="mr_number"
            disabled={loading}
            required={true}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Doctor <span className="text-red-500">*</span>
          </label>
          <SearchableSelect
            options={doctors}
            value={formData.doctor_id}
            onChange={(value) =>
              handleChange({ target: { name: "doctor_id", value } })
            }
            placeholder="Select Doctor"
            searchPlaceholder="Search doctors..."
            displayKey="name"
            valueKey="id"
            secondaryKey="specialization"
            disabled={loading}
            required={true}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Appointment Date & Time <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            name="appointment_date"
            value={formData.appointment_date}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Reason for Visit
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Enter reason for visit"
            rows="3"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none"
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Consultation Fee (PKR)
            </label>
            <input
              type="number"
              name="consultation_fee"
              value={formData.consultation_fee}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0.00"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Paid Amount (PKR)
            </label>
            <input
              type="number"
              name="paid_amount"
              value={formData.paid_amount}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0.00"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Payment Status
            </label>
            <select
              name="payment_status"
              value={formData.payment_status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Not Applicable">Not Applicable</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              name="payment_method"
              value={formData.payment_method}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            >
              <option value="">Not Paid</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Insurance">Insurance</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Outstanding Amount Indicator */}
        {outstandingAmount > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-amber-800">
                Outstanding Amount:
              </span>
              <span className="text-lg font-bold text-amber-900">
                PKR {outstandingAmount.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-amber-700 mt-1">
              This amount will be tracked and can be collected later at invoice
              creation.
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Appointment Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            disabled={loading}
          >
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="No Show">No Show</option>
          </select>
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Scheduling...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Schedule</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
