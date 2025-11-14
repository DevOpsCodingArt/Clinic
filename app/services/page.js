'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { db } from '@/lib/supabase'
import { Briefcase, Search, Edit, DollarSign, Trash2, Stethoscope, TestTube, Scissors, Activity, Heart, Zap, Clock, Eye, UserPlus, LayoutGrid, List } from 'lucide-react'
import { AddServiceModal, EditServiceModal, ViewServiceModal, AddPatientServicesModal } from '@/features/services/components'
import { useToast, ConfirmDialog, Pagination } from '@/shared/components/ui'

function ServicesPageInner() {
  const toast = useToast()
  const searchParams = useSearchParams()
  const [services, setServices] = useState([])
  const [filteredServices, setFilteredServices] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    consultations: 0,
    labTests: 0,
    avgFee: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('All Services')
  const [viewMode, setViewMode] = useState('card') // 'list' or 'card'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showAddPatientServicesModal, setShowAddPatientServicesModal] = useState(false)
  const [selectedServiceId, setSelectedServiceId] = useState(null)
  const [preSelectedService, setPreSelectedService] = useState(null)

  // Confirm dialog states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [serviceToDelete, setServiceToDelete] = useState(null)

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [services, searchTerm, typeFilter])

  // Check for action parameter to open add modal
  useEffect(() => {
    const action = searchParams.get('action')
    if (action === 'add') {
      setShowAddModal(true)
    }
  }, [searchParams])

  const loadServices = async () => {
    try {
      setLoading(true)
      const { data: servicesData } = await db.services.getAll({ page: 1, limit: 200 })

      setServices(servicesData)

      // Calculate stats
      const total = servicesData.length
      const consultations = servicesData.filter(s => s.service_type === 'Consultation').length
      const labTests = servicesData.filter(s => s.service_type === 'Lab Test').length
      const totalFees = servicesData.reduce((sum, s) => sum + (parseFloat(s.fees) || 0), 0)
      const avgFee = total > 0 ? Math.round(totalFees / total) : 0

      setStats({ total, consultations, labTests, avgFee })
    } catch (error) {
      console.error('Error loading services:', error)
      toast.error('Failed to load services. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...services]

    // Apply type filter
    if (typeFilter !== 'All Services') {
      filtered = filtered.filter(s => s.service_type === typeFilter)
    }

    // Apply search
    if (searchTerm.trim()) {
      filtered = filtered.filter(s =>
        s.service_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.service_type?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredServices(filtered)
  }

  const handleDelete = (id) => {
    setServiceToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    try {
      setConfirmLoading(true)
      await db.services.delete(serviceToDelete)
      toast.success('Service deleted successfully!')
      setShowDeleteConfirm(false)
      setServiceToDelete(null)
      loadServices()
    } catch (error) {
      console.error('Error deleting service:', error)
      toast.error('Failed to delete service. Please try again.')
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleAddServiceToPatient = (service) => {
    setPreSelectedService(service)
    setShowAddPatientServicesModal(true)
  }

  const typeFilters = ['All Services', 'Consultation', 'Lab Test', 'Operation', 'Imaging', 'Therapy', 'Other']

  const getServiceIcon = (serviceType) => {
    switch(serviceType) {
      case 'Consultation': return <Stethoscope className="w-8 h-8" />
      case 'Lab Test': return <TestTube className="w-8 h-8" />
      case 'Operation': return <Scissors className="w-8 h-8" />
      case 'Imaging': return <Activity className="w-8 h-8" />
      case 'Therapy': return <Heart className="w-8 h-8" />
      default: return <Zap className="w-8 h-8" />
    }
  }

  const getServiceTypeColor = (serviceType) => {
    switch(serviceType) {
      case 'Consultation': return {
        bg: 'from-blue-500 to-blue-600',
        badge: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: 'text-blue-600',
        hover: 'hover:from-blue-600 hover:to-blue-700'
      }
      case 'Lab Test': return {
        bg: 'from-purple-500 to-purple-600',
        badge: 'bg-purple-100 text-purple-700 border-purple-200',
        icon: 'text-purple-600',
        hover: 'hover:from-purple-600 hover:to-purple-700'
      }
      case 'Operation': return {
        bg: 'from-red-500 to-red-600',
        badge: 'bg-red-100 text-red-700 border-red-200',
        icon: 'text-red-600',
        hover: 'hover:from-red-600 hover:to-red-700'
      }
      case 'Imaging': return {
        bg: 'from-cyan-500 to-cyan-600',
        badge: 'bg-cyan-100 text-cyan-700 border-cyan-200',
        icon: 'text-cyan-600',
        hover: 'hover:from-cyan-600 hover:to-cyan-700'
      }
      case 'Therapy': return {
        bg: 'from-pink-500 to-pink-600',
        badge: 'bg-pink-100 text-pink-700 border-pink-200',
        icon: 'text-pink-600',
        hover: 'hover:from-pink-600 hover:to-pink-700'
      }
      default: return {
        bg: 'from-indigo-500 to-indigo-600',
        badge: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        icon: 'text-indigo-600',
        hover: 'hover:from-indigo-600 hover:to-indigo-700'
      }
    }
  }

  // Calculate pagination
  const totalPages = Math.ceil(filteredServices.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedServices = filteredServices.slice(startIndex, endIndex)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Services & Procedures</h1>
          <p className="text-slate-600 mt-1">Manage clinic services and pricing</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddPatientServicesModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            <span className="font-medium">Add Patient Services</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl"
          >
            <Briefcase className="w-5 h-5" />
            <span className="font-medium">Add New Service</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Total Services</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.total}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Consultations</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.consultations}</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Lab Tests</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.labTests}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Avg. Service Fee</h3>
          <p className="text-3xl font-bold">Rs {loading ? '...' : stats.avgFee.toLocaleString()}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Type Filter Buttons and View Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {typeFilters.map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  typeFilter === type
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-sm transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-sm transition-all ${
                viewMode === 'card'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Card
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-slate-600 font-medium">
        {filteredServices.length} result{filteredServices.length !== 1 ? 's' : ''}
      </div>

      {/* Services List/Cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredServices.length > 0 ? (
        <>
          {viewMode === 'card' ? (
            /* Card View - Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedServices.map((service) => {
            const colors = getServiceTypeColor(service.service_type)
            const statusColor = service.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'

            return (
              <div
                key={service.id}
                className="group bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                {/* Icon Header */}
                <div className={`bg-gradient-to-br ${colors.bg} p-6 relative overflow-hidden`}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -mr-16 -mt-16"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full -ml-12 -mb-12"></div>
                  </div>

                  <div className="relative flex items-start justify-between">
                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl shadow-lg">
                      <div className="text-white">
                        {getServiceIcon(service.service_type)}
                      </div>
                    </div>
                    <span className={`px-3 py-1 ${statusColor} rounded-full text-xs font-semibold`}>
                      {service.status || 'Active'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Service Name */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all">
                    {service.name || service.service_name || 'Service'}
                  </h3>

                  {/* Service Type Badge */}
                  <div className="mb-4">
                    <span className={`inline-flex items-center px-3 py-1 ${colors.badge} rounded-full text-sm font-semibold border`}>
                      {service.service_type || 'General'}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-slate-600 text-sm mb-4 min-h-[60px] line-clamp-3">
                    {service.description || 'Professional medical service available at our facility.'}
                  </p>

                  {/* Details Grid */}
                  <div className="space-y-3 mb-4">
                    {/* Fee */}
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-slate-700 font-medium">Service Fee</span>
                      </div>
                      <span className="text-xl font-bold text-green-600">
                        Rs {parseFloat(service.fee || service.fees || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* Duration and Department */}
                    <div className="grid grid-cols-2 gap-2">
                      {service.duration && (
                        <div className="flex items-center gap-1 text-slate-600">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-medium">{service.duration} min</span>
                        </div>
                      )}
                      {service.department && (
                        <div className="flex items-center gap-1 text-slate-600">
                          <Briefcase className="w-4 h-4" />
                          <span className="text-xs font-medium truncate">{service.department}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-4 border-t border-slate-200">
                    {/* Add to Patient Button - Prominent */}
                    <button
                      onClick={() => handleAddServiceToPatient(service)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg font-medium text-sm hover:scale-105"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add to Patient
                    </button>

                    {/* Secondary Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedServiceId(service.id)
                          setShowViewModal(true)
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg font-medium text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => {
                          setSelectedServiceId(service.id)
                          setShowEditModal(true)
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r ${colors.bg} text-white rounded-lg ${colors.hover} transition-all shadow-md hover:shadow-lg font-medium text-sm`}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(service.id)}
                        className="px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
            </div>
          ) : (
            /* List View - Table */
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">SR</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">SERVICE NAME</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">TYPE</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">DEPARTMENT</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">FEE</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">DURATION</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">STATUS</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedServices.map((service, index) => {
                      const colors = getServiceTypeColor(service.service_type)
                      return (
                        <tr key={service.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{startIndex + index + 1}</td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-900">{service.name || service.service_name || 'Service'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-3 py-1 ${colors.badge} rounded-full text-xs font-medium border`}>
                              {service.service_type || 'General'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{service.department || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                            Rs {parseFloat(service.fee || service.fees || 0).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {service.duration ? `${service.duration} min` : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              service.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {service.status || 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleAddServiceToPatient(service)}
                                className="text-green-600 hover:text-green-800 font-medium"
                                title="Add to Patient"
                              >
                                Add
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedServiceId(service.id)
                                  setShowViewModal(true)
                                }}
                                className="text-purple-600 hover:text-purple-800 font-medium"
                              >
                                View
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedServiceId(service.id)
                                  setShowEditModal(true)
                                }}
                                className="text-blue-600 hover:text-blue-800 font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(service.id)}
                                className="text-red-600 hover:text-red-800 font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredServices.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        </>
      ) : (
        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200 shadow-sm">
          <Briefcase className="w-16 h-16 mx-auto mb-4 opacity-50 text-slate-400" />
          <p className="text-lg font-medium text-slate-900">No services found</p>
          <p className="text-sm">Try adjusting your search filters or add a new service</p>
        </div>
      )}

      {/* Modals */}
      <AddPatientServicesModal
        isOpen={showAddPatientServicesModal}
        onClose={() => {
          setShowAddPatientServicesModal(false)
          setPreSelectedService(null)
        }}
        onSuccess={loadServices}
        preSelectedService={preSelectedService}
      />
      <AddServiceModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadServices}
      />
      <EditServiceModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedServiceId(null)
        }}
        onSuccess={loadServices}
        serviceId={selectedServiceId}
      />
      <ViewServiceModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false)
          setSelectedServiceId(null)
        }}
        serviceId={selectedServiceId}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false)
          setServiceToDelete(null)
        }}
        onConfirm={confirmDelete}
        title="Delete Service"
        message="Are you sure you want to delete this service? This action cannot be undone and will permanently remove the service from your system."
        confirmText="Delete Service"
        cancelText="Cancel"
        type="danger"
        loading={confirmLoading}
      />
    </div>
  )
}

export default function ServicesPage() {
  // Wrap the component that uses useSearchParams in a Suspense boundary per Next.js guidance
  // https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <ServicesPageInner />
    </Suspense>
  )
}
