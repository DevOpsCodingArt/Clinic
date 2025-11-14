'use client'

import { Suspense, useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Stethoscope, Search, Phone, UserPlus, Briefcase, DollarSign, Building2, Calendar, Edit, Clock, Eye, LayoutGrid, List } from 'lucide-react'
import { AddDoctorModal, EditDoctorModal, ViewDoctorModal } from '@/features/doctors/components'
import { useToast, Pagination } from '@/shared/components/ui'
import { useDoctors, useInvalidateQueries } from '@/hooks/useData'
import { useDebounce } from '@/hooks/useDebounce'

function DoctorsPageInner() {
  const searchParams = useSearchParams()
  const toast = useToast()
  const [searchName, setSearchName] = useState('')
  const [searchPhone, setSearchPhone] = useState('')
  const [searchSpecialization, setSearchSpecialization] = useState('')
  const [searchDepartment, setSearchDepartment] = useState('')
  const [viewMode, setViewMode] = useState('card') // 'list' or 'card'

  // Debounce search inputs
  const debouncedSearchName = useDebounce(searchName, 300)
  const debouncedSearchPhone = useDebounce(searchPhone, 300)
  const debouncedSearchSpecialization = useDebounce(searchSpecialization, 300)
  const debouncedSearchDepartment = useDebounce(searchDepartment, 300)

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedDoctorId, setSelectedDoctorId] = useState(null)

  // Check for action parameter to open add modal
  useEffect(() => {
    const action = searchParams.get('action')
    if (action === 'add') {
      setShowAddModal(true)
    }
  }, [searchParams])

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(9)

  // Fetch doctors with React Query (cached)
  const { data: doctorsData, isLoading: loading } = useDoctors({ page: 1, limit: 200 })
  const { invalidateDoctors } = useInvalidateQueries()

  const doctors = doctorsData?.data || []

  // Memoize stats calculation
  const stats = useMemo(() => {
    const total = doctors.length
    const specialists = doctors.filter(d => d.specialization).length
    const now = new Date()
    const newThisMonth = doctors.filter(d => {
      const joined = new Date(d.date_of_joining)
      return joined.getMonth() === now.getMonth() && joined.getFullYear() === now.getFullYear()
    }).length
    const available = doctors.filter(d => d.status === 'Active').length

    return { total, specialists, newThisMonth, available }
  }, [doctors])

  // Memoize filtered doctors
  const filteredDoctors = useMemo(() => {
    let filtered = [...doctors]

    if (debouncedSearchName.trim()) {
      filtered = filtered.filter(d =>
        d.name?.toLowerCase().includes(debouncedSearchName.toLowerCase())
      )
    }

    if (debouncedSearchPhone.trim()) {
      filtered = filtered.filter(d =>
        d.phone?.includes(debouncedSearchPhone)
      )
    }

    if (debouncedSearchSpecialization.trim()) {
      filtered = filtered.filter(d =>
        d.specialization?.toLowerCase().includes(debouncedSearchSpecialization.toLowerCase())
      )
    }

    if (debouncedSearchDepartment.trim()) {
      filtered = filtered.filter(d =>
        d.department?.toLowerCase().includes(debouncedSearchDepartment.toLowerCase())
      )
    }

    return filtered
  }, [doctors, debouncedSearchName, debouncedSearchPhone, debouncedSearchSpecialization, debouncedSearchDepartment])

  const handleDoctorAdded = () => {
    setShowAddModal(false)
    invalidateDoctors()
    toast.success('Doctor added successfully')
  }

  const handleDoctorUpdated = () => {
    setShowEditModal(false)
    invalidateDoctors()
    toast.success('Doctor updated successfully')
  }


  const getInitials = (name) => {
    if (!name) return 'DR'
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0]
    }
    return name.substring(0, 2).toUpperCase()
  }

  // Calculate pagination
  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedDoctors = filteredDoctors.slice(startIndex, endIndex)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Doctor Management</h1>
          <p className="text-slate-600 mt-1">Manage and view all doctor profiles</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl"
        >
          <UserPlus className="w-5 h-5" />
          <span className="font-medium">Add New Doctor</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Total Doctors</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.total}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Specialists</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.specialists}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">New This Month</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.newThisMonth}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Currently Available</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.available}</p>
        </div>
      </div>

      {/* Search Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by phone..."
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Stethoscope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by specialization..."
              value={searchSpecialization}
              onChange={(e) => setSearchSpecialization(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by department..."
              value={searchDepartment}
              onChange={(e) => setSearchDepartment(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {filteredDoctors.length} Results
          </span>
          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-sm transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-sm'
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
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Card
            </button>
          </div>
        </div>
      </div>

      {/* Doctors List/Cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredDoctors.length > 0 ? (
        <>
        {viewMode === 'card' ? (
          /* Card View - Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedDoctors.map((doctor) => {
            const getStatusColor = (status) => {
              switch(status) {
                case 'Active': return 'bg-green-500'
                case 'On Leave': return 'bg-yellow-500'
                case 'Inactive': return 'bg-gray-500'
                default: return 'bg-gray-500'
              }
            }

            const getStatusBadge = (status) => {
              switch(status) {
                case 'Active': return 'bg-green-100 text-green-700'
                case 'On Leave': return 'bg-yellow-100 text-yellow-700'
                case 'Inactive': return 'bg-gray-100 text-gray-700'
                default: return 'bg-gray-100 text-gray-700'
              }
            }

            const renderStars = (rating) => {
              const stars = []
              const ratingValue = parseFloat(rating) || 0
              for (let i = 1; i <= 5; i++) {
                stars.push(
                  <svg
                    key={i}
                    className={`w-4 h-4 ${i <= ratingValue ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 fill-gray-300'}`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                )
              }
              return stars
            }

            return (
              <div
                key={doctor.id}
                className="group relative bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:border-transparent"
              >
                {/* Gradient Border Effect on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
                     style={{ padding: '2px' }}>
                </div>

                <div className="relative bg-white rounded-2xl p-6">
                  {/* Doctor Photo/Avatar */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="relative">
                      {doctor.image_url ? (
                        <img
                          src={doctor.image_url}
                          alt={doctor.name}
                          className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 via-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg border-4 border-white">
                          {getInitials(doctor.name)}
                        </div>
                      )}
                      {/* Status Indicator */}
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 ${getStatusColor(doctor.status)} border-4 border-white rounded-full shadow-md`}></div>
                    </div>

                    {/* Status Badge */}
                    <span className={`px-3 py-1 ${getStatusBadge(doctor.status)} rounded-full text-xs font-semibold`}>
                      {doctor.status || 'Active'}
                    </span>
                  </div>

                  {/* Doctor Name */}
                  <h3 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all">
                    {doctor.name || 'N/A'}
                  </h3>

                  {/* Specialization with Icon */}
                  <div className="flex items-center gap-2 mb-3">
                    <Stethoscope className="w-4 h-4 text-blue-600" />
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 rounded-full text-sm font-semibold border border-blue-200">
                      {doctor.specialization || 'General'}
                    </span>
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex gap-0.5">
                      {renderStars(doctor.rating)}
                    </div>
                    <span className="text-sm text-slate-600 font-medium">
                      {parseFloat(doctor.rating || 0).toFixed(1)}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="space-y-3 mb-5">
                    {/* Department Badge */}
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-slate-700 font-medium">{doctor.department || 'General'}</span>
                    </div>

                    {/* Experience */}
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-slate-700">
                        <span className="font-bold text-emerald-600">{doctor.experience_years || 0}</span> years experience
                      </span>
                    </div>

                    {/* Consultation Fee */}
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-slate-700">
                        Fee: <span className="font-bold text-green-600">PKR {(doctor.consultation_fee || 0).toLocaleString()}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t border-slate-200">
                    <button
                      onClick={() => {
                        setSelectedDoctorId(doctor.id)
                        setShowViewModal(true)
                      }}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all font-medium text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDoctorId(doctor.id)
                        setShowEditModal(true)
                      }}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all font-medium text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">NAME</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">SPECIALIZATION</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">DEPARTMENT</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">PHONE</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">STATUS</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">FEE</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">RATING</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedDoctors.map((doctor, index) => (
                    <tr key={doctor.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{startIndex + index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{doctor.name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {doctor.specialization || 'General'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{doctor.department || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{doctor.phone || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          doctor.status === 'Active' ? 'bg-green-100 text-green-700' :
                          doctor.status === 'On Leave' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {doctor.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        PKR {(doctor.consultation_fee || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        ⭐ {parseFloat(doctor.rating || 0).toFixed(1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedDoctorId(doctor.id)
                              setShowViewModal(true)
                            }}
                            className="text-purple-600 hover:text-purple-800 font-medium"
                          >
                            View
                          </button>
                          <button
                            onClick={() => {
                              setSelectedDoctorId(doctor.id)
                              setShowEditModal(true)
                            }}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredDoctors.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            itemsPerPageOptions={[6, 9, 12, 18, 24, 50, 100]}
          />
        </div>
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <Stethoscope className="w-16 h-16 mx-auto mb-4 opacity-50 text-slate-400" />
          <p className="text-lg font-medium text-slate-900">No doctors found</p>
          <p className="text-sm text-slate-500">Try adjusting your search filters</p>
        </div>
      )}

      {/* Modals */}
      <AddDoctorModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={handleDoctorAdded}
      />
      <EditDoctorModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedDoctorId(null)
        }}
        onSuccess={handleDoctorAdded}
        doctorId={selectedDoctorId}
      />
      <ViewDoctorModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false)
          setSelectedDoctorId(null)
        }}
        doctorId={selectedDoctorId}
      />
    </div>
  )
}

export default function DoctorsPage() {
  // Wrap the component that uses useSearchParams in a Suspense boundary per Next.js guidance
  // https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <DoctorsPageInner />
    </Suspense>
  )
}
