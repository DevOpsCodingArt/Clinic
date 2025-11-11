'use client';

import { useState, useEffect } from 'react';
import { Modal, useToast } from '@/shared/components/ui';
import { SearchableSelect } from '@/shared/components/ui';
import { db } from '@/lib/supabase';
import { ShoppingCart, Package, DollarSign, Hash, Trash2, Plus } from 'lucide-react';

export default function AddPatientServicesModal({ isOpen, onClose, onSuccess, preSelectedService = null }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [patients, setPatients] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  useEffect(() => {
    if (isOpen) {
      loadData();
      // If a pre-selected service is provided, add it automatically
      if (preSelectedService) {
        setSelectedServices([{
          id: Date.now(),
          service_id: preSelectedService.id,
          quantity: 1,
          unit_price: preSelectedService.fee || 0,
          total_amount: preSelectedService.fee || 0
        }]);
      }
    } else {
      setTimeout(() => {
        setSelectedPatient('');
        setSelectedServices([]);
        setPaymentAmount(0);
        setPaymentMethod('Cash');
        setError('');
      }, 300);
    }
  }, [isOpen, preSelectedService]);

  const loadData = async () => {
    try {
      const [patientsData, servicesData] = await Promise.all([
        db.patients.getAll(),
        db.services.getAll()
      ]);
      setPatients(patientsData);
      setServices(servicesData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data');
    }
  };

  const handleAddService = () => {
    setSelectedServices([
      ...selectedServices,
      {
        id: Date.now(),
        service_id: '',
        quantity: 1,
        unit_price: 0,
        total_amount: 0
      }
    ]);
  };

  const handleRemoveService = (id) => {
    setSelectedServices(selectedServices.filter(s => s.id !== id));
  };

  const handleServiceChange = (id, field, value) => {
    setSelectedServices(selectedServices.map(s => {
      if (s.id === id) {
        const updated = { ...s, [field]: value };

        // If service is selected, update unit price
        if (field === 'service_id' && value) {
          const service = services.find(srv => srv.id === value);
          if (service) {
            updated.unit_price = service.fee || 0;
            updated.total_amount = updated.quantity * updated.unit_price;
          }
        }

        // If quantity changes, recalculate total
        if (field === 'quantity') {
          updated.total_amount = parseFloat(value) * updated.unit_price;
        }

        return updated;
      }
      return s;
    }));
  };

  const validateForm = () => {
    if (!selectedPatient) {
      setError('Please select a patient');
      return false;
    }
    if (selectedServices.length === 0) {
      setError('Please add at least one service');
      return false;
    }
    for (const service of selectedServices) {
      if (!service.service_id) {
        setError('Please select a service for all items');
        return false;
      }
      if (!service.quantity || service.quantity <= 0) {
        setError('Quantity must be greater than 0');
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
      setError('');

      const grandTotal = selectedServices.reduce((sum, s) => sum + (parseFloat(s.total_amount) || 0), 0);
      const paidAmount = parseFloat(paymentAmount) || 0;
      const outstanding = grandTotal - paidAmount;

      // Determine payment status
      let paymentStatus = 'Pending';
      if (paidAmount >= grandTotal) {
        paymentStatus = 'Paid';
      } else if (paidAmount > 0) {
        paymentStatus = 'Partially Paid';
      }

      // Create patient charges for each service with proportional payment
      for (const serviceItem of selectedServices) {
        const service = services.find(s => s.id === serviceItem.service_id);
        const itemTotal = parseFloat(serviceItem.total_amount);

        // Calculate proportional paid amount for this service
        const itemPaidAmount = grandTotal > 0 ? (itemTotal / grandTotal) * paidAmount : 0;
        const itemOutstanding = itemTotal - itemPaidAmount;

        await db.patientCharges.create({
          patient_id: selectedPatient,
          service_id: serviceItem.service_id,
          charge_type: service?.service_type || 'Service',
          description: service?.name || 'Service',
          quantity: parseInt(serviceItem.quantity),
          unit_price: parseFloat(serviceItem.unit_price),
          total_amount: itemTotal,
          paid_amount: itemPaidAmount,
          outstanding_amount: itemOutstanding,
          payment_status: paymentStatus,
          payment_method: paidAmount > 0 ? paymentMethod : null,
          charge_date: new Date().toISOString()
        });
      }

      toast.success('Services added successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Error adding services:', err);
      toast.error('Failed to add services. Please try again.');
      setError('Failed to add services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate grand total
  const grandTotal = selectedServices.reduce((sum, s) => sum + (parseFloat(s.total_amount) || 0), 0);

  // Get selected patient details
  const selectedPatientData = patients.find(p => p.id === selectedPatient);

  // Get service name and type
  const getServiceInfo = (serviceId) => {
    const service = services.find(s => s.id === serviceId);
    return service;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="xl"
      closeOnBackdropClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Custom Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-11 h-11 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Add Services for Patient</h2>
            <p className="text-xs text-slate-600">Select patient and add services</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-lg text-xs font-medium">
            {error}
          </div>
        )}

        {/* Select Patient Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-3.5">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
            <Package className="w-3.5 h-3.5 text-blue-600" />
            Select Patient <span className="text-red-500">*</span>
          </label>
          <SearchableSelect
            options={patients}
            value={selectedPatient}
            onChange={(value) => setSelectedPatient(value)}
            placeholder="Search and select patient..."
            searchPlaceholder="Search patients..."
            displayKey="name"
            valueKey="id"
            secondaryKey="mr_number"
            disabled={loading}
            required={true}
          />
        </div>

        {/* Services Section */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Package className="w-3.5 h-3.5 text-green-600" />
              Services <span className="text-red-500">*</span>
              <span className="ml-1.5 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                {selectedServices.length} item{selectedServices.length !== 1 ? 's' : ''}
              </span>
            </label>
            <button
              type="button"
              onClick={handleAddService}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 transition-all shadow-md hover:shadow-lg text-xs font-medium"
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
                  className="bg-white border border-slate-200 rounded-lg p-3 hover:border-green-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-2.5">
                    {/* Number Badge */}
                    <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-white font-bold text-xs">{index + 1}</span>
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
                          options={services.map(service => ({
                            ...service,
                            displayName: `${service.name} - Rs ${parseFloat(service.fee || 0).toFixed(2)}`
                          }))}
                          value={serviceItem.service_id}
                          onChange={(value) => handleServiceChange(serviceItem.id, 'service_id', value)}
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
                            <span className="inline-flex items-center px-2 py-0.5 bg-teal-100 text-teal-700 rounded-full text-xs font-medium">
                              • {serviceInfo.service_type || 'Service'}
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
                            onChange={(e) => handleServiceChange(serviceItem.id, 'quantity', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all text-xs text-center font-medium"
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
                            value={`Rs ${parseFloat(serviceItem.unit_price || 0).toFixed(0)}`}
                            className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-600 font-medium"
                            disabled
                            readOnly
                          />
                        </div>

                        {/* Total */}
                        <div className="col-span-2">
                          <label className="text-xs font-medium text-slate-600 mb-1 block">Total</label>
                          <div className="px-2.5 py-1.5 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700">
                            Rs {parseFloat(serviceItem.total_amount || 0).toFixed(0)}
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
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign className="w-4 h-4 text-purple-600" />
            <h3 className="text-xs font-semibold text-slate-700">Payment (Optional)</h3>
            <span className="text-xs text-slate-500">- Add payment if paid at service time</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Payment Amount</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-xs"
                placeholder="0"
                min="0"
                max={grandTotal}
                step="0.01"
                disabled={loading}
              />
              <div className="mt-1 text-xs text-slate-500">
                Max: Rs {grandTotal.toFixed(0)}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-xs"
                disabled={loading}
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Insurance">Insurance</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {paymentAmount > 0 && (
            <div className="mt-3 p-2 bg-white rounded-lg border border-purple-200">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Total Amount:</span>
                <span className="font-semibold">Rs {grandTotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-green-600">Paying Now:</span>
                <span className="font-semibold text-green-600">Rs {parseFloat(paymentAmount || 0).toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-red-600">Outstanding:</span>
                <span className="font-semibold text-red-600">Rs {Math.max(0, grandTotal - parseFloat(paymentAmount || 0)).toFixed(0)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Grand Total Card */}
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-white/90 text-xs font-medium mb-0.5">
                <DollarSign className="w-4 h-4" />
                Total Amount
              </div>
              <p className="text-white/80 text-xs">
                {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
              </p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                <span className="text-white/90 text-xs font-medium">
                  Status: {parseFloat(paymentAmount || 0) >= grandTotal ? 'Paid' : parseFloat(paymentAmount || 0) > 0 ? 'Partially Paid' : 'Pending'}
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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 transition-all shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Add Services ({selectedServices.length})</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
