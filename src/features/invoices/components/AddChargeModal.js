"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db, supabase } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { Plus, Save, FileText } from "lucide-react";

export default function AddChargeModal({
  isOpen,
  onClose,
  onSuccess,
  invoiceId,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [invoice, setInvoice] = useState(null);
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    service_id: "",
    description: "",
    quantity: 1,
    unit_price: 0,
    amount: 0,
  });

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          service_id: "",
          description: "",
          quantity: 1,
          unit_price: 0,
          amount: 0,
        });
        setInvoice(null);
        setError("");
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadData = async () => {
    try {
      setLoadingData(true);
      const [invoiceData, servicesResponse] = await Promise.all([
        db.invoices.getById(invoiceId),
        db.services.getAll(),
      ]);
      setInvoice(invoiceData);
      // Extract data array from services response
      const servicesData = servicesResponse?.data || [];
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (err) {
      logger.error("Error loading data in add charge modal", err);
      setError("Failed to load data");
      setServices([]); // Set empty array on error
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // If service is selected, auto-fill description and unit price
    if (name === "service_id" && value) {
      const service = services.find((s) => s.id === value);
      if (service) {
        newFormData.description = service.name;
        newFormData.unit_price = service.fee || 0;
        newFormData.amount = newFormData.quantity * (service.fee || 0);
      }
    }

    // Recalculate amount when quantity or unit price changes
    if (name === "quantity" || name === "unit_price") {
      const quantity =
        name === "quantity"
          ? parseFloat(value)
          : parseFloat(newFormData.quantity);
      const unitPrice =
        name === "unit_price"
          ? parseFloat(value)
          : parseFloat(newFormData.unit_price);
      newFormData.amount = quantity * unitPrice;
    }

    setFormData(newFormData);
    setError("");
  };

  const validateForm = () => {
    if (!formData.description?.trim()) {
      setError("Description is required");
      return false;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setError("Quantity must be greater than 0");
      return false;
    }
    if (!formData.unit_price || parseFloat(formData.unit_price) < 0) {
      setError("Unit price must be 0 or greater");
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

      const chargeAmount = parseFloat(formData.amount);

      // Create new invoice item
      const newItem = {
        invoice_id: invoiceId,
        service_id: formData.service_id || null,
        description: formData.description,
        quantity: parseInt(formData.quantity),
        unit_price: parseFloat(formData.unit_price),
        amount: chargeAmount,
      };

      // Insert the new item directly into invoice_items table
      const { error: itemError } = await supabase
        .from("invoice_items")
        .insert([newItem]);

      if (itemError) throw itemError;

      // Update invoice totals
      const currentSubtotal = parseFloat(invoice.subtotal || 0);
      const newSubtotal = currentSubtotal + chargeAmount;
      const taxRate = parseFloat(invoice.tax_rate || 0);
      const taxAmount = newSubtotal * (taxRate / 100);
      const discount = parseFloat(invoice.discount || 0);
      const newTotal = newSubtotal + taxAmount - discount;
      const paidAmount = parseFloat(invoice.paid_amount || 0);
      const newOutstanding = newTotal - paidAmount;

      // Determine status
      let newStatus = "Pending";
      if (paidAmount >= newTotal) {
        newStatus = "Paid";
      } else if (paidAmount > 0) {
        newStatus = "Partially Paid";
      }

      await db.invoices.update(invoiceId, {
        subtotal: newSubtotal,
        tax_amount: taxAmount,
        total: newTotal,
        outstanding: newOutstanding,
        status: newStatus,
      });

      toast.success("Charge added successfully!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      logger.error("Error adding charge to invoice", err);
      toast.error("Failed to add charge. Please try again.");
      setError("Failed to add charge. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Add Charge to Invoice"
      size="xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Invoice Summary */}
          {invoice && (
            <div className="bg-gradient-to-br from-secondary/5 via-primary/5 to-secondary/5 border border-secondary/20 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-secondary rounded-lg shadow-sm">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Invoice Details</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-3 border border-secondary/20">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Invoice #
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {invoice.invoice_number}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-secondary/20">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Patient
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {invoice.patients?.name}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-secondary/20">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Current Total
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    PKR {parseFloat(invoice.total || 0).toLocaleString()}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-red-200">
                  <span className="text-xs text-red-600 font-semibold uppercase">
                    Outstanding
                  </span>
                  <div className="text-lg font-bold text-red-600 mt-1">
                    PKR {parseFloat(invoice.outstanding || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Charge Details Section */}
          <div className="bg-gradient-to-br from-accent/5 via-accent/5 to-accent/5 border border-accent/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent rounded-lg shadow-sm">
                <Save className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Charge Information</h3>
            </div>

            {/* Service Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Service (Optional)
              </label>
              <select
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                disabled={loading}
              >
                <option value="">
                  Select a service or enter custom description
                </option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} - PKR{" "}
                    {parseFloat(service.fee || 0).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent shadow-sm"
                placeholder="Describe the charge"
                disabled={loading}
              />
            </div>

            {/* Quantity and Unit Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  placeholder="1"
                  min="1"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Unit Price (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="unit_price"
                  value={formData.unit_price}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-accent/30 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-white hover:border-accent"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Amount Display */}
          <div className="bg-gradient-to-r from-secondary/10 to-secondary/10 border border-secondary rounded-xl p-5 shadow-md">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-slate-800">
                Total Amount:
              </span>
              <span className="text-3xl font-bold bg-gradient-to-r from-secondary to-secondary bg-clip-text text-transparent">
                PKR {parseFloat(formData.amount || 0).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-secondary via-primary to-secondary text-white rounded-lg hover:from-secondary-dark hover:via-primary-dark hover:to-secondary-dark transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Adding Charge...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Add Charge</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
