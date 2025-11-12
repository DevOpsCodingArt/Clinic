"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
import { SearchableSelect } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { Plus, Trash2, FileText } from "lucide-react";

export default function AddInvoiceModal({ isOpen, onClose, onSuccess }) {
  // Form state
  const [formData, setFormData] = useState({
    appointmentId: "",
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    taxRate: 0,
    discount: 0,
    paidAmount: 0,
    paymentMethod: "Cash",
    notes: "",
  });

  // Line items state
  const [lineItems, setLineItems] = useState([
    { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0 },
  ]);

  // Dropdown data
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Calculations
  const [calculations, setCalculations] = useState({
    subtotal: 0,
    taxAmount: 0,
    total: 0,
    outstanding: 0,
  });

  // Load patients and services when modal opens
  useEffect(() => {
    if (isOpen) {
      loadInitialData();
      generateInvoiceNumber();
    } else {
      // Reset form when modal closes
      resetForm();
    }
  }, [isOpen]);

  // Update calculations when line items or form data changes
  useEffect(() => {
    calculateTotals();
  }, [lineItems, formData.taxRate, formData.discount, formData.paidAmount]);

  const loadInitialData = async () => {
    try {
      setLoadingData(true);
      const [appointmentsResponse, servicesResponse] = await Promise.all([
        db.appointments.getAll(),
        db.services.getAll({ status: "Active" }),
      ]);
      // Extract data array from responses (getAll returns {data, count, page...})
      const appointmentsData = appointmentsResponse?.data || [];
      const servicesData = servicesResponse?.data || [];
      // Ensure data is always an array
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (error) {
      console.error("Error loading data:", error);
      setError("Failed to load appointments and services");
      // Set empty arrays on error
      setAppointments([]);
      setServices([]);
    } finally {
      setLoadingData(false);
    }
  };

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const random = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `INV-${year}${month}${day}-${random}`;
    setFormData((prev) => ({ ...prev, invoiceNumber }));
  };

  const calculateTotals = () => {
    // Calculate subtotal from line items
    const subtotal = lineItems.reduce(
      (sum, item) => sum + (parseFloat(item.amount) || 0),
      0
    );

    // Calculate tax
    const taxRate = parseFloat(formData.taxRate) || 0;
    const taxAmount = (subtotal * taxRate) / 100;

    // Calculate total
    const discount = parseFloat(formData.discount) || 0;
    const total = subtotal + taxAmount - discount;

    // Calculate outstanding
    const paidAmount = parseFloat(formData.paidAmount) || 0;
    const outstanding = total - paidAmount;

    setCalculations({
      subtotal,
      taxAmount,
      total,
      outstanding,
    });
  };

  const handleFormChange = async (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // When appointment is selected, load appointment details and charges
    if (field === "appointmentId" && value) {
      const appointment = appointments.find((apt) => apt.id === value);
      setSelectedAppointment(appointment);

      try {
        // Fetch unpaid charges for this appointment
        const allCharges = await db.patientCharges.getAll({
          patient_id: appointment?.patient_id,
        });

        console.log("All charges for patient:", allCharges);
        console.log("Selected appointment ID:", value);

        // Filter charges for this specific appointment that are unpaid
        const appointmentCharges = (allCharges || []).filter(
          (charge) =>
            charge.appointment_id === value && charge.outstanding_amount > 0
        );

        console.log("Filtered appointment charges:", appointmentCharges);

        const lineItemsArray = [];

        // Add unpaid charges from this appointment
        appointmentCharges.forEach((charge) => {
          lineItemsArray.push({
            charge_id: charge.id, // Track the charge ID for later updates
            serviceId: charge.service_id || "",
            description: charge.description || "Service",
            quantity: charge.quantity || 1,
            unitPrice: charge.unit_price || 0,
            amount: charge.outstanding_amount || 0,
          });
        });

        // Always add consultation fee (show full amount, not just outstanding)
        const consultationFee = appointment?.consultation_fee || 0;
        const appointmentPaid = appointment?.paid_amount || 0;
        const consultationOutstanding = consultationFee - appointmentPaid;

        console.log("Consultation fee:", consultationFee, "Paid:", appointmentPaid, "Outstanding:", consultationOutstanding);

        // Add consultation fee as line item (full amount)
        if (consultationFee > 0) {
          const consultationService = services.find(
            (s) =>
              s.service_type === "Consultation" ||
              s.name?.toLowerCase().includes("consultation")
          );

          lineItemsArray.push({
            appointment_id: appointment.id, // Track for updating appointment later
            serviceId: consultationService?.id || "",
            description: `Consultation Fee - ${appointment.doctors?.name || "Doctor"}`,
            quantity: 1,
            unitPrice: consultationFee, // Show FULL fee, not outstanding
            amount: consultationFee, // Show FULL amount
            alreadyPaid: appointmentPaid, // Track what's already been paid
          });
        }

        console.log("Final line items array:", lineItemsArray);

        // Set the paid amount to what has already been paid for this appointment
        setFormData((prev) => ({
          ...prev,
          paidAmount: appointmentPaid
        }));

        if (lineItemsArray.length > 0) {
          setLineItems(lineItemsArray);
        } else {
          // Reset to empty line item
          setLineItems([{ serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0 }]);
        }
      } catch (error) {
        console.error("Error loading appointment charges:", error);
        // Fallback to just consultation fee
        const consultationFee = appointment?.consultation_fee || 0;
        if (consultationFee > 0) {
          const consultationService = services.find(
            (s) =>
              s.service_type === "Consultation" ||
              s.name?.toLowerCase().includes("consultation")
          );

          setLineItems([
            {
              serviceId: consultationService?.id || "",
              description: `Consultation with ${
                appointment.doctors?.name || "Doctor"
              }`,
              quantity: 1,
              unitPrice: consultationFee,
              amount: consultationFee,
            },
          ]);
        }
      }
    }
  };

  const handleLineItemChange = (index, field, value) => {
    const updatedItems = [...lineItems];
    updatedItems[index][field] = value;

    // Auto-calculate amount when quantity or unit price changes
    if (field === "quantity" || field === "unitPrice") {
      const quantity = parseFloat(updatedItems[index].quantity) || 0;
      const unitPrice = parseFloat(updatedItems[index].unitPrice) || 0;
      updatedItems[index].amount = quantity * unitPrice;
    }

    // Auto-fill description and price when service is selected
    if (field === "serviceId" && value) {
      const service = services.find((s) => s.id === value);
      if (service) {
        updatedItems[index].description = service.name;
        updatedItems[index].unitPrice = service.fee;
        updatedItems[index].amount = updatedItems[index].quantity * service.fee;
      }
    }

    setLineItems(updatedItems);
  };

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0 },
    ]);
  };

  const removeLineItem = (index) => {
    if (lineItems.length > 1) {
      const updatedItems = lineItems.filter((_, i) => i !== index);
      setLineItems(updatedItems);
    }
  };

  const determineStatus = () => {
    const total = calculations.total;
    const paid = parseFloat(formData.paidAmount) || 0;

    if (paid === 0) return "Pending";
    if (paid >= total) return "Paid";
    return "Partially Paid";
  };

  const validateForm = () => {
    if (!formData.appointmentId) {
      setError("Please select an appointment");
      return false;
    }

    if (!formData.dueDate) {
      setError("Please select a due date");
      return false;
    }

    // Check if at least one line item has a description
    const hasValidItem = lineItems.some((item) => item.description.trim());
    if (!hasValidItem) {
      setError("Please add at least one line item with a description");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Get patient_id and doctor_id from selected appointment
      const patient_id = selectedAppointment?.patient_id;
      const doctor_id = selectedAppointment?.doctor_id;

      if (!patient_id) {
        setError("Invalid appointment: missing patient information");
        setLoading(false);
        return;
      }

      // Prepare invoice data
      const invoiceData = {
        invoice_number: formData.invoiceNumber,
        patient_id: patient_id,
        doctor_id: doctor_id,
        invoice_date: formData.invoiceDate,
        due_date: formData.dueDate,
        subtotal: calculations.subtotal,
        tax_rate: parseFloat(formData.taxRate) || 0,
        tax_amount: calculations.taxAmount,
        discount: parseFloat(formData.discount) || 0,
        total: calculations.total,
        paid_amount: parseFloat(formData.paidAmount) || 0,
        outstanding: calculations.outstanding,
        status: determineStatus(),
        payment_method: formData.paymentMethod,
        notes: formData.notes,
      };

      // Prepare line items (filter out empty ones)
      const validLineItems = lineItems
        .filter((item) => item.description.trim())
        .map((item) => ({
          service_id: item.serviceId || null,
          charge_id: item.charge_id || null,
          appointment_id: item.appointment_id || null,
          description: item.description,
          quantity: parseInt(item.quantity) || 1,
          unit_price: parseFloat(item.unitPrice) || 0,
          amount: parseFloat(item.amount) || 0,
        }));

      // Create invoice with items
      await db.invoices.create(invoiceData, validLineItems);

      // Update payment status for linked appointments and charges
      for (const item of lineItems.filter((item) => item.description.trim())) {
        // Update appointment payment status if applicable
        if (item.appointment_id) {
          await db.appointments.update(item.appointment_id, {
            payment_status: "Paid",
            paid_amount: parseFloat(item.unitPrice) || 0,
            payment_method: formData.paymentMethod,
            payment_date: new Date().toISOString(),
          });
        }

        // Update charge payment status if applicable
        if (item.charge_id) {
          await db.patientCharges.update(item.charge_id, {
            payment_status: "Paid",
            paid_amount: parseFloat(item.amount) || 0,
            outstanding_amount: 0,
            payment_method: formData.paymentMethod,
            payment_date: new Date().toISOString(),
          });
        }
      }

      setSuccess("Invoice created successfully!");

      // Call success callback to refresh list
      if (onSuccess) {
        onSuccess();
      }

      // Close modal after a short delay
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Error creating invoice:", error);
      setError("Failed to create invoice. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      appointmentId: "",
      invoiceNumber: "",
      invoiceDate: new Date().toISOString().split("T")[0],
      dueDate: "",
      taxRate: 0,
      discount: 0,
      paidAmount: 0,
      paymentMethod: "Cash",
      notes: "",
    });
    setLineItems([
      { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0 },
    ]);
    setSelectedAppointment(null);
    setError("");
    setSuccess("");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Invoice"
      size="2xl"
      closeOnBackdropClick={false}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Error/Success Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          {/* Basic Information - 2 Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Appointment Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Appointment <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                options={appointments.map((apt) => ({
                  ...apt,
                  displayName: `${apt.patients?.name} - ${
                    apt.doctors?.name
                  } (${new Date(apt.appointment_date).toLocaleDateString()})`,
                  secondaryText: apt.patients?.mr_number,
                }))}
                value={formData.appointmentId}
                onChange={(value) => handleFormChange("appointmentId", value)}
                placeholder="Select Appointment"
                searchPlaceholder="Search appointments..."
                displayKey="displayName"
                valueKey="id"
                secondaryKey="secondaryText"
                required={true}
              />
              {selectedAppointment && (
                <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs text-slate-600">
                    <div>
                      <strong>Patient:</strong>{" "}
                      {selectedAppointment.patients?.name}
                    </div>
                    <div>
                      <strong>Doctor:</strong>{" "}
                      {selectedAppointment.doctors?.name}
                    </div>
                    <div>
                      <strong>Date:</strong>{" "}
                      {new Date(
                        selectedAppointment.appointment_date
                      ).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Invoice Number */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Invoice Number
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) =>
                  handleFormChange("invoiceNumber", e.target.value)
                }
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                readOnly
              />
            </div>

            {/* Invoice Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Invoice Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.invoiceDate}
                onChange={(e) =>
                  handleFormChange("invoiceDate", e.target.value)
                }
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleFormChange("dueDate", e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Line Items Section */}
          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Line Items
              </h3>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                      Service
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                      Description
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 uppercase w-20">
                      Qty
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 uppercase w-28">
                      Unit Price
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 uppercase w-28">
                      Amount
                    </th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-600 uppercase w-16">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lineItems.map((item, index) => (
                    <tr key={index}>
                      <td className="px-3 py-3">
                        <select
                          value={item.serviceId}
                          onChange={(e) =>
                            handleLineItemChange(
                              index,
                              "serviceId",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                        >
                          <option value="">Select Service</option>
                          {services.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            handleLineItemChange(
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Description"
                          className="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            handleLineItemChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                          min="1"
                          className="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleLineItemChange(
                              index,
                              "unitPrice",
                              e.target.value
                            )
                          }
                          min="0"
                          step="0.01"
                          className="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="px-2 py-1.5 bg-slate-50 rounded text-sm font-medium text-slate-900">
                          Rs {parseFloat(item.amount || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeLineItem(index)}
                          disabled={lineItems.length === 1}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Calculations and Payment - 2 Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-6">
            {/* Left Column - Tax and Discount */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={formData.taxRate}
                  onChange={(e) => handleFormChange("taxRate", e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Discount (Rs)
                </label>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => handleFormChange("discount", e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) =>
                    handleFormChange("paymentMethod", e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Paid Amount (Rs)
                </label>
                <input
                  type="number"
                  value={formData.paidAmount}
                  onChange={(e) =>
                    handleFormChange("paidAmount", e.target.value)
                  }
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            {/* Right Column - Summary */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 space-y-3">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                Invoice Summary
              </h3>

              <div className="flex justify-between items-center py-2 border-b border-slate-200">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-semibold text-slate-900">
                  Rs {calculations.subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-slate-200">
                <span className="text-slate-600">
                  Tax ({formData.taxRate}%):
                </span>
                <span className="font-semibold text-slate-900">
                  Rs {calculations.taxAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-slate-200">
                <span className="text-slate-600">Discount:</span>
                <span className="font-semibold text-red-600">
                  - Rs {parseFloat(formData.discount || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-t-2 border-slate-300 mt-2">
                <span className="text-lg font-bold text-slate-900">Total:</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Rs {calculations.total.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-t border-slate-200">
                <span className="text-slate-600">Paid:</span>
                <span className="font-semibold text-green-600">
                  Rs {parseFloat(formData.paidAmount || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-slate-600">Outstanding:</span>
                <span
                  className={`font-semibold ${
                    calculations.outstanding > 0
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  Rs {calculations.outstanding.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Status:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      determineStatus() === "Paid"
                        ? "bg-green-100 text-green-800"
                        : determineStatus() === "Partially Paid"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {determineStatus()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleFormChange("notes", e.target.value)}
              rows="3"
              placeholder="Add any additional notes or comments..."
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Create Invoice
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
