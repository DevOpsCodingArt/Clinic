'use client';

import { useState, useEffect } from 'react';
import { Modal, useToast } from '@/shared/components/ui';
import { db } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { DollarSign, Save } from 'lucide-react';

export default function AddPaymentModal({ isOpen, onClose, onSuccess, invoiceId }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [formData, setFormData] = useState({
    payment_amount: '',
    payment_method: 'Cash',
    payment_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadInvoiceData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          payment_amount: '',
          payment_method: 'Cash',
          payment_date: new Date().toISOString().split('T')[0]
        });
        setInvoice(null);
        setError('');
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
      setFormData(prev => ({
        ...prev,
        payment_amount: outstanding > 0 ? outstanding : ''
      }));
    } catch (err) {
      logger.error('Error loading invoice in payment modal', err);
      setError('Failed to load invoice data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const validateForm = () => {
    if (!formData.payment_amount || parseFloat(formData.payment_amount) <= 0) {
      setError('Payment amount is required and must be greater than 0');
      return false;
    }
    const paymentAmount = parseFloat(formData.payment_amount);
    const outstanding = parseFloat(invoice?.outstanding || 0);

    if (paymentAmount > outstanding) {
      setError(`Payment amount cannot exceed outstanding amount (Rs ${outstanding.toLocaleString()})`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError('');

      const paymentAmount = parseFloat(formData.payment_amount);
      const currentPaid = parseFloat(invoice.paid_amount || 0);
      const total = parseFloat(invoice.total || 0);
      const newPaidAmount = currentPaid + paymentAmount;
      const newOutstanding = total - newPaidAmount;

      // Determine new status
      let newStatus = invoice.status;
      if (newOutstanding <= 0) {
        newStatus = 'Paid';
      } else if (newPaidAmount > 0) {
        newStatus = 'Partially Paid';
      }

      await db.invoices.update(invoiceId, {
        paid_amount: newPaidAmount,
        outstanding: newOutstanding,
        status: newStatus,
        payment_method: formData.payment_method
      });

      toast.success('Payment added successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      logger.error('Error adding payment to invoice', err);
      toast.error('Failed to add payment. Please try again.');
      setError('Failed to add payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Payment"
      size="lg"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Invoice Summary */}
          {invoice && (
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 mb-2">Invoice Details</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-600">Invoice #:</span>
                  <span className="ml-2 font-medium">{invoice.invoice_number}</span>
                </div>
                <div>
                  <span className="text-slate-600">Patient:</span>
                  <span className="ml-2 font-medium">{invoice.patients?.name}</span>
                </div>
                <div>
                  <span className="text-slate-600">Total:</span>
                  <span className="ml-2 font-medium">Rs {parseFloat(invoice.total || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-600">Paid:</span>
                  <span className="ml-2 font-medium text-green-600">Rs {parseFloat(invoice.paid_amount || 0).toLocaleString()}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-600">Outstanding:</span>
                  <span className="ml-2 font-bold text-red-600">Rs {parseFloat(invoice.outstanding || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payment Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Payment Amount (PKR) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="number"
                name="payment_amount"
                value={formData.payment_amount}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                placeholder="0.00"
                min="0"
                step="0.01"
                disabled={loading}
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              name="payment_method"
              value={formData.payment_method}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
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

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Payment Date
            </label>
            <input
              type="date"
              name="payment_date"
              value={formData.payment_date}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            />
          </div>

          {/* Action Buttons */}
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Processing...</span>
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
    </Modal>
  );
}
