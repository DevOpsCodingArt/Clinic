"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import {
  FileText,
  User,
  Calendar,
  CreditCard,
  Package,
  DollarSign,
  Stethoscope,
} from "lucide-react";
import { logger } from "@/lib/logger";

export default function ViewInvoiceModal({ isOpen, onClose, invoiceId }) {
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadInvoice();
    } else if (!isOpen) {
      setTimeout(() => {
        setInvoice(null);
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadInvoice = async () => {
    try {
      setLoading(true);
      const invoiceData = await db.invoices.getById(invoiceId);
      setInvoice(invoiceData);
    } catch (err) {
      logger.error("Error loading invoice in view modal", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const statusLower = (status || "").toLowerCase();
    if (statusLower === "paid")
      return "bg-green-100 text-green-700 border-green-200";
    if (statusLower === "partially paid")
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    return "bg-red-100 text-red-700 border-red-200";
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="2xl"
      closeOnBackdropClick={!loading}
    >
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
        </div>
      ) : invoice ? (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                Invoice Details
              </h2>
              <p className="text-xs text-slate-600">
                Complete invoice information
              </p>
            </div>
            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                invoice.status
              )}`}
            >
              {invoice.status || "Pending"}
            </div>
          </div>

          {/* Invoice Number and Date */}
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-medium text-slate-600 mb-0.5">
                  Invoice Number
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {invoice.invoice_number}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-600 mb-0.5">
                  Invoice Date
                </div>
                <div className="text-sm font-bold text-slate-900 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                  {formatDate(invoice.invoice_date)}
                </div>
              </div>
            </div>
          </div>

          {/* Patient and Doctor Info */}
          <div className="grid grid-cols-2 gap-3">
            {/* Patient Info */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <User className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Patient Information
                </h3>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Name:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">MR Number:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.mr_number || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Phone:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.phone || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Email:</span>
                  <span className="font-medium text-slate-900 truncate">
                    {invoice.patients?.email || "N/A"}
                  </span>
                </div>
                {invoice.patients?.address && (
                  <div className="pt-1.5 border-t border-slate-200">
                    <span className="text-slate-600">Address:</span>
                    <p className="font-medium text-slate-900 mt-0.5">
                      {invoice.patients.address}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Doctor Info */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Stethoscope className="w-4 h-4 text-purple-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Doctor Information
                </h3>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Name:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.doctors?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Specialization:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.doctors?.specialization || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Items */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Package className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-slate-900">Invoice Items</h3>
              <span className="ml-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                {invoice.invoice_items?.length || 0} items
              </span>
            </div>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                  <tr>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-slate-700">
                      #
                    </th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-slate-700">
                      Description
                    </th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-slate-700">
                      Qty
                    </th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-slate-700">
                      Unit Price
                    </th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-slate-700">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.invoice_items && invoice.invoice_items.length > 0 ? (
                    invoice.invoice_items.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-200 hover:bg-slate-50"
                      >
                        <td className="py-2 px-3 text-xs text-slate-600">
                          {index + 1}
                        </td>
                        <td className="py-2 px-3 text-xs font-medium text-slate-900">
                          {item.description}
                        </td>
                        <td className="py-2 px-3 text-xs text-center text-slate-600">
                          {item.quantity}
                        </td>
                        <td className="py-2 px-3 text-xs text-right text-slate-600">
                          Rs {parseFloat(item.unit_price || 0).toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-xs text-right font-semibold text-slate-900">
                          Rs {parseFloat(item.amount || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-6 text-center text-slate-500 text-xs"
                      >
                        No items found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                Financial Summary
              </h3>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-medium text-slate-900">
                  Rs {parseFloat(invoice.subtotal || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">
                  Tax ({invoice.tax_rate || 0}%):
                </span>
                <span className="font-medium text-slate-900">
                  Rs {parseFloat(invoice.tax_amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Discount:</span>
                <span className="font-medium text-slate-900">
                  - Rs {parseFloat(invoice.discount || 0).toLocaleString()}
                </span>
              </div>
              <div className="border-t border-slate-300 pt-1.5 mt-1.5"></div>
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-900">Total:</span>
                <span className="text-cyan-600">
                  Rs {parseFloat(invoice.total || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-green-600 font-medium">Paid Amount:</span>
                <span className="font-semibold text-green-600">
                  Rs {parseFloat(invoice.paid_amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold bg-red-50 px-2 py-1.5 rounded-lg border border-red-200">
                <span className="text-red-700">Outstanding:</span>
                <span className="text-red-700">
                  Rs {parseFloat(invoice.outstanding || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2.5">
              <div className="text-xs font-semibold text-yellow-800 mb-1">
                Notes:
              </div>
              <div className="text-xs text-yellow-900">{invoice.notes}</div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-3 border-t border-slate-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-500">
          No invoice data available
        </div>
      )}
    </Modal>
  );
}
