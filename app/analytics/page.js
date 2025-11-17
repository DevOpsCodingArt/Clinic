'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/supabase'
import { TrendingUp, FileText, AlertCircle, Users, DollarSign, Briefcase, Star, Calendar } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useToast } from '@/shared/components/ui'

export default function AnalyticsPage() {
  const toast = useToast()
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    pendingInvoices: 0,
    paidInvoices: 0,
    overdueAmount: 0,
    totalPatients: 0,
    newPatientsThisMonth: 0,
    avgVisits: 0,
    totalInvoices: 0,
    avgRevenuePerDay: 0,
    activeServices: 0,
    totalAppointments: 0,
    invoiceDistribution: [],
    topServices: [],
    topPatients: [],
    revenueGrowth: 0,
    monthlyRevenue: []
  })
  const [loading, setLoading] = useState(true)
  const [timePeriod, setTimePeriod] = useState('This Month')

  useEffect(() => {
    loadAnalytics()
  }, [timePeriod])

  const loadAnalytics = async () => {
    try {
      setLoading(true)

      // Calculate date range based on time period to optimize fetching
      const now = new Date()
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay()) // Sunday
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const startOfLast6Months = new Date(now.getFullYear(), now.getMonth() - 6, 1)

      // Determine optimal fetch limit based on time period
      let fetchLimit = 10000 // Default for 'All Time'

      switch(timePeriod) {
        case 'Today':
          fetchLimit = 500
          break
        case 'This Week':
          fetchLimit = 1000
          break
        case 'This Month':
        case 'Last Month':
          fetchLimit = 2000
          break
        case 'Last 6 Months':
          fetchLimit = 5000
          break
        case 'This Year':
          fetchLimit = 8000
          break
      }

      // Fetch all data in parallel with optimized limits
      const [invoicesResult, patientsResult, servicesResult, appointmentsResult, chargesResult] = await Promise.all([
        db.invoices.getAll({ page: 1, limit: fetchLimit }),
        db.patients.getAll({ page: 1, limit: fetchLimit }),
        db.services.getAll({ page: 1, limit: 1000 }), // Services don't change often
        db.appointments.getAll({ page: 1, limit: fetchLimit }),
        db.patientCharges.getAll({ page: 1, limit: fetchLimit })
      ])

      // Extract data arrays from results
      const safeInvoicesData = invoicesResult?.data || []
      const safePatientsData = patientsResult?.data || []
      const safeServicesData = servicesResult?.data || []
      const safeAppointmentsData = appointmentsResult?.data || []
      const safeChargesData = chargesResult?.data || []

      // Filter data based on time period
      let filteredInvoices = safeInvoicesData
      let filteredCharges = safeChargesData
      let filteredPatients = safePatientsData
      let filteredAppointments = safeAppointmentsData

      if (timePeriod === 'Today') {
        const tomorrow = new Date(startOfToday)
        tomorrow.setDate(tomorrow.getDate() + 1)
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date >= startOfToday && date < tomorrow
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date >= startOfToday && date < tomorrow
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date >= startOfToday && date < tomorrow
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date >= startOfToday && date < tomorrow
        })
      } else if (timePeriod === 'This Week') {
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date >= startOfWeek
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date >= startOfWeek
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date >= startOfWeek
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date >= startOfWeek
        })
      } else if (timePeriod === 'This Month') {
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })
      } else if (timePeriod === 'Last Month') {
        const lastMonth = new Date()
        lastMonth.setMonth(lastMonth.getMonth() - 1)
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear()
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear()
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear()
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear()
        })
      } else if (timePeriod === 'Last 6 Months') {
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date >= startOfLast6Months
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date >= startOfLast6Months
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date >= startOfLast6Months
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date >= startOfLast6Months
        })
      } else if (timePeriod === 'This Year') {
        filteredInvoices = safeInvoicesData.filter(inv => {
          const date = new Date(inv.invoice_date)
          return date.getFullYear() === now.getFullYear()
        })
        filteredCharges = safeChargesData.filter(c => {
          const date = new Date(c.charge_date)
          return date.getFullYear() === now.getFullYear()
        })
        filteredPatients = safePatientsData.filter(p => {
          const date = new Date(p.created_at)
          return date.getFullYear() === now.getFullYear()
        })
        filteredAppointments = safeAppointmentsData.filter(a => {
          const date = new Date(a.appointment_date)
          return date.getFullYear() === now.getFullYear()
        })
      }

      // Calculate invoice stats (using correct field names)
      const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0)
      const pendingInvoices = filteredInvoices.filter(inv => {
        const status = (inv.status || '').toLowerCase()
        return status === 'pending' || status === 'partially paid'
      }).length
      const paidInvoices = filteredInvoices.filter(inv => (inv.status || '').toLowerCase() === 'paid').length
      const overdueInvoices = filteredInvoices.filter(inv => (inv.status || '').toLowerCase() === 'overdue')
      const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + (parseFloat(inv.outstanding) || 0), 0)

      // Invoice distribution for pie chart
      const invoiceDistribution = [
        { name: 'Paid', value: paidInvoices, color: '#10b981' },
        { name: 'Pending', value: pendingInvoices, color: '#f59e0b' },
        { name: 'Overdue', value: overdueInvoices.length, color: '#ef4444' }
      ].filter(item => item.value > 0)

      // Patient stats - use filtered data for the selected time period
      const totalPatients = filteredPatients.length
      const newPatientsThisMonth = safePatientsData.filter(p => {
        const created = new Date(p.created_at)
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
      }).length

      // Calculate average visits per patient from filtered appointments
      const patientVisitsFromAppointments = {}
      filteredAppointments.forEach(apt => {
        const patientId = apt.patient_id
        patientVisitsFromAppointments[patientId] = (patientVisitsFromAppointments[patientId] || 0) + 1
      })

      const avgVisits = totalPatients > 0
        ? (Object.values(patientVisitsFromAppointments).reduce((a, b) => a + b, 0) / totalPatients).toFixed(1)
        : 0

      // Top patients by spending (from invoices)
      const patientSpending = {}
      filteredInvoices.forEach(inv => {
        const patientId = inv.patient_id
        const patientName = inv.patients?.name || 'Unknown Patient'
        if (!patientSpending[patientId]) {
          patientSpending[patientId] = { name: patientName, total: 0, visits: 0 }
        }
        patientSpending[patientId].total += parseFloat(inv.total) || 0
        patientSpending[patientId].visits += 1
      })

      const topPatients = Object.values(patientSpending)
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)

      // Service stats - Active services count
      const activeServices = safeServicesData.filter(s => (s.status || '').toLowerCase() === 'active').length

      // Top services by revenue from patient charges
      const serviceRevenue = {}
      filteredCharges.forEach(charge => {
        const serviceId = charge.service_id
        if (serviceId) {
          const service = safeServicesData.find(s => s.id === serviceId)
          const serviceName = service?.name || charge.description || 'Unknown Service'
          if (!serviceRevenue[serviceName]) {
            serviceRevenue[serviceName] = 0
          }
          serviceRevenue[serviceName] += parseFloat(charge.total_amount) || 0
        }
      })

      const topServices = Object.entries(serviceRevenue)
        .map(([name, revenue]) => ({ name, revenue }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)

      // If no charges data, show top services by fee
      let finalTopServices = topServices
      if (topServices.length === 0) {
        finalTopServices = safeServicesData
          .sort((a, b) => parseFloat(b.fee || 0) - parseFloat(a.fee || 0))
          .slice(0, 5)
          .map(s => ({
            name: s.name || 'Unknown',
            revenue: parseFloat(s.fee || 0)
          }))
      }

      // Calculate avg revenue per day
      const oldestInvoice = filteredInvoices.reduce((oldest, inv) => {
        const date = new Date(inv.invoice_date)
        return !oldest || date < oldest ? date : oldest
      }, null)

      const daysSinceStart = oldestInvoice
        ? Math.max(1, Math.ceil((now - oldestInvoice) / (1000 * 60 * 60 * 24)))
        : 1

      const avgRevenuePerDay = Math.round(totalRevenue / daysSinceStart)

      // Calculate revenue growth (compare last month to this month)
      const lastMonth = new Date()
      lastMonth.setMonth(lastMonth.getMonth() - 1)

      const thisMonthRevenue = safeInvoicesData
        .filter(inv => {
          const date = new Date(inv.invoice_date)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })
        .reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0)

      const lastMonthRevenue = safeInvoicesData
        .filter(inv => {
          const date = new Date(inv.invoice_date)
          return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear()
        })
        .reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0)

      const revenueGrowth = lastMonthRevenue > 0
        ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
        : 0

      // Calculate monthly revenue for last 6 months
      const monthlyRevenue = []
      for (let i = 5; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        const monthName = date.toLocaleString('default', { month: 'short' })

        const revenue = safeInvoicesData
          .filter(inv => {
            const invDate = new Date(inv.invoice_date)
            return invDate.getMonth() === date.getMonth() && invDate.getFullYear() === date.getFullYear()
          })
          .reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0)

        monthlyRevenue.push({
          month: monthName,
          revenue: Math.round(revenue)
        })
      }

      setAnalytics({
        totalRevenue,
        pendingInvoices,
        paidInvoices,
        overdueAmount,
        totalPatients,
        newPatientsThisMonth,
        avgVisits,
        totalInvoices: filteredInvoices.length,
        avgRevenuePerDay,
        activeServices,
        totalAppointments: filteredAppointments.length,
        invoiceDistribution,
        topServices: finalTopServices,
        topPatients,
        revenueGrowth,
        monthlyRevenue
      })
    } catch (error) {
      console.error('Error loading analytics:', error)
      toast.error('Failed to load analytics. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#10b981', '#f59e0b', '#ef4444']

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Analytics Dashboard</h1>
          <p className="text-slate-600 mt-1">Comprehensive insights and statistics</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadAnalytics}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-md hover:shadow-lg text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <select
            value={timePeriod}
            onChange={(e) => setTimePeriod(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all font-medium"
          >
            <option value="All Time">All Time</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="Last 6 Months">Last 6 Months</option>
            <option value="This Year">This Year</option>
          </select>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>{loading ? '...' : `${analytics.revenueGrowth > 0 ? '+' : ''}${analytics.revenueGrowth}%`}</span>
              </div>
              <p className="text-white/80 text-xs">from last month</p>
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Total Revenue</h3>
          <p className="text-3xl font-bold">Rs {loading ? '...' : analytics.totalRevenue.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-accent to-accent rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Pending Invoices</h3>
          <p className="text-3xl font-bold">{loading ? '...' : analytics.pendingInvoices}</p>
          <p className="text-white/80 text-xs mt-1">Awaiting payment</p>
        </div>

        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Paid Invoices</h3>
          <p className="text-3xl font-bold">{loading ? '...' : analytics.paidInvoices}</p>
          <p className="text-white/80 text-xs mt-1">Completed</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Overdue Amount</h3>
          <p className="text-3xl font-bold">Rs {loading ? '...' : analytics.overdueAmount.toLocaleString()}</p>
          <p className="text-white/80 text-xs mt-1">Needs attention</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Distribution Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Invoice Distribution</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : analytics.invoiceDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.invoiceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.invoiceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No invoice data</p>
            </div>
          )}
        </div>

        {/* Patient Growth */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Patient Growth</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center py-4">
                <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-80" />
                  <p className="text-4xl font-bold mb-2">{analytics.totalPatients}</p>
                  <p className="text-white/80 text-sm">Total Patients</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg p-4 border border-primary/20">
                  <p className="text-primary text-sm font-medium mb-1">New This Month</p>
                  <p className="text-2xl font-bold text-primary-dark">{analytics.newPatientsThisMonth}</p>
                </div>
                <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 rounded-lg p-4 border border-secondary/20">
                  <p className="text-secondary text-sm font-medium mb-1">Avg Visits</p>
                  <p className="text-2xl font-bold text-secondary-dark">{analytics.avgVisits}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="bg-primary p-2 rounded-lg">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-primary font-medium">Total Invoices</p>
                    <p className="text-xl font-bold text-primary-dark">{analytics.totalInvoices}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-secondary/5 to-secondary/10 rounded-lg border border-secondary/20">
                <div className="flex items-center gap-3">
                  <div className="bg-secondary p-2 rounded-lg">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary font-medium">Avg Revenue/Day</p>
                    <p className="text-xl font-bold text-secondary-dark">Rs {analytics.avgRevenuePerDay.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="bg-primary p-2 rounded-lg">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-primary font-medium">Active Services</p>
                    <p className="text-xl font-bold text-primary-dark">{analytics.activeServices}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-accent/5 to-accent/10 rounded-lg border border-accent/20">
                <div className="flex items-center gap-3">
                  <div className="bg-accent p-2 rounded-lg">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-accent font-medium">Appointments</p>
                    <p className="text-xl font-bold text-accent-dark">{analytics.totalAppointments}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Revenue Trend */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Revenue Trend (Last 6 Months)</h3>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : analytics.monthlyRevenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                formatter={(value) => [`Rs ${value.toLocaleString()}`, 'Revenue']}
              />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No revenue data available</p>
          </div>
        )}
      </div>

      {/* Bottom Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Services Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Services by Revenue</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : analytics.topServices.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topServices}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} angle={-45} textAnchor="end" height={100} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                  formatter={(value) => [`Rs ${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No service data</p>
            </div>
          )}
        </div>

        {/* Top Patients */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Patients by Spending</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : analytics.topPatients.length > 0 ? (
            <div className="space-y-3">
              {analytics.topPatients.map((patient, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      index === 0 ? 'bg-gradient-to-br from-accent to-accent' :
                      index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-br from-accent to-accent' :
                      'bg-gradient-to-br from-primary-light to-primary'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{patient.name}</p>
                      <p className="text-sm text-slate-600">{patient.visits} visits</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">Rs {patient.total.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No patient data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
