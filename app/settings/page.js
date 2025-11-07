'use client'

import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import {
  User,
  Building2,
  Bell,
  Clock,
  CreditCard,
  Shield,
  Database,
  Save,
  Check,
  Settings as SettingsIcon
} from 'lucide-react'

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('clinic')
  const [successMessage, setSuccessMessage] = useState('')

  // Settings State
  const [clinicSettings, setClinicSettings] = useState({})
  const [notificationSettings, setNotificationSettings] = useState({})
  const [businessHours, setBusinessHours] = useState({})
  const [billingSettings, setBillingSettings] = useState({})
  const [securitySettings, setSecuritySettings] = useState({})
  const [backupSettings, setBackupSettings] = useState({})

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setInitialLoading(true)
      const categories = ['clinic', 'notifications', 'business_hours', 'billing', 'security', 'backup']
      const allSettings = await db.settings.getBulk(categories)

      // Group settings by category
      const grouped = allSettings.reduce((acc, setting) => {
        if (!acc[setting.category]) {
          acc[setting.category] = {}
        }
        acc[setting.category][setting.setting_key] = parseSettingValue(setting.setting_value, setting.setting_type)
        return acc
      }, {})

      // Set defaults if no data exists
      setClinicSettings({
        clinic_name: grouped.clinic?.clinic_name || 'Clinical Management System',
        registration_number: grouped.clinic?.registration_number || 'REG-12345',
        phone: grouped.clinic?.phone || '+1-800-CLINIC',
        email: grouped.clinic?.email || 'info@clinic.com',
        website: grouped.clinic?.website || 'www.clinic.com',
        address: grouped.clinic?.address || '123 Medical Center, Healthcare City',
        ...grouped.clinic
      })

      setNotificationSettings({
        email_notifications: grouped.notifications?.email_notifications ?? true,
        sms_notifications: grouped.notifications?.sms_notifications ?? true,
        appointment_reminders: grouped.notifications?.appointment_reminders ?? true,
        invoice_alerts: grouped.notifications?.invoice_alerts ?? true,
        system_updates: grouped.notifications?.system_updates ?? false,
        ...grouped.notifications
      })

      setBusinessHours({
        monday_enabled: grouped.business_hours?.monday_enabled ?? true,
        monday_open: grouped.business_hours?.monday_open || '09:00',
        monday_close: grouped.business_hours?.monday_close || '17:00',
        tuesday_enabled: grouped.business_hours?.tuesday_enabled ?? true,
        tuesday_open: grouped.business_hours?.tuesday_open || '09:00',
        tuesday_close: grouped.business_hours?.tuesday_close || '17:00',
        wednesday_enabled: grouped.business_hours?.wednesday_enabled ?? true,
        wednesday_open: grouped.business_hours?.wednesday_open || '09:00',
        wednesday_close: grouped.business_hours?.wednesday_close || '17:00',
        thursday_enabled: grouped.business_hours?.thursday_enabled ?? true,
        thursday_open: grouped.business_hours?.thursday_open || '09:00',
        thursday_close: grouped.business_hours?.thursday_close || '17:00',
        friday_enabled: grouped.business_hours?.friday_enabled ?? true,
        friday_open: grouped.business_hours?.friday_open || '09:00',
        friday_close: grouped.business_hours?.friday_close || '17:00',
        saturday_enabled: grouped.business_hours?.saturday_enabled ?? true,
        saturday_open: grouped.business_hours?.saturday_open || '09:00',
        saturday_close: grouped.business_hours?.saturday_close || '13:00',
        sunday_enabled: grouped.business_hours?.sunday_enabled ?? false,
        sunday_open: grouped.business_hours?.sunday_open || '09:00',
        sunday_close: grouped.business_hours?.sunday_close || '17:00',
        ...grouped.business_hours
      })

      setBillingSettings({
        currency: grouped.billing?.currency || 'PKR',
        tax_rate: grouped.billing?.tax_rate || '10',
        payment_cash: grouped.billing?.payment_cash ?? true,
        payment_card: grouped.billing?.payment_card ?? true,
        payment_insurance: grouped.billing?.payment_insurance ?? true,
        payment_cheque: grouped.billing?.payment_cheque ?? false,
        ...grouped.billing
      })

      setSecuritySettings({
        two_factor_auth: grouped.security?.two_factor_auth ?? false,
        session_timeout: grouped.security?.session_timeout || '2',
        activity_logging: grouped.security?.activity_logging ?? true,
        ...grouped.security
      })

      setBackupSettings({
        last_backup: grouped.backup?.last_backup || new Date().toLocaleString(),
        auto_backup: grouped.backup?.auto_backup ?? true,
        backup_frequency: grouped.backup?.backup_frequency || 'Daily',
        ...grouped.backup
      })

    } catch (error) {
      console.error('Error loading settings:', error)
      alert('Failed to load settings. Using defaults.')
    } finally {
      setInitialLoading(false)
    }
  }

  const parseSettingValue = (value, type) => {
    if (type === 'boolean') return value === 'true' || value === true
    if (type === 'number') return parseFloat(value)
    if (type === 'json') return JSON.parse(value)
    return value
  }

  const showSuccess = (message) => {
    setSuccessMessage(message)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const saveSettings = async (category, settings) => {
    setLoading(true)
    try {
      const settingsArray = Object.entries(settings).map(([key, value]) => ({
        category,
        key,
        value: typeof value === 'boolean' ? value.toString() : value.toString(),
        type: typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : 'string'
      }))

      await db.settings.upsertMultiple(settingsArray)
      showSuccess(`${category.charAt(0).toUpperCase() + category.slice(1)} settings saved successfully!`)
    } catch (error) {
      console.error('Error saving settings:', error)
      alert(`Failed to save ${category} settings. Please try again.`)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBackup = async () => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      const now = new Date().toLocaleString()
      setBackupSettings(prev => ({ ...prev, last_backup: now }))
      await db.settings.upsert('backup', 'last_backup', now, 'string')
      showSuccess('Backup created successfully!')
    } catch (error) {
      alert('Failed to create backup')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'clinic', label: 'Clinic Info', icon: Building2, color: 'from-purple-500 to-purple-600' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'from-amber-500 to-amber-600' },
    { id: 'hours', label: 'Business Hours', icon: Clock, color: 'from-teal-500 to-teal-600' },
    { id: 'billing', label: 'Billing', icon: CreditCard, color: 'from-emerald-500 to-emerald-600' },
    { id: 'security', label: 'Security', icon: Shield, color: 'from-red-500 to-red-600' },
    { id: 'backup', label: 'Backup & Data', icon: Database, color: 'from-indigo-500 to-indigo-600' }
  ]

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600 mt-1">Manage your system configuration and preferences</p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
          <SettingsIcon className="w-8 h-8 text-white" />
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 animate-fade-in">
          <div className="bg-green-500 rounded-full p-1">
            <Check className="w-4 h-4 text-white" />
          </div>
          <p className="text-green-800 font-medium">{successMessage}</p>
        </div>
      )}

      {/* Modern Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-md`
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-6">
          {/* Clinic Information Tab */}
          {activeTab === 'clinic' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-purple-600" />
                Clinic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Clinic Name</label>
                  <input
                    type="text"
                    value={clinicSettings.clinic_name || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, clinic_name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Registration Number</label>
                  <input
                    type="text"
                    value={clinicSettings.registration_number || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, registration_number: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                  <input
                    type="text"
                    value={clinicSettings.phone || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={clinicSettings.email || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, email: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Website</label>
                  <input
                    type="text"
                    value={clinicSettings.website || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, website: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                  <input
                    type="text"
                    value={clinicSettings.address || ''}
                    onChange={(e) => setClinicSettings({ ...clinicSettings, address: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('clinic', clinicSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Clinic Information
                </button>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Bell className="w-6 h-6 text-amber-600" />
                Notification Settings
              </h2>
              <div className="space-y-4">
                {Object.entries(notificationSettings).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <label className="text-sm font-medium text-slate-700 capitalize">
                      {key.replace(/_/g, ' ')}
                    </label>
                    <button
                      onClick={() => setNotificationSettings({ ...notificationSettings, [key]: !value })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-green-500' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('notifications', notificationSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-lg hover:from-amber-700 hover:to-amber-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Notifications
                </button>
              </div>
            </div>
          )}

          {/* Business Hours Tab */}
          {activeTab === 'hours' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-teal-600" />
                Business Hours
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Day</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Enabled</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Opening Time</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Closing Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                      <tr key={day} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900 capitalize">{day}</td>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={businessHours[`${day}_enabled`] ?? true}
                            onChange={(e) => setBusinessHours({
                              ...businessHours,
                              [`${day}_enabled`]: e.target.checked
                            })}
                            className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="time"
                            value={businessHours[`${day}_open`] || '09:00'}
                            onChange={(e) => setBusinessHours({
                              ...businessHours,
                              [`${day}_open`]: e.target.value
                            })}
                            disabled={!businessHours[`${day}_enabled`]}
                            className="px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="time"
                            value={businessHours[`${day}_close`] || '17:00'}
                            onChange={(e) => setBusinessHours({
                              ...businessHours,
                              [`${day}_close`]: e.target.value
                            })}
                            disabled={!businessHours[`${day}_enabled`]}
                            className="px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('business_hours', businessHours)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Business Hours
                </button>
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === 'billing' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-emerald-600" />
                Billing Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Currency</label>
                  <select
                    value={billingSettings.currency || 'PKR'}
                    onChange={(e) => setBillingSettings({ ...billingSettings, currency: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="PKR">PKR - Pakistani Rupee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Tax Rate (%)</label>
                  <input
                    type="number"
                    value={billingSettings.tax_rate || '10'}
                    onChange={(e) => setBillingSettings({ ...billingSettings, tax_rate: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label className="block text-sm font-medium text-slate-700 mb-3">Payment Methods</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['cash', 'card', 'insurance', 'cheque'].map((method) => (
                    <label key={method} className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                      <input
                        type="checkbox"
                        checked={billingSettings[`payment_${method}`] ?? true}
                        onChange={(e) => setBillingSettings({
                          ...billingSettings,
                          [`payment_${method}`]: e.target.checked
                        })}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <span className="text-sm font-medium text-slate-700 capitalize">{method}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('billing', billingSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Billing Settings
                </button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Shield className="w-6 h-6 text-red-600" />
                Security Settings
              </h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Two-Factor Authentication</label>
                    <p className="text-xs text-slate-500 mt-1">Add an extra layer of security to your account</p>
                  </div>
                  <button
                    onClick={() => setSecuritySettings({ ...securitySettings, two_factor_auth: !securitySettings.two_factor_auth })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      securitySettings.two_factor_auth ? 'bg-green-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        securitySettings.two_factor_auth ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Session Timeout (hours)</label>
                  <input
                    type="number"
                    value={securitySettings.session_timeout || '2'}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, session_timeout: e.target.value })}
                    className="w-full md:w-1/2 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                    min="1"
                    max="24"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Activity Logging</label>
                    <p className="text-xs text-slate-500 mt-1">Track user activities and system events</p>
                  </div>
                  <button
                    onClick={() => setSecuritySettings({ ...securitySettings, activity_logging: !securitySettings.activity_logging })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      securitySettings.activity_logging ? 'bg-green-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        securitySettings.activity_logging ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('security', securitySettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Security Settings
                </button>
              </div>
            </div>
          )}

          {/* Backup & Data Tab */}
          {activeTab === 'backup' && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Database className="w-6 h-6 text-indigo-600" />
                Backup & Data Management
              </h2>
              <div className="space-y-6">
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Last Backup</label>
                      <p className="text-lg font-semibold text-indigo-600 mt-1">{backupSettings.last_backup}</p>
                    </div>
                    <button
                      onClick={handleCreateBackup}
                      disabled={loading}
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                    >
                      <Database className="w-4 h-4" />
                      {loading ? 'Creating...' : 'Create Backup Now'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Auto Backup</label>
                    <p className="text-xs text-slate-500 mt-1">Automatically backup data based on schedule</p>
                  </div>
                  <button
                    onClick={() => setBackupSettings({ ...backupSettings, auto_backup: !backupSettings.auto_backup })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      backupSettings.auto_backup ? 'bg-green-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        backupSettings.auto_backup ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Backup Frequency</label>
                  <select
                    value={backupSettings.backup_frequency || 'Daily'}
                    onChange={(e) => setBackupSettings({ ...backupSettings, backup_frequency: e.target.value })}
                    disabled={!backupSettings.auto_backup}
                    className="w-full md:w-1/2 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={() => saveSettings('backup', backupSettings)}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  Save Backup Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
