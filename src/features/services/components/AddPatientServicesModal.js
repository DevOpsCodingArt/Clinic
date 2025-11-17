"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { SearchableSelect } from "@/shared/components/ui";
import { db, supabase } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import {
  ShoppingCart,
  Package,
  DollarSign,
  Hash,
  Trash2,
  Plus,
} from "lucide-react";

export default function AddPatientServicesModal({
  isOpen,
  onClose,
  onSuccess,
  preSelectedService = null,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState("");
  const [selectedAppointmentData, setSelectedAppointmentData] = useState(null);
  const [selectedServices, setSelectedServices] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  useEffect(() => {
    if (isOpen) {
      loadData();
      // If a pre-selected service is provided, add it automatically
      if (preSelectedService) {
        setSelectedServices([
          {
            id: Date.now(),
            service_id: preSelectedService.id,
            quantity: 1,
            unit_price: preSelectedService.fee || 0,
            total_amount: preSelectedService.fee || 0,
          },
        ]);
      }
    } else {
      setTimeout(() => {
        setSelectedAppointment("");
        setSelectedAppointmentData(null);
        setSelectedServices([]);
        setPaymentStatus("Pending");
        setPaymentAmount(0);
        setPaymentMethod("Cash");
        setError("");
      }, 300);
    }
  }, [isOpen, preSelectedService]);

  const loadData = async () => {
    try {
      const [appointmentsResponse, servicesResponse] = await Promise.all([
        db.appointments.getAll(),
        db.services.getAll(),
      ]);
      // Extract data array from responses (getAll returns {data, count, page...})
      let appointmentsData = appointmentsResponse?.data || [];
      // Only show appointments that are Scheduled or Completed (hide Cancelled/No Show)
      appointmentsData = appointmentsData.filter(
        (a) => a.status === "Scheduled" || a.status === "Completed"
      );
      const servicesData = servicesResponse?.data || [];
      // Prefetch invoiced appointment ids to mark disabled
      try {
        const aptIds = appointmentsData.map((a) => a.id).filter(Boolean);
        if (aptIds.length > 0) {
          const { data: invoicedItems } = await supabase
            .from("invoice_items")
            .select("appointment_id,invoice_id")
            .in("appointment_id", aptIds);

          const invoiceIds = Array.from(
            new Set(
              (invoicedItems || []).map((i) => i.invoice_id).filter(Boolean)
            )
          );

          let invoiceMap = {};
          if (invoiceIds.length > 0) {
            const { data: invoicesData } = await supabase
              .from("invoices")
              .select("id,invoice_number")
              .in("id", invoiceIds);

            (invoicesData || []).forEach((inv) => {
              invoiceMap[inv.id] = inv.invoice_number || inv.id;
            });
          }

          const aptToInv = {};
          (invoicedItems || []).forEach((it) => {
            const invNum = invoiceMap[it.invoice_id] || it.invoice_id;
            if (it.appointment_id) aptToInv[it.appointment_id] = invNum;
          });

          appointmentsData = appointmentsData.map((a) => ({
            ...a,
            disabled: !!aptToInv[a.id],
            disabledReason: aptToInv[a.id]
              ? `Already invoiced (Invoice #${aptToInv[a.id]})`
              : undefined,
          }));
        }
      } catch (e) {
        logger.warn &&
          logger.warn("Failed to prefetch invoiced appointment ids", e);
      }
      // Ensure data is always an array
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (err) {
      logger.error("Error loading patient services modal data", err);
      const msg = "Failed to load data";
      setError(msg);
      toast.error(msg);
      // Set empty arrays on error
      setAppointments([]);
      setServices([]);
    }
  };

  const handleAddService = () => {
    setSelectedServices([
      ...selectedServices,
      {
        id: Date.now(),
        service_id: "",
        quantity: 1,
        unit_price: 0,
        total_amount: 0,
      },
    ]);
  };

  const handleRemoveService = (id) => {
    setSelectedServices(selectedServices.filter((s) => s.id !== id));
  };

  const handleServiceChange = (id, field, value) => {
    setSelectedServices(
      selectedServices.map((s) => {
        if (s.id === id) {
          const updated = { ...s, [field]: value };

          // If service is selected, update unit price
          if (field === "service_id" && value) {
            const service = services.find((srv) => srv.id === value);
            if (service) {
              updated.unit_price = service.fee || 0;
              updated.total_amount = updated.quantity * updated.unit_price;
            }
          }

          // If quantity changes, recalculate total
          if (field === "quantity") {
            updated.total_amount = parseFloat(value) * updated.unit_price;
          }

          return updated;
        }
        return s;
      })
    );
  };

  const handlePaymentStatusChange = (status) => {
    setPaymentStatus(status);

    // Auto-fill payment amount based on status
    if (status === "Paid") {
      setPaymentAmount(grandTotal);
    } else if (status === "Pending") {
      setPaymentAmount(0);
    }
    // For 'Partially Paid', keep current paymentAmount (allow manual entry)
  };

  const validateForm = () => {
    if (!selectedAppointment) {
      const msg = "Please select an appointment";
      setError(msg);
      toast.error(msg);
      return false;
    }
    if (selectedServices.length === 0) {
      const msg = "Please add at least one service";
      setError(msg);
      toast.error(msg);
      return false;
    }
    for (const service of selectedServices) {
      if (!service.service_id) {
        const msg = "Please select a service for all items";
        setError(msg);
        toast.error(msg);
        return false;
      }
      if (!service.quantity || service.quantity <= 0) {
        const msg = "Quantity must be greater than 0";
        setError(msg);
        toast.error(msg);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");

      // Get patient_id from selected appointment
      const patient_id = selectedAppointmentData?.patient_id;
      const appointment_id = selectedAppointment;

      if (!patient_id) {
        const msg = "Invalid appointment: missing patient information";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      const grandTotal = selectedServices.reduce(
        (sum, s) => sum + (parseFloat(s.total_amount) || 0),
        0
      );
      const paidAmount = parseFloat(paymentAmount) || 0;
      const outstanding = grandTotal - paidAmount;

      // Determine payment status
      let paymentStatus = "Pending";
      if (paidAmount >= grandTotal) {
        paymentStatus = "Paid";
      } else if (paidAmount > 0) {
        paymentStatus = "Partially Paid";
      }

      // Map service type to valid charge type
      const mapServiceTypeToChargeType = (serviceType) => {
        const mapping = {
          Consultation: "Service",
          Diagnostic: "Imaging",
          Laboratory: "Lab Test",
          Treatment: "Procedure",
          Procedure: "Procedure",
          "Lab Test": "Lab Test",
          Imaging: "Imaging",
          Therapy: "Procedure",
          Operation: "Procedure",
          Other: "Other",
        };
        return mapping[serviceType] || "Service";
      };

      // Create patient charges for each service with proportional payment
      for (const serviceItem of selectedServices) {
        const service = services.find((s) => s.id === serviceItem.service_id);
        const itemTotal = parseFloat(serviceItem.total_amount);

        // Calculate proportional paid amount for this service
        const itemPaidAmount =
          grandTotal > 0 ? (itemTotal / grandTotal) * paidAmount : 0;
        const itemOutstanding = itemTotal - itemPaidAmount;

        await db.patientCharges.create({
          patient_id: patient_id,
          appointment_id: appointment_id,
          service_id: serviceItem.service_id,
          charge_type:
            mapServiceTypeToChargeType(service?.service_type) || "Service",
          description: service?.name || "Service",
          quantity: parseInt(serviceItem.quantity),
          unit_price: parseFloat(serviceItem.unit_price),
          total_amount: itemTotal,
          paid_amount: itemPaidAmount,
          outstanding_amount: itemOutstanding,
          payment_status: paymentStatus,
          payment_method: paidAmount > 0 ? paymentMethod : null,
          charge_date: new Date().toISOString(),
        });
      }

      toast.success("Services added successfully!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      logger.error("Error adding patient services", err);
      const errorMessage =
        err?.message || "Failed to add services. Please try again.";
      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Calculate grand total
  const grandTotal = selectedServices.reduce(
    (sum, s) => sum + (parseFloat(s.total_amount) || 0),
    0
  );

  // Handle appointment selection
  const handleAppointmentChange = (value) => {
    setSelectedAppointment(value);
    const appointment = appointments.find((apt) => apt.id === value);
    setSelectedAppointmentData(appointment);
  };

  // Get service name and type
  const getServiceInfo = (serviceId) => {
    const service = services.find((s) => s.id === serviceId);
    return service;
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Custom Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-11 h-11 bg-gradient-to-br from-secondary to-secondary rounded-xl flex items-center justify-center shadow-lg">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Add Service</h2>
            <p className="text-xs text-slate-600">
              Select patient and add services
            </p>
          </div>
        </div>

        {/* Errors are shown via toast notifications */}

        {/* Select Appointment Section */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/5 border border-primary/20 rounded-xl p-3.5">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
            <Package className="w-3.5 h-3.5 text-primary" />
            Select Appointment <span className="text-red-500">*</span>
          </label>
          <SearchableSelect
            options={appointments.map((apt) => ({
              ...apt,
              displayName: `${apt.patients?.name} - ${
                apt.doctors?.name
              } (${new Date(apt.appointment_date).toLocaleDateString()})`,
              secondaryText: apt.patients?.mr_number,
            }))}
            value={selectedAppointment}
            onChange={handleAppointmentChange}
            placeholder="Search and select appointment..."
            searchPlaceholder="Search appointments..."
            displayKey="displayName"
            valueKey="id"
            secondaryKey="secondaryText"
            disabled={loading}
            required={true}
          />
          {selectedAppointmentData && (
            <div className="mt-2 p-2 bg-white rounded-lg border border-primary/20">
              <div className="text-xs text-slate-600">
                <div>
                  <strong>Patient:</strong>{" "}
                  {selectedAppointmentData.patients?.name}
                </div>
                <div>
                  <strong>Doctor:</strong>{" "}
                  {selectedAppointmentData.doctors?.name}
                </div>
                <div>
                  <strong>Date:</strong>{" "}
                  {new Date(
                    selectedAppointmentData.appointment_date
                  ).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Services Section */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Package className="w-3.5 h-3.5 text-secondary" />
              Services <span className="text-red-500">*</span>
              <span className="ml-1.5 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                {selectedServices.length} item
                {selectedServices.length !== 1 ? "s" : ""}
              </span>
            </label>
            <button
              type="button"
              onClick={handleAddService}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-secondary to-secondary-dark text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all shadow-md hover:shadow-lg text-xs font-medium"
              disabled={loading}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service
            </button>
          </div>

          {/* Service Items */}
          <div className="space-y-2.5">
            {selectedServices.map((serviceItem, index) => {
              const serviceInfo = getServiceInfo(serviceItem.service_id);
              return (
                <div
                  key={serviceItem.id}
                  className="bg-white border border-slate-200 rounded-lg p-3 hover:border-secondary/30 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-2.5">
                    {/* Number Badge */}
                    <div className="w-7 h-7 bg-gradient-to-br from-secondary to-secondary rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-white font-bold text-xs">
                        {index + 1}
                      </span>
                    </div>

                    {/* Service Fields */}
                    <div className="flex-1 space-y-2.5">
                      {/* Service Name */}
                      <div>
                        <label className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-1">
                          <Package className="w-3 h-3" />
                          Service Name
                        </label>
                        <SearchableSelect
                          options={services.map((service) => ({
                            ...service,
                            displayName: `${service.name} - Rs ${parseFloat(
                              service.fee || 0
                            ).toFixed(2)}`,
                          }))}
                          value={serviceItem.service_id}
                          onChange={(value) =>
                            handleServiceChange(
                              serviceItem.id,
                              "service_id",
                              value
                            )
                          }
                          placeholder="Search and select service..."
                          searchPlaceholder="Search services..."
                          displayKey="displayName"
                          valueKey="id"
                          secondaryKey="service_type"
                          disabled={loading}
                          required={false}
                        />
                        {serviceInfo && (
                          <div className="mt-1">
                            <span className="inline-flex items-center px-2 py-0.5 bg-secondary/10 text-secondary-dark rounded-full text-xs font-medium">
                              • {serviceInfo.service_type || "Service"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Quantity, Unit Price, Total - Inline */}
                      <div className="grid grid-cols-7 gap-2">
                        {/* Quantity */}
                        <div className="col-span-2">
                          <label className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-1">
                            <Hash className="w-3 h-3" />
                            Qty
                          </label>
                          <input
                            type="number"
                            value={serviceItem.quantity}
                            onChange={(e) =>
                              handleServiceChange(
                                serviceItem.id,
                                "quantity",
                                e.target.value
                              )
                            }
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all text-xs text-center font-medium"
                            min="1"
                            disabled={loading}
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="col-span-2">
                          <label className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-1">
                            <DollarSign className="w-3 h-3" />
                            Price
                          </label>
                          <input
                            type="text"
                            value={`Rs ${parseFloat(
                              serviceItem.unit_price || 0
                            ).toFixed(0)}`}
                            className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-600 font-medium"
                            disabled
                            readOnly
                          />
                        </div>

                        {/* Total */}
                        <div className="col-span-2">
                          <label className="text-xs font-medium text-slate-600 mb-1 block">
                            Total
                          </label>
                          <div className="px-2.5 py-1.5 bg-gradient-to-r from-secondary/5 to-secondary/5 border border-secondary/20 rounded-lg text-xs font-bold text-secondary-dark">
                            Rs{" "}
                            {parseFloat(serviceItem.total_amount || 0).toFixed(
                              0
                            )}
                          </div>
                        </div>

                        {/* Delete Button */}
                        <div className="col-span-1 flex items-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveService(serviceItem.id)}
                            className="w-full h-[30px] flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            disabled={loading || selectedServices.length === 1}
                            title="Remove Service"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Section (Optional) */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/5 border border-primary/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-semibold text-slate-700">
              Payment (Optional)
            </h3>
            <span className="text-xs text-slate-500">
              - Add payment if paid at service time
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Payment Status */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => handlePaymentStatusChange(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-xs"
                disabled={loading}
              >
                <option value="Pending">Pending</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            {/* Payment Amount - Show only if not Pending */}
            {paymentStatus !== "Pending" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Amount
                </label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-xs"
                  placeholder="0"
                  min="0"
                  max={grandTotal}
                  step="0.01"
                  disabled={loading || paymentStatus === "Paid"}
                  readOnly={paymentStatus === "Paid"}
                />
                <div className="mt-1 text-xs text-slate-500">
                  Max: Rs {grandTotal.toFixed(0)}
                </div>
              </div>
            )}

            {/* Payment Method - Show only if not Pending */}
            {paymentStatus !== "Pending" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-xs"
                  disabled={loading}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}
          </div>

          {/* Payment Summary - Show only if not Pending */}
          {paymentStatus !== "Pending" && paymentAmount > 0 && (
            <div className="mt-3 p-2 bg-white rounded-lg border border-primary/20">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Total Amount:</span>
                <span className="font-semibold">
                  Rs {grandTotal.toFixed(0)}
                </span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-secondary">Paying Now:</span>
                <span className="font-semibold text-secondary">
                  Rs {parseFloat(paymentAmount || 0).toFixed(0)}
                </span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-red-600">Outstanding:</span>
                <span className="font-semibold text-red-600">
                  Rs{" "}
                  {Math.max(
                    0,
                    grandTotal - parseFloat(paymentAmount || 0)
                  ).toFixed(0)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Grand Total Card */}
        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-white/90 text-xs font-medium mb-0.5">
                <DollarSign className="w-4 h-4" />
                Total Amount
              </div>
              <p className="text-white/80 text-xs">
                {selectedServices.length} service
                {selectedServices.length !== 1 ? "s" : ""} selected
              </p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                <span className="text-white/90 text-xs font-medium">
                  Status:{" "}
                  {parseFloat(paymentAmount || 0) >= grandTotal
                    ? "Paid"
                    : parseFloat(paymentAmount || 0) > 0
                    ? "Partially Paid"
                    : "Pending"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-white tracking-tight">
                Rs {grandTotal.toFixed(0)}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2.5 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 border-2 border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || selectedServices.length === 0}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-secondary to-secondary-dark text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Appointment</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
