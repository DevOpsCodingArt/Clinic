"use client";

import { useState, useEffect } from "react";
import { Drawer, useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { DollarSign, Save } from "lucide-react";

export default function AddPaymentModal({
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
  const [formData, setFormData] = useState({
    payment_amount: "",
    payment_method: "Cash",
    payment_date: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadInvoiceData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          payment_amount: "",
          payment_method: "Cash",
          payment_date: new Date().toISOString().split("T")[0],
        });
        setInvoice(null);
        setError("");
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadInvoiceData = async () => {
    try {
      setLoadingData(true);
      const invoiceData = await db.invoices.getById(invoiceId);
      setInvoice(invoiceData);

      // Pre-fill with outstanding amount
      const outstanding = parseFloat(invoiceData.outstanding || 0);
      setFormData((prev) => ({
        ...prev,
        payment_amount: outstanding > 0 ? outstanding : "",
      }));
    } catch (err) {
      logger.error("Error loading invoice in payment modal", err);
      setError("Failed to load invoice data");
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const validateForm = () => {
    if (!formData.payment_amount || parseFloat(formData.payment_amount) <= 0) {
      setError("Payment amount is required and must be greater than 0");
      return false;
    }
    const paymentAmount = parseFloat(formData.payment_amount);
    const outstanding = parseFloat(invoice?.outstanding || 0);

    if (paymentAmount > outstanding) {
      setError(
        `Payment amount cannot exceed outstanding amount (Rs ${outstanding.toLocaleString()})`
      );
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

      const paymentAmount = parseFloat(formData.payment_amount);
      const currentPaid = parseFloat(invoice.paid_amount || 0);
      const total = parseFloat(invoice.total || 0);
      const newPaidAmount = currentPaid + paymentAmount;
      const newOutstanding = total - newPaidAmount;

      // Determine new status
      let newStatus = invoice.status;
      if (newOutstanding <= 0) {
        newStatus = "Paid";
      } else if (newPaidAmount > 0) {
        newStatus = "Partially Paid";
      }

      await db.invoices.update(invoiceId, {
        paid_amount: newPaidAmount,
        outstanding: newOutstanding,
        status: newStatus,
        payment_method: formData.payment_method,
      });

      toast.success("Payment added successfully!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      logger.error("Error adding payment to invoice", err);
      toast.error("Failed to add payment. Please try again.");
      setError("Failed to add payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Add Payment"
      size="xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Invoice Summary Section */}
          {invoice && (
            <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 border border-blue-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800">Invoice Details</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-3 border border-blue-200">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Invoice #
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {invoice.invoice_number}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-blue-200">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Patient
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {invoice.patients?.name}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-blue-200">
                  <span className="text-xs text-slate-600 font-semibold uppercase">
                    Total
                  </span>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    PKR {parseFloat(invoice.total || 0).toLocaleString()}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <span className="text-xs text-green-600 font-semibold uppercase">
                    Paid
                  </span>
                  <div className="text-lg font-bold text-green-600 mt-1">
                    PKR {parseFloat(invoice.paid_amount || 0).toLocaleString()}
                  </div>
                </div>

                <div className="col-span-2 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-3 border border-red-200">
                  <span className="text-xs text-red-600 font-semibold uppercase">
                    Outstanding
                  </span>
                  <div className="text-2xl font-bold text-red-600 mt-1">
                    PKR {parseFloat(invoice.outstanding || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Details Section */}
          <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 border border-purple-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-600 rounded-lg shadow-sm">
                <Save className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Payment Information</h3>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Payment Amount (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="payment_amount"
                value={formData.payment_amount}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-white hover:border-purple-400 shadow-sm"
                placeholder="0.00"
                min="0"
                step="0.01"
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Payment Method
                </label>
                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-white hover:border-purple-400"
                  disabled={loading}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Check">Check</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Payment Date
                </label>
                <input
                  type="date"
                  name="payment_date"
                  value={formData.payment_date}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-white hover:border-purple-400"
                  disabled={loading}
                />
              </div>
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white rounded-lg hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Add Payment</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
