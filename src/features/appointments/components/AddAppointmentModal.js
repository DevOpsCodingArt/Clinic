"use client";

import { useState, useEffect } from "react";
import { Modal, useToast } from "@/shared/components/ui";
import { SearchableSelect } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Calendar, Save, AlertCircle } from "lucide-react";

export default function AddAppointmentModal({ isOpen, onClose, onSuccess }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [timeConflictWarning, setTimeConflictWarning] = useState("");
  const [appointmentGapMinutes, setAppointmentGapMinutes] = useState(15); // Default 15 minutes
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
      loadSettings();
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
        setTimeConflictWarning("");
      }, 300);
    }
  }, [isOpen]);

  const loadSettings = async () => {
    try {
      const gapMinutes = await db.settings.getValue(
        "appointments",
        "appointment_gap_minutes",
        15
      );
      setAppointmentGapMinutes(gapMinutes);
    } catch (err) {
      console.error("Error loading settings:", err);
      setAppointmentGapMinutes(15); // Fallback to default
    }
  };

  const loadData = async () => {
    try {
      const [patientsResult, doctorsResult] = await Promise.all([
        db.patients.getAll({ page: 1, limit: 500 }),
        db.doctors.getAll({ page: 1, limit: 500 }),
      ]);
      setPatients(patientsResult.data);
      setDoctors(doctorsResult.data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const checkTimeConflictRealtime = async (appointmentDateTime, doctorId) => {
    if (!appointmentDateTime || !doctorId) {
      setTimeConflictWarning("");
      return;
    }

    try {
      const { data: allAppointments } = await db.appointments.getAll({
        page: 1,
        limit: 1000,
      });
      const doctorAppointments = allAppointments.filter(
        (apt) => apt.doctor_id === doctorId && apt.status !== "Cancelled"
      );

      const newAppointmentTime = new Date(appointmentDateTime);
      const newAppointmentTimeMs = newAppointmentTime.getTime();
      const BUFFER_MS = appointmentGapMinutes * 60 * 1000; // Use dynamic gap setting

      for (const appointment of doctorAppointments) {
        const existingTime = new Date(appointment.appointment_date);
        const existingTimeMs = existingTime.getTime();
        const timeDiff = Math.abs(newAppointmentTimeMs - existingTimeMs);

        if (timeDiff < BUFFER_MS) {
          const existingTimeFormatted = new Date(
            appointment.appointment_date
          ).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          });

          setTimeConflictWarning(
            `This time slot conflicts with an existing appointment at ${existingTimeFormatted}. Please select a time at least ${appointmentGapMinutes} minutes apart.`
          );
          return;
        }
      }

      setTimeConflictWarning("");
    } catch (error) {
      console.error("Error checking time conflict:", error);
      setTimeConflictWarning("");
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
      // Check for conflicts if appointment date is already set
      if (formData.appointment_date) {
        checkTimeConflictRealtime(formData.appointment_date, value);
      }
    } else if (name === "appointment_date" && value) {
      // Check for conflicts when date/time changes
      if (formData.doctor_id) {
        checkTimeConflictRealtime(value, formData.doctor_id);
      }
      setFormData((prev) => ({ ...prev, [name]: value }));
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

  const checkTimeConflict = async (appointmentDateTime, doctorId) => {
    try {
      // Get all appointments for the selected doctor
      const { data: allAppointments } = await db.appointments.getAll({
        page: 1,
        limit: 1000,
      });
      const doctorAppointments = allAppointments.filter(
        (apt) => apt.doctor_id === doctorId && apt.status !== "Cancelled"
      );

      const newAppointmentTime = new Date(appointmentDateTime);
      const newAppointmentTimeMs = newAppointmentTime.getTime();

      // Check for conflicts using dynamic gap setting
      const BUFFER_MS = appointmentGapMinutes * 60 * 1000; // Use dynamic gap setting

      for (const appointment of doctorAppointments) {
        const existingTime = new Date(appointment.appointment_date);
        const existingTimeMs = existingTime.getTime();

        // Check if appointments are within the specified gap of each other
        const timeDiff = Math.abs(newAppointmentTimeMs - existingTimeMs);

        if (timeDiff < BUFFER_MS) {
          const existingTimeFormatted = new Date(
            appointment.appointment_date
          ).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          });

          return {
            hasConflict: true,
            message: `Time conflict! ${
              doctors.find((d) => d.id === doctorId)?.name || "This doctor"
            } already has an appointment with ${
              appointment.patients?.name || "another patient"
            } at ${existingTimeFormatted}. Please schedule at least ${appointmentGapMinutes} minutes apart.`,
          };
        }
      }

      return { hasConflict: false };
    } catch (error) {
      console.error("Error checking time conflict:", error);
      return { hasConflict: false }; // Allow booking if check fails
    }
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
    if (timeConflictWarning) {
      setError("Please resolve the time conflict before scheduling");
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

      // Check for time conflicts
      const conflictCheck = await checkTimeConflict(
        formData.appointment_date,
        formData.doctor_id
      );
      if (conflictCheck.hasConflict) {
        toast.error(conflictCheck.message);
        setLoading(false);
        return;
      }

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
        const offsetSign = offset >= 0 ? "+" : "-";
        const offsetString = `${offsetSign}${String(offsetHours).padStart(
          2,
          "0"
        )}:${String(offsetMinutes).padStart(2, "0")}`;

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
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Appointment Selection Section */}
        <div className="bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-800">Appointment Details</h3>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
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
            <label className="block text-sm font-semibold text-slate-700 mb-2">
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
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              name="appointment_date"
              value={formData.appointment_date}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent outline-none transition-all font-medium ${
                timeConflictWarning
                  ? "border-amber-400 focus:ring-amber-500 bg-amber-50"
                  : "border-blue-300 focus:ring-blue-500 hover:border-blue-400"
              }`}
              disabled={loading}
            />
            {timeConflictWarning && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-300 rounded-lg">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 font-medium leading-relaxed">
                  {timeConflictWarning}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Reason for Visit
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Describe the reason for this appointment..."
              rows="3"
              className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none hover:border-blue-400"
              disabled={loading}
            />
          </div>
        </div>

        {/* Payment Section */}
        <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 border border-purple-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-600 rounded-lg shadow-sm">
              <Save className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-800">Payment Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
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
                className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all hover:border-purple-400"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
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
                className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all hover:border-purple-400"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Payment Status
              </label>
              <select
                name="payment_status"
                value={formData.payment_status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all hover:border-purple-400 bg-white"
                disabled={loading}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Not Applicable">Not Applicable</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Payment Method
              </label>
              <select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all hover:border-purple-400 bg-white"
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
            <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-400 border-l-4 border-l-amber-600 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-amber-900">
                  Outstanding Amount:
                </span>
                <span className="text-xl font-bold text-amber-950">
                  PKR {outstandingAmount.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-2 font-medium">
                Will be collected at invoice creation
              </p>
            </div>
          )}
        </div>

        {/* Status Section */}
        <div className="bg-gradient-to-br from-teal-50 via-emerald-50 to-teal-50 border border-teal-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-teal-600 rounded-lg shadow-sm">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-800">Status</h3>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Appointment Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all hover:border-teal-400 bg-white"
              disabled={loading}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No Show">No Show</option>
            </select>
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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 via-teal-600 to-cyan-600 text-white rounded-lg hover:from-green-700 hover:via-teal-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Scheduling...</span>
              </>
            ) : (
              <>
                <Calendar className="w-5 h-5" />
                <span>Schedule</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
