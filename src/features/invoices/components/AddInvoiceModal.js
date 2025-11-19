"use client";

import { useState, useEffect, useRef } from "react";
import { Drawer } from "@/shared/components/ui";
import { SearchableSelect, useToast } from "@/shared/components/ui";
import { db, supabase } from "@/lib/supabase";
import { Plus, Trash2, FileText, Save } from "lucide-react";

export default function AddInvoiceModal({ isOpen, onClose, onSuccess }) {
  const toast = useToast();
  const isCalculating = useRef(false);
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
    { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0, paidAmount: 0 },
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
  }, [lineItems, formData.taxRate, formData.discount]);

  const loadInitialData = async () => {
    try {
      setLoadingData(true);
      const [appointmentsResponse, servicesResponse] = await Promise.all([
        db.appointments.getAll(),
        db.services.getAll({ status: "Active" }),
      ]);
      // Extract data array from responses (getAll returns {data, count, page...})
      let appointmentsData = appointmentsResponse?.data || [];
      // Only allow Scheduled and Completed appointments in the selector
      appointmentsData = appointmentsData.filter(
        (a) => a.status === "Scheduled" || a.status === "Completed"
      );
      const servicesData = servicesResponse?.data || [];
      // Prefetch invoice_items to mark already-invoiced appointments as disabled
      try {
        const aptIds = appointmentsData.map((a) => a.id).filter(Boolean);
        if (aptIds.length > 0) {
          // Get invoice_items for these appointments (we need invoice_id)
          const { data: invoicedItems } = await supabase
            .from("invoice_items")
            .select("appointment_id,invoice_id")
            .in("appointment_id", aptIds);

          const invoiceIds = Array.from(
            new Set(
              (invoicedItems || []).map((i) => i.invoice_id).filter(Boolean)
            )
          );

          // Fetch invoice numbers for those invoice ids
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

          // Map appointment_id -> invoice_number (if any)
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
        // Non-fatal: if this fails, continue without marking disabled
        console.warn("Failed to prefetch invoiced appointment ids", e);
      }
      // Ensure data is always an array
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (error) {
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
    if (isCalculating.current) return;
    isCalculating.current = true;

    // Calculate subtotal from line items
    const subtotal = lineItems.reduce(
      (sum, item) => sum + (parseFloat(item.amount) || 0),
      0
    );

    // Calculate total paid amount from all line items
    const totalPaidFromItems = lineItems.reduce(
      (sum, item) => sum + (parseFloat(item.paidAmount) || 0),
      0
    );

    // Calculate tax
    const taxRate = parseFloat(formData.taxRate) || 0;
    const taxAmount = (subtotal * taxRate) / 100;

    // Calculate total
    const discount = parseFloat(formData.discount) || 0;
    const total = subtotal + taxAmount - discount;

    // Auto-update the paid amount field with total from line items
    const currentPaid = parseFloat(formData.paidAmount) || 0;
    if (Math.abs(totalPaidFromItems - currentPaid) > 0.01) {
      setFormData((prev) => ({
        ...prev,
        paidAmount: totalPaidFromItems,
      }));
    }

    // Calculate outstanding
    const paidAmount = totalPaidFromItems;
    const outstanding = total - paidAmount;

    setCalculations({
      subtotal,
      taxAmount,
      total,
      outstanding,
    });

    isCalculating.current = false;
  };

  const handleFormChange = async (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // When appointment is selected, load appointment details and charges
    if (field === "appointmentId" && value) {
      const appointment = appointments.find((apt) => apt.id === value);
      // Guard: if appointment is marked disabled, do not proceed
      if (appointment?.disabled) {
        const msg = `This appointment already has an invoice.`;
        if (toast?.error) toast.error(msg);
        else setError(msg);
        // Revert selection in form state
        setFormData((prev) => ({ ...prev, appointmentId: "" }));
        setSelectedAppointment(null);
        return;
      }
      setSelectedAppointment(appointment);

      try {
        // Fetch unpaid charges for this appointment
        const allCharges = await db.patientCharges.getAll({
          patient_id: appointment?.patient_id,
        });

        // Filter charges for this specific appointment that are unpaid
        const appointmentCharges = (allCharges || []).filter(
          (charge) =>
            charge.appointment_id === value && charge.outstanding_amount > 0
        );

        const lineItemsArray = [];

        // Add unpaid charges from this appointment
        appointmentCharges.forEach((charge) => {
          lineItemsArray.push({
            charge_id: charge.id, // Track the charge ID for later updates
            serviceId: charge.service_id || "",
            description: charge.description || "Service",
            quantity: charge.quantity || 1,
            unitPrice: charge.unit_price || 0,
            amount: charge.total_amount || 0,
            paidAmount: charge.paid_amount || 0, // Show already paid amount for this service
          });
        });

        // Always add consultation fee (show full amount, not just outstanding)
        const consultationFee = appointment?.consultation_fee || 0;
        const appointmentPaid = appointment?.paid_amount || 0;
        const consultationOutstanding = consultationFee - appointmentPaid;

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
            description: `Consultation Fee - ${
              appointment.doctors?.name || "Doctor"
            }`,
            quantity: 1,
            unitPrice: consultationFee, // Show FULL fee
            amount: consultationFee, // Show FULL amount
            paidAmount: appointmentPaid, // Show already paid amount for consultation
          });
        }

        // Set the paid amount to what has already been paid for this appointment
        setFormData((prev) => ({
          ...prev,
          paidAmount: appointmentPaid,
        }));

        if (lineItemsArray.length > 0) {
          setLineItems(lineItemsArray);
        } else {
          // Reset to empty line item
          setLineItems([
            {
              serviceId: "",
              description: "",
              quantity: 1,
              unitPrice: 0,
              amount: 0,
              paidAmount: 0,
            },
          ]);
        }
      } catch (error) {
        // Fallback to just consultation fee on error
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
              paidAmount: 0,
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
      { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0, paidAmount: 0 },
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

      // Enforce: only one invoice per appointment
      if (selectedAppointment?.id || formData.appointmentId) {
        const aptId = selectedAppointment?.id || formData.appointmentId;
        const { data: existingItem, error: existingErr } = await supabase
          .from("invoice_items")
          .select("invoice_id")
          .eq("appointment_id", aptId)
          .limit(1)
          .maybeSingle();

        if (existingErr) {
          // Continue on error checking for duplicates
        }

        if (existingItem && existingItem.invoice_id) {
          const { data: inv, error: invErr } = await supabase
            .from("invoices")
            .select("invoice_number")
            .eq("id", existingItem.invoice_id)
            .single();

          const invNum = inv?.invoice_number || existingItem.invoice_id;
          setError(
            `An invoice already exists for this appointment (Invoice #${invNum}).`
          );
          setLoading(false);
          return;
        }
      }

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

      toast.success("Invoice created successfully!");

      // Call success callback to refresh list
      if (onSuccess) {
        onSuccess();
      }

      // Close modal
      onClose();
    } catch (error) {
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
      { serviceId: "", description: "", quantity: 1, unitPrice: 0, amount: 0, paidAmount: 0 },
    ]);
    setSelectedAppointment(null);
    setError("");
    setSuccess("");
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Invoice"
      size="xl"
      closeOnBackdropClick={true}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
            <div className="bg-secondary/5 border border-secondary/20 text-secondary-dark px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          {/* Basic Information - Modern Section */}
          <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary rounded-lg shadow-sm">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Invoice Information</h3>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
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
                <div className="mt-3 p-3 bg-primary/10 rounded-lg border border-primary/30">
                  <div className="text-sm text-slate-700">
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Invoice Number */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Invoice #
                </label>
                <input
                  type="text"
                  value={formData.invoiceNumber}
                  onChange={(e) =>
                    handleFormChange("invoiceNumber", e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg bg-primary/5 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all font-semibold"
                  readOnly
                />
              </div>

              {/* Invoice Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Invoice Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) =>
                    handleFormChange("invoiceDate", e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all hover:border-primary"
                  required
                />
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Due Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleFormChange("dueDate", e.target.value)}
                  className="w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all hover:border-primary"
                  required
                />
              </div>
            </div>
          </div>

          {/* Line Items Section - Modern Design */}
          <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary rounded-lg shadow-sm">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Line Items</h3>
              </div>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-secondary to-secondary text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all shadow-md hover:shadow-lg text-sm font-semibold transform hover:scale-[1.02]"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary/10 border-b border-primary/30">
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-bold text-primary-dark uppercase">
                      Service
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-bold text-primary-dark uppercase">
                      Description
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-bold text-primary-dark uppercase w-20">
                      Qty
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-bold text-primary-dark uppercase w-28">
                      Unit Price
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-bold text-primary-dark uppercase w-28">
                      Paid
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-bold text-primary-dark uppercase w-16">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/20">
                  {lineItems.map((item, index) => (
                    <tr
                      key={index}
                      className="hover:bg-primary/5 transition-colors"
                    >
                      <td className="px-3 py-3">
                        <SearchableSelect
                          value={item.serviceId}
                          onChange={(value) =>
                            handleLineItemChange(index, "serviceId", value)
                          }
                          options={services.map((service) => ({
                            value: service.id,
                            label: service.name,
                          }))}
                          placeholder="Select Service"
                          className="w-full"
                        />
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
                          className="w-full px-2 py-1.5 border border-primary/30 rounded focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm hover:border-primary"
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
                          className="w-full px-2 py-1.5 border border-primary/30 rounded focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm hover:border-primary"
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
                          className="w-full px-2 py-1.5 border border-primary/30 rounded focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm hover:border-primary"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          value={item.paidAmount}
                          onChange={(e) =>
                            handleLineItemChange(
                              index,
                              "paidAmount",
                              e.target.value
                            )
                          }
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          className="w-full px-2 py-1.5 border border-primary/30 rounded focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm hover:border-primary"
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeLineItem(index)}
                          disabled={lineItems.length === 1}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110"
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

          {/* Payment Section - Modern */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column - Payment Details */}
            <div className="bg-gradient-to-br from-accent/5 via-accent/5 to-accent/5 border border-accent/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-accent rounded-lg shadow-sm">
                  <Save className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Payment Details</h3>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={formData.taxRate}
                  onChange={(e) => handleFormChange("taxRate", e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all hover:border-accent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Discount (PKR)
                </label>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => handleFormChange("discount", e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all hover:border-accent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) =>
                    handleFormChange("paymentMethod", e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Paid Amount (PKR) <span className="text-xs text-slate-500">(Auto-calculated)</span>
                </label>
                <input
                  type="number"
                  value={formData.paidAmount}
                  readOnly
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg bg-slate-50 text-slate-700 font-semibold cursor-not-allowed"
                />
              </div>
            </div>

            {/* Right Column - Summary */}
            <div className="bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5 border border-primary/20 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary rounded-lg shadow-sm">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Summary</h3>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-primary/30">
                <span className="text-slate-700 font-medium">Subtotal:</span>
                <span className="font-bold text-slate-900">
                  PKR {calculations.subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-primary/30">
                <span className="text-slate-700 font-medium">
                  Tax ({formData.taxRate}%):
                </span>
                <span className="font-bold text-slate-900">
                  PKR {calculations.taxAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-primary/30">
                <span className="text-slate-700 font-medium">Discount:</span>
                <span className="font-bold text-red-600">
                  - PKR {parseFloat(formData.discount || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-primary/30">
                <span className="text-slate-700 font-medium">Paid:</span>
                <span className="font-bold text-secondary">
                  PKR {parseFloat(formData.paidAmount || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-t-2 border-primary mt-2 bg-gradient-to-r from-primary/10 to-primary/10 p-3 rounded-lg">
                <span className="text-lg font-bold text-slate-900">Total:</span>
                <span
                  className={`text-2xl font-bold ${
                    calculations.outstanding > 0
                      ? "text-red-600"
                      : "text-secondary"
                  }`}
                >
                  PKR {calculations.outstanding.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-primary/30">
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium">Status:</span>
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                      determineStatus() === "Paid"
                        ? "bg-secondary/20 text-secondary-dark"
                        : determineStatus() === "Partially Paid"
                        ? "bg-accent/20 text-accent-dark"
                        : "bg-red-200 text-red-900"
                    }`}
                  >
                    {determineStatus()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes Section */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Notes & Comments
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleFormChange("notes", e.target.value)}
              rows="3"
              placeholder="Add any additional notes or comments..."
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent outline-none transition-all resize-none hover:border-slate-400"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-all font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Creating Invoice...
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
    </Drawer>
  );
}
