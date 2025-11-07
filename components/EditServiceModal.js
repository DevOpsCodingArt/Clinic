'use client';

import { useState, useEffect } from 'react';
import Modal from './Modal';
import { db } from '@/lib/supabase';
import { Edit, Save } from 'lucide-react';

export default function EditServiceModal({ isOpen, onClose, onSuccess, serviceId }) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    service_name: '',
    service_type: 'Consultation',
    fees: '',
    description: '',
    status: 'active'
  });

  useEffect(() => {
    if (isOpen && serviceId) {
      loadServiceData();
    } else if (!isOpen) {
      setTimeout(() => {
        setFormData({
          service_name: '',
          service_type: 'Consultation',
          fees: '',
          description: '',
          status: 'active'
        });
        setError('');
      }, 300);
    }
  }, [isOpen, serviceId]);

  const loadServiceData = async () => {
    try {
      setLoadingData(true);
      const allServices = await db.services.getAll();
      const service = allServices.find(s => s.id === serviceId);
      if (service) {
        setFormData({
          service_name: service.service_name || service.name || '',
          service_type: service.service_type || 'Consultation',
          fees: service.fees || service.fee || '',
          description: service.description || '',
          status: service.status || 'active'
        });
      }
    } catch (err) {
      console.error('Error loading service:', err);
      setError('Failed to load service data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const validateForm = () => {
    if (!formData.service_name?.trim()) {
      setError('Service name is required');
      return false;
    }
    if (!formData.fees) {
      setError('Fees is required');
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
      await db.services.update(serviceId, {
        ...formData,
        fees: parseFloat(formData.fees)
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Error updating service:', err);
      setError('Failed to update service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Service" size="xl" closeOnBackdropClick={!loading && !loadingData}>
      {loadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="service_name"
              value={formData.service_name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="e.g., General Consultation"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service Type <span className="text-red-500">*</span>
            </label>
            <select
              name="service_type"
              value={formData.service_type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            >
              <option value="Consultation">Consultation</option>
              <option value="Lab Test">Lab Test</option>
              <option value="Operation">Operation</option>
              <option value="Imaging">Imaging</option>
              <option value="Therapy">Therapy</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Fees (Rs) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="fees"
              value={formData.fees}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="e.g., 1500"
              min="0"
              step="0.01"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter service description (optional)"
              rows="4"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
              disabled={loading}
            />
          </div>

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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Update Service</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
