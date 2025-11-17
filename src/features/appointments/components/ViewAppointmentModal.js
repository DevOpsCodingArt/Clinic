"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { SearchableSelect } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import {
  Calendar,
  User,
  Stethoscope,
  FileText,
  DollarSign,
  CreditCard,
  Edit,
  Save,
  X,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function ViewAppointmentModal({
  isOpen,
  onClose,
  appointmentId,
  onUpdate,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [appointment, setAppointment] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");
  const [appointmentGapMinutes, setAppointmentGapMinutes] = useState(15); // Default 15 minutes

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    reason: "",
    status: "",
    consultation_fee: 0,
    paid_amount: 0,
    payment_status: "",
    payment_method: "",
  });

  useEffect(() => {
    if (isOpen && appointmentId) {
      loadAppointmentData();
      loadDropdownData();
      loadSettings();
    } else if (!isOpen) {
      setTimeout(() => {
        setAppointment(null);
        setIsEditing(false);
        setError("");
      }, 300);
    }
  }, [isOpen, appointmentId]);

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

  const loadAppointmentData = async () => {
    try {
      setLoading(true);
      const { data: appointmentsData } = await db.appointments.getAll({
        page: 1,
        limit: 1000,
      });
      const data = appointmentsData.find((a) => a.id === appointmentId);
      setAppointment(data);

      if (data) {
        setFormData({
          patient_id: data.patient_id || "",
          doctor_id: data.doctor_id || "",
          appointment_date: data.appointment_date || "",
          reason: data.reason || "",
          status: data.status || "",
          consultation_fee: data.consultation_fee || 0,
          paid_amount: data.paid_amount || 0,
          payment_status: data.payment_status || "",
          payment_method: data.payment_method || "",
        });
      }
    } catch (err) {
      console.error("Error loading appointment:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadDropdownData = async () => {
    try {
      const [patientsResult, doctorsResult] = await Promise.all([
        db.patients.getAll({ page: 1, limit: 500 }),
        db.doctors.getAll({ page: 1, limit: 500 }),
      ]);
      setPatients(patientsResult.data);
      setDoctors(doctorsResult.data);
    } catch (err) {
      console.error("Error loading dropdown data:", err);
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

  const checkTimeConflict = async (
    appointmentDateTime,
    doctorId,
    currentAppointmentId
  ) => {
    try {
      // Get all appointments for the selected doctor
      const { data: allAppointments } = await db.appointments.getAll({
        page: 1,
        limit: 1000,
      });
      const doctorAppointments = allAppointments.filter(
        (apt) =>
          apt.doctor_id === doctorId &&
          apt.status !== "Cancelled" &&
          apt.id !== currentAppointmentId // Exclude current appointment from conflict check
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
      return { hasConflict: false }; // Allow update if check fails
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");

      // Check for time conflicts when updating appointment time or doctor
      const conflictCheck = await checkTimeConflict(
        formData.appointment_date,
        formData.doctor_id,
        appointmentId
      );
      if (conflictCheck.hasConflict) {
        toast.error(conflictCheck.message);
        setLoading(false);
        return;
      }

      await db.appointments.update(appointmentId, formData);

      setIsEditing(false);
      await loadAppointmentData();
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error("Error updating appointment:", err);
      setError("Failed to update appointment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = async () => {
    setIsTransitioning(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    setIsEditing(true);
    setIsTransitioning(false);
  };

  const handleCancel = async () => {
    setIsTransitioning(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    setIsEditing(false);
    if (appointment) {
      setFormData({
        patient_id: appointment.patient_id || "",
        doctor_id: appointment.doctor_id || "",
        appointment_date: appointment.appointment_date || "",
        reason: appointment.reason || "",
        status: appointment.status || "",
        consultation_fee: appointment.consultation_fee || 0,
        paid_amount: appointment.paid_amount || 0,
        payment_status: appointment.payment_status || "",
        payment_method: appointment.payment_method || "",
      });
    }
    setError("");
    setIsTransitioning(false);
  };

  const getStatusColor = (status) => {
    const statusStyles = {
      Scheduled: "bg-primary/10 text-primary-dark border-primary/20",
      Confirmed: "bg-secondary/10 text-secondary-dark border-secondary/20",
      Completed: "bg-secondary/10 text-secondary-dark border-secondary/20",
      Cancelled: "bg-red-100 text-red-700 border-red-200",
      "No Show": "bg-accent/10 text-accent-dark border-accent/20",
    };
    return (
      statusStyles[status] || "bg-slate-100 text-slate-700 border-slate-200"
    );
  };

  const getPaymentStatusColor = (status) => {
    const statusStyles = {
      Paid: "bg-secondary/10 text-secondary-dark border-secondary/20",
      "Partially Paid": "bg-accent/10 text-accent-dark border-accent/20",
      Pending: "bg-red-100 text-red-700 border-red-200",
      "Not Applicable": "bg-slate-100 text-slate-700 border-slate-200",
    };
    return (
      statusStyles[status] || "bg-slate-100 text-slate-700 border-slate-200"
    );
  };

  const outstandingAmount =
    (parseFloat(formData.consultation_fee) || 0) -
    (parseFloat(formData.paid_amount) || 0);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Appointment" : "Appointment Details"}
      size="xl"
      closeOnBackdropClick={!loading && !isEditing && !isTransitioning}
    >
      {loading && !appointment ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
        </div>
      ) : appointment ? (
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Header with Edit Button */}
          <div className="flex items-start justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                {isEditing ? "Edit Appointment" : `Appointment Details`}
              </h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                    isEditing ? formData.status : appointment.status
                  )}`}
                >
                  {isEditing ? formData.status : appointment.status}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getPaymentStatusColor(
                    isEditing
                      ? formData.payment_status
                      : appointment.payment_status
                  )}`}
                >
                  {isEditing
                    ? formData.payment_status
                    : appointment.payment_status}
                </span>
              </div>
            </div>
            {!isEditing && (
              <button
                onClick={handleEditClick}
                disabled={isTransitioning}
                className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-colors font-medium shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
            )}
          </div>

          <div
            className={`transition-all duration-200 ${
              isTransitioning
                ? "opacity-0 translate-x-4"
                : "opacity-100 translate-x-0"
            }`}
          >
            {isEditing ? (
              /* Edit Mode Form */
              <form className="space-y-4">
                {/* Patient & Doctor */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    />
                  </div>
                </div>

                {/* Date & Time */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Appointment Date & Time{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="appointment_date"
                    value={formData.appointment_date}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                    disabled={loading}
                  />
                </div>

                {/* Reason */}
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all resize-none"
                    disabled={loading}
                  />
                </div>

                {/* Consultation Fee & Paid Amount */}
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
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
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
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Payment Status & Method */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Payment Status
                    </label>
                    <select
                      name="payment_status"
                      value={formData.payment_status}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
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
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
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

                {/* Outstanding Amount */}
                {outstandingAmount > 0 && (
                  <div className="bg-gradient-to-r from-accent/5 to-accent/5 border-l-4 border-accent p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-accent-dark">
                        Outstanding Amount:
                      </span>
                      <span className="text-lg font-bold text-accent-dark">
                        PKR {outstandingAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Appointment Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
                    disabled={loading}
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="No Show">No Show</option>
                  </select>
                </div>

                {/* Edit Action Buttons */}
                <div className="flex gap-3 pt-6 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X className="w-5 h-5" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-secondary to-secondary text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* View Mode */
              <div className="space-y-6">
                {/* Appointment Information */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                    Appointment Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <Calendar className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Date & Time</p>
                        <p className="text-sm font-medium text-slate-900">
                          {appointment.appointment_date
                            ? format(
                                new Date(appointment.appointment_date),
                                "MMM dd, yyyy h:mm a"
                              )
                            : "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="bg-secondary/10 p-2 rounded-lg">
                        <User className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Patient</p>
                        <p className="text-sm font-medium text-slate-900">
                          {appointment.patients?.name || "N/A"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {appointment.patients?.mr_number || ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <Stethoscope className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Doctor</p>
                        <p className="text-sm font-medium text-slate-900">
                          {appointment.doctors?.name || "N/A"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {appointment.doctors?.specialization || ""}
                        </p>
                      </div>
                    </div>

                    {appointment.reason && (
                      <div className="flex items-start gap-3 md:col-span-2">
                        <div className="bg-accent/10 p-2 rounded-lg">
                          <FileText className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-slate-600">
                            Reason for Visit
                          </p>
                          <p className="text-sm font-medium text-slate-900">
                            {appointment.reason}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Information */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                    Payment Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-secondary/10 p-2 rounded-lg">
                        <DollarSign className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">
                          Consultation Fee
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          PKR{" "}
                          {appointment.consultation_fee
                            ? parseFloat(
                                appointment.consultation_fee
                              ).toLocaleString()
                            : "0"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="bg-secondary/10 p-2 rounded-lg">
                        <DollarSign className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Paid Amount</p>
                        <p className="text-sm font-medium text-slate-900">
                          PKR{" "}
                          {appointment.paid_amount
                            ? parseFloat(
                                appointment.paid_amount
                              ).toLocaleString()
                            : "0"}
                        </p>
                      </div>
                    </div>

                    {appointment.payment_method && (
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <CreditCard className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-600">
                            Payment Method
                          </p>
                          <p className="text-sm font-medium text-slate-900">
                            {appointment.payment_method}
                          </p>
                        </div>
                      </div>
                    )}

                    {(appointment.consultation_fee || 0) -
                      (appointment.paid_amount || 0) >
                      0 && (
                      <div className="flex items-start gap-3">
                        <div className="bg-red-100 p-2 rounded-lg">
                          <DollarSign className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-600">Outstanding</p>
                          <p className="text-sm font-medium text-red-900">
                            PKR{" "}
                            {(
                              (appointment.consultation_fee || 0) -
                              (appointment.paid_amount || 0)
                            ).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Close Button */}
                <div className="flex gap-3 pt-6 border-t border-slate-200">
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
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
