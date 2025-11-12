'use client';

import { useState, useEffect } from 'react';
import { Modal, useToast } from '@/shared/components/ui';
import { db, supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { Plus, Save } from 'lucide-react';

export default function AddChargeModal({ isOpen, onClose, onSuccess, invoiceId }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    service_id: '',
    description: '',
    quantity: 1,
    unit_price: 0,
    amount: 0
  });

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          service_id: '',
          description: '',
          quantity: 1,
          unit_price: 0,
          amount: 0
        });
        setInvoice(null);
        setError('');
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadData = async () => {
    try {
      setLoadingData(true);
      const [invoiceData, servicesResponse] = await Promise.all([
        db.invoices.getById(invoiceId),
        db.services.getAll()
      ]);
      setInvoice(invoiceData);
      // Extract data array from services response
      const servicesData = servicesResponse?.data || [];
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (err) {
      logger.error('Error loading data in add charge modal', err);
      setError('Failed to load data');
      setServices([]); // Set empty array on error
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // If service is selected, auto-fill description and unit price
    if (name === 'service_id' && value) {
      const service = services.find(s => s.id === value);
      if (service) {
        newFormData.description = service.name;
        newFormData.unit_price = service.fee || 0;
        newFormData.amount = newFormData.quantity * (service.fee || 0);
      }
    }

    // Recalculate amount when quantity or unit price changes
    if (name === 'quantity' || name === 'unit_price') {
      const quantity = name === 'quantity' ? parseFloat(value) : parseFloat(newFormData.quantity);
      const unitPrice = name === 'unit_price' ? parseFloat(value) : parseFloat(newFormData.unit_price);
      newFormData.amount = quantity * unitPrice;
    }

    setFormData(newFormData);
    setError('');
  };

  const validateForm = () => {
    if (!formData.description?.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setError('Quantity must be greater than 0');
      return false;
    }
    if (!formData.unit_price || parseFloat(formData.unit_price) < 0) {
      setError('Unit price must be 0 or greater');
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

      const chargeAmount = parseFloat(formData.amount);

      // Create new invoice item
      const newItem = {
        invoice_id: invoiceId,
        service_id: formData.service_id || null,
        description: formData.description,
        quantity: parseInt(formData.quantity),
        unit_price: parseFloat(formData.unit_price),
        amount: chargeAmount
      };

      // Insert the new item directly into invoice_items table
      const { error: itemError } = await supabase
        .from('invoice_items')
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
      let newStatus = 'Pending';
      if (paidAmount >= newTotal) {
        newStatus = 'Paid';
      } else if (paidAmount > 0) {
        newStatus = 'Partially Paid';
      }

      await db.invoices.update(invoiceId, {
        subtotal: newSubtotal,
        tax_amount: taxAmount,
        total: newTotal,
        outstanding: newOutstanding,
        status: newStatus
      });

      toast.success('Charge added successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      logger.error('Error adding charge to invoice', err);
      toast.error('Failed to add charge. Please try again.');
      setError('Failed to add charge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Charge to Invoice"
      size="lg"
      closeOnBackdropClick={!loading && !loadingData}
    >
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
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
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-4">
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
                  <span className="text-slate-600">Current Total:</span>
                  <span className="ml-2 font-medium">Rs {parseFloat(invoice.total || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-600">Outstanding:</span>
                  <span className="ml-2 font-medium text-red-600">Rs {parseFloat(invoice.outstanding || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Service Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service (Optional)
            </label>
            <select
              name="service_id"
              value={formData.service_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            >
              <option value="">Select a service or enter custom description</option>
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.name} - Rs {parseFloat(service.fee || 0).toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              placeholder="Charge description"
              disabled={loading}
            />
          </div>

          {/* Quantity and Unit Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                placeholder="1"
                min="1"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Unit Price (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="unit_price"
                value={formData.unit_price}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                placeholder="0.00"
                min="0"
                step="0.01"
                disabled={loading}
              />
            </div>
          </div>

          {/* Amount Display */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-700">Total Amount:</span>
              <span className="text-2xl font-bold text-green-600">
                Rs {parseFloat(formData.amount || 0).toLocaleString()}
              </span>
            </div>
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-cyan-700 text-white rounded-lg hover:from-cyan-700 hover:to-cyan-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Adding...</span>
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
    </Modal>
  );
}
