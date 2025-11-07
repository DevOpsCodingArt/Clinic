'use client'

import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import { UserPlus, Save, RotateCcw, Settings } from 'lucide-react'
import Link from 'next/link'

export default function AddPatientPage() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({})
  const [fieldConfig, setFieldConfig] = useState([])
  const [bmi, setBmi] = useState(null)

  // Default field configuration
  const defaultFields = [
    { name: 'mr_number', label: 'MR Number', type: 'text', enabled: true, required: true, order: 0 },
    { name: 'name', label: 'Name', type: 'text', enabled: true, required: true, order: 1 },
    { name: 'phone', label: 'Phone', type: 'tel', enabled: true, required: true, order: 2 },
    { name: 'gender', label: 'Gender', type: 'select', enabled: true, required: true, order: 3 },
    { name: 'email', label: 'Email', type: 'email', enabled: true, required: false, order: 4 },
    { name: 'date_of_birth', label: 'Date of Birth', type: 'date', enabled: true, required: false, order: 5 },
    { name: 'blood_group', label: 'Blood Group', type: 'select', enabled: true, required: false, order: 6 }
  ]

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  const genders = ['Male', 'Female', 'Other']

  useEffect(() => {
    // Load field configuration from localStorage
    const savedConfig = localStorage.getItem('patientFormConfig')
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig)
        // Filter only enabled fields and sort by order
        const enabledFields = config
          .filter(field => field.enabled)
          .sort((a, b) => a.order - b.order)
        setFieldConfig(enabledFields)

        // Initialize form data with empty values for enabled fields
        const initialData = {}
        enabledFields.forEach(field => {
          initialData[field.name] = ''
        })
        setFormData(initialData)
      } catch (error) {
        console.error('Error loading form config:', error)
        setFieldConfig(defaultFields)
        initializeFormData(defaultFields)
      }
    } else {
      setFieldConfig(defaultFields)
      initializeFormData(defaultFields)
    }
  }, [])

  const initializeFormData = (fields) => {
    const initialData = {}
    fields.forEach(field => {
      initialData[field.name] = ''
    })
    setFormData(initialData)
  }

  // Auto-generate MR Number if not provided
  const generateMRNumber = () => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `MR${timestamp}${random}`
  }

  // Calculate BMI automatically
  useEffect(() => {
    const height = parseFloat(formData.height)
    const weight = parseFloat(formData.weight)

    if (height && weight && height > 0) {
      // BMI = weight (kg) / (height (m))^2
      const heightInMeters = height / 100
      const calculatedBmi = (weight / (heightInMeters * heightInMeters)).toFixed(2)
      setBmi(calculatedBmi)
    } else {
      setBmi(null)
    }
  }, [formData.height, formData.weight])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const validateForm = () => {
    // Check all required fields
    for (const field of fieldConfig) {
      if (field.required && !formData[field.name]?.toString().trim()) {
        alert(`${field.label} is required`)
        return false
      }
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)

      // Auto-generate MR Number if not provided
      const patientData = { ...formData }
      if (!patientData.mr_number || !patientData.mr_number.trim()) {
        patientData.mr_number = generateMRNumber()
      }

      // Convert numeric fields
      if (patientData.height) patientData.height = parseFloat(patientData.height)
      if (patientData.weight) patientData.weight = parseFloat(patientData.weight)
      if (patientData.age) patientData.age = parseInt(patientData.age)

      await db.patients.create(patientData)

      // Show success toast
      const toast = document.createElement('div')
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in'
      toast.textContent = 'Patient added successfully!'
      document.body.appendChild(toast)
      setTimeout(() => toast.remove(), 3000)

      // Redirect to patients list
      setTimeout(() => {
        window.location.href = '/patients'
      }, 1000)
    } catch (error) {
      console.error('Error creating patient:', error)
      alert('Failed to create patient. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset the form?')) {
      const resetData = {}
      fieldConfig.forEach(field => {
        resetData[field.name] = ''
      })
      setFormData(resetData)
      setBmi(null)
    }
  }

  const getFieldOptions = (fieldName) => {
    switch (fieldName) {
      case 'gender':
        return genders
      case 'blood_group':
        return bloodGroups
      case 'status':
        return ['Active', 'Inactive', 'On Leave']
      default:
        return []
    }
  }

  const renderField = (field) => {
    const { name, label, type, required } = field
    const value = formData[name] || ''

    const inputClasses = "w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"

    switch (type) {
      case 'select':
        const options = getFieldOptions(name)
        return (
          <div key={name}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <select
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              className={inputClasses}
            >
              <option value="">Select {label}</option>
              {options.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        )

      case 'textarea':
        return (
          <div key={name} className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <textarea
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              rows="4"
              className={`${inputClasses} resize-none`}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          </div>
        )

      case 'checkbox':
        return (
          <div key={name} className="flex items-center">
            <input
              type="checkbox"
              name={name}
              checked={value === true}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
            />
            <label className="ml-2 text-sm font-medium text-slate-700">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
          </div>
        )

      default:
        return (
          <div key={name}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={type}
              name={name}
              value={value}
              onChange={handleChange}
              required={required}
              step={type === 'number' ? '0.1' : undefined}
              className={inputClasses}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          </div>
        )
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Add New Patient</h1>
          <p className="text-slate-600 mt-1">Fill in the patient information below</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/patients/form-designer"
            className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Customize Form Fields</span>
          </Link>
          <a
            href="/patients"
            className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            <span className="font-medium">Back to Patients</span>
          </a>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Patient Information</h2>
              <p className="text-sm text-slate-600">Enter patient details</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fieldConfig.map(field => renderField(field))}
          </div>

          {/* BMI Display */}
          {bmi && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-900">
                Calculated BMI: <span className="text-lg font-bold">{bmi}</span>
                <span className="ml-2 text-sm font-normal">
                  ({bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'})
                </span>
              </p>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="font-medium">Reset Form</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span className="font-medium">Adding Patient...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span className="font-medium">Add Patient</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
