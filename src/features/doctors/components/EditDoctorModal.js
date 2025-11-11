'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/components/ui';
import { db } from '@/lib/supabase';
import { Edit, Save } from 'lucide-react';

export default function EditDoctorModal({ isOpen, onClose, onSuccess, doctorId }) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    specialization: '',
    department: '',
    license_number: '',
    consultation_fee: '',
    experience_years: '',
    qualification: '',
    date_of_joining: '',
    status: 'Active'
  });

  useEffect(() => {
    if (isOpen && doctorId) {
      loadDoctorData();
    } else if (!isOpen) {
      // Reset form when modal closes
      setTimeout(() => {
        setFormData({
          name: '',
          email: '',
          phone: '',
          gender: '',
          specialization: '',
          department: '',
          license_number: '',
          consultation_fee: '',
          experience_years: '',
          qualification: '',
          date_of_joining: '',
          status: 'Active'
        });
        setError('');
      }, 300);
    }
  }, [isOpen, doctorId]);

  const loadDoctorData = async () => {
    try {
      setLoadingData(true);
      const doctor = await db.doctors.getById(doctorId);

      setFormData({
        name: doctor.name || '',
        email: doctor.email || '',
        phone: doctor.phone || '',
        gender: doctor.gender || '',
        specialization: doctor.specialization || '',
        department: doctor.department || '',
        license_number: doctor.license_number || '',
        consultation_fee: doctor.consultation_fee || '',
        experience_years: doctor.experience_years || '',
        qualification: doctor.qualification || '',
        date_of_joining: doctor.date_of_joining ? doctor.date_of_joining.split('T')[0] : '',
        status: doctor.status || 'Active'
      });
    } catch (err) {
      console.error('Error loading doctor:', err);
      setError('Failed to load doctor data');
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
    if (!formData.name?.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.email?.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.phone?.trim()) {
      setError('Phone is required');
      return false;
    }
    if (!formData.specialization?.trim()) {
      setError('Specialization is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Prepare data for submission
      const doctorData = { ...formData };

      // Handle numeric fields - convert to number or remove if empty
      if (doctorData.consultation_fee && doctorData.consultation_fee !== '') {
        doctorData.consultation_fee = parseFloat(doctorData.consultation_fee);
      } else {
        delete doctorData.consultation_fee; // Remove empty field
      }

      if (doctorData.experience_years && doctorData.experience_years !== '') {
        doctorData.experience_years = parseInt(doctorData.experience_years);
      } else {
        delete doctorData.experience_years; // Remove empty field
      }

      await db.doctors.update(doctorId, doctorData);

      // Call success callback
      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (err) {
      console.error('Error updating doctor:', err);
      setError('Failed to update doctor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Doctor"
      size="2xl"
      closeOnBackdropClick={!loading && !loadingData}
    >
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Dr. John Doe"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="doctor@example.com"
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="03XX-XXXXXXX"
                disabled={loading}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                disabled={loading}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Cardiologist"
                disabled={loading}
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Cardiology"
                disabled={loading}
              />
            </div>

            {/* License Number */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                License Number
              </label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="LIC-12345"
                disabled={loading}
              />
            </div>

            {/* Consultation Fee */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Consultation Fee (PKR)
              </label>
              <input
                type="number"
                name="consultation_fee"
                value={formData.consultation_fee}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="2000"
                min="0"
                step="1"
                disabled={loading}
              />
            </div>

            {/* Experience Years */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                name="experience_years"
                value={formData.experience_years}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="5"
                min="0"
                disabled={loading}
              />
            </div>

            {/* Date of Joining */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date of Joining
              </label>
              <input
                type="date"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                disabled={loading}
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                disabled={loading}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            {/* Qualification */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Qualification
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="MBBS, MD"
                disabled={loading}
              />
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
                  <span>Update Doctor</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
