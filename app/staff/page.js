'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/supabase'
import { UserCog, Search, Users, UserCheck, UserX, Briefcase, Plus, Edit, Eye } from 'lucide-react'
import { AddStaffModal, EditStaffModal, ViewStaffModal } from '@/features/staff/components'
import { useToast, Pagination } from '@/shared/components/ui'

export default function StaffPage() {
  const toast = useToast()
  const [staff, setStaff] = useState([])
  const [filteredStaff, setFilteredStaff] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    onLeave: 0,
    roles: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchName, setSearchName] = useState('')
  const [roleFilter, setRoleFilter] = useState('All Roles')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedStaffId, setSelectedStaffId] = useState(null)

  useEffect(() => {
    loadStaff()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [staff, searchName, roleFilter])

  const loadStaff = async () => {
    try {
      setLoading(true)
      const { data: staffData } = await db.staff.getAll({ page: 1, limit: 200 })
      setStaff(staffData)

      // Calculate stats
      const total = staffData.length
      const active = staffData.filter(s => s.status === 'Active').length
      const onLeave = staffData.filter(s => s.status === 'On Leave').length
      const uniqueRoles = [...new Set(staffData.map(s => s.role).filter(Boolean))].length

      setStats({ total, active, onLeave, roles: uniqueRoles })
    } catch (error) {
      console.error('Error loading staff:', error)
      toast.error('Failed to load staff. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...staff]

    // Apply name search
    if (searchName.trim()) {
      filtered = filtered.filter(s =>
        s.name?.toLowerCase().includes(searchName.toLowerCase())
      )
    }

    // Apply role filter
    if (roleFilter !== 'All Roles') {
      filtered = filtered.filter(s => s.role === roleFilter)
    }

    setFilteredStaff(filtered)
  }

  const roleOptions = ['All Roles', 'Nurse', 'Receptionist', 'Technician']

  // Calculate pagination
  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedStaff = filteredStaff.slice(startIndex, endIndex)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Staff Management</h1>
          <p className="text-slate-600 mt-1">Manage hospital staff members</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Add New Staff</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Total Staff</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.total}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Active Staff</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.active}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <UserX className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">On Leave</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.onLeave}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Different Roles</h3>
          <p className="text-3xl font-bold">{loading ? '...' : stats.roles}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="space-y-4">
          {/* Search by Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
            <div className="flex flex-wrap gap-2">
              {roleOptions.map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    roleFilter === role
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <div className="pt-4 border-t border-slate-200">
            <span className="text-sm text-slate-600">{filteredStaff.length} results</span>
          </div>
        </div>
      </div>

      {/* Staff List/Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredStaff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">SR</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">NAME</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">ROLE</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">EMAIL</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">PHONE</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">STATUS</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">SALARY</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedStaff.map((member, index) => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{startIndex + index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{member.name || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                        {member.role || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{member.email || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{member.phone || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        member.status === 'Active' ? 'bg-green-100 text-green-700' :
                        member.status === 'On Leave' ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {member.status || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {member.salary ? `PKR ${member.salary}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedStaffId(member.id)
                            setShowViewModal(true)
                          }}
                          className="text-purple-600 hover:text-purple-800 font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => {
                            setSelectedStaffId(member.id)
                            setShowEditModal(true)
                          }}
                          className="text-indigo-600 hover:text-indigo-800 font-medium"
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
        ) : (
          <div className="text-center py-12 text-slate-500">
            <UserCog className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No staff members found</p>
            <p className="text-sm">Try adjusting your search filters or add new staff members</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredStaff.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredStaff.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>

      {/* Modals */}
      <AddStaffModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadStaff}
      />
      <EditStaffModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedStaffId(null)
        }}
        onSuccess={loadStaff}
        staffId={selectedStaffId}
      />
      <ViewStaffModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false)
          setSelectedStaffId(null)
        }}
        staffId={selectedStaffId}
      />
    </div>
  )
}
