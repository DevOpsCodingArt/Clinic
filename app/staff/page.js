"use client";

import { useEffect, useState, useMemo } from "react";
import {
  UserCog,
  Search,
  Users,
  UserCheck,
  UserX,
  Briefcase,
  Plus,
  Edit,
  Eye,
  LayoutGrid,
  List,
  Trash2,
} from "lucide-react";
import {
  AddStaffModal,
  EditStaffModal,
  ViewStaffModal,
} from "@/features/staff/components";
import {
  useToast,
  Pagination,
  PersonAvatar,
  ConfirmDialog,
} from "@/shared/components/ui";
import { useStaff, useDeleteStaff } from "@/hooks/useData";

export default function StaffPage() {
  const toast = useToast();
  const [searchName, setSearchName] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'card'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  // Fetch staff with event-based data synchronization
  const { data: staff, isLoading: loading } = useStaff({ page: 1, limit: 200 });
  const { mutate: deleteStaff, isPending: isDeleting } = useDeleteStaff();

  // Calculate stats and filter staff
  const { stats, filteredStaff } = useMemo(() => {
    const staffArray = staff || [];

    // Calculate stats
    const total = staffArray.length;
    const active = staffArray.filter((s) => s.status === "Active").length;
    const onLeave = staffArray.filter((s) => s.status === "On Leave").length;
    const uniqueRoles = [
      ...new Set(staffArray.map((s) => s.role).filter(Boolean)),
    ].length;

    // Apply filters
    let filtered = [...staffArray];

    if (searchName.trim()) {
      filtered = filtered.filter((s) =>
        s.name?.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (roleFilter !== "All Roles") {
      filtered = filtered.filter((s) => s.role === roleFilter);
    }

    // Sort by updated_at descending (latest first)
    filtered.sort((a, b) => {
      const dateA = new Date(a.updated_at || a.created_at || 0);
      const dateB = new Date(b.updated_at || b.created_at || 0);
      return dateB - dateA; // Descending order
    });

    return {
      stats: { total, active, onLeave, roles: uniqueRoles },
      filteredStaff: filtered,
    };
  }, [staff, searchName, roleFilter]);

  const roleOptions = ["All Roles", "Nurse", "Receptionist", "Technician"];

  const handleDeleteClick = (staffMember) => {
    setStaffToDelete(staffMember);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!staffToDelete) return;

    try {
      await deleteStaff(staffToDelete.id);
      toast.success("Staff member deleted successfully");
      setShowDeleteConfirm(false);
      setStaffToDelete(null);
    } catch (error) {
      console.error("Error deleting staff:", error);
      toast.error("Failed to delete staff member");
    }
  };

  // Calculate pagination
  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStaff = filteredStaff.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Staff Management
          </h1>
          <p className="text-slate-600 mt-1">Manage hospital staff members</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Add New Staff</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Total Staff
          </h3>
          <p className="text-3xl font-bold">{loading ? "..." : stats.total}</p>
        </div>

        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Active Staff
          </h3>
          <p className="text-3xl font-bold">{loading ? "..." : stats.active}</p>
        </div>

        <div className="bg-gradient-to-br from-accent to-accent rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <UserX className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">On Leave</h3>
          <p className="text-3xl font-bold">
            {loading ? "..." : stats.onLeave}
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Different Roles
          </h3>
          <p className="text-3xl font-bold">{loading ? "..." : stats.roles}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="space-y-4">
          {/* Search by Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          {/* Role Filter and View Toggle */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">
                Role
              </label>
              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-sm transition-all ${
                    viewMode === "list"
                      ? "bg-white text-primary shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <List className="w-4 h-4" />
                  List
                </button>
                <button
                  onClick={() => setViewMode("card")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-sm transition-all ${
                    viewMode === "card"
                      ? "bg-white text-primary shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  Card
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {roleOptions.map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    roleFilter === role
                      ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <div className="pt-4 border-t border-slate-200">
            <span className="text-sm text-slate-600">
              {filteredStaff.length} results
            </span>
          </div>
        </div>
      </div>

      {/* Staff List/Cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredStaff.length > 0 ? (
        <>
          {viewMode === "list" ? (
            /* List View - Table */
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        SR
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        NAME
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        ROLE
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        EMAIL
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        PHONE
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        SALARY
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                        ACTIONS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedStaff.map((member, index) => (
                      <tr
                        key={member.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                          {startIndex + index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                          {member.name || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          <span className="px-3 py-1 bg-primary/10 text-primary-dark rounded-full text-xs font-medium">
                            {member.role || "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {member.email || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {member.phone || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {member.salary
                            ? `PKR ${member.salary.toLocaleString()}`
                            : "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedStaffId(member.id);
                                setShowViewModal(true);
                              }}
                              className="text-primary hover:text-primary-dark font-medium"
                            >
                              View
                            </button>
                            <button
                              onClick={() => {
                                setSelectedStaffId(member.id);
                                setShowEditModal(true);
                              }}
                              className="text-primary hover:text-primary-dark font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteClick(member)}
                              className="text-red-600 hover:text-red-800 font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Card View - Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedStaff.map((member) => {
                const getInitials = (name) => {
                  if (!name) return "ST";
                  const parts = name.split(" ");
                  if (parts.length >= 2) {
                    return parts[0][0] + parts[1][0];
                  }
                  return name.substring(0, 2).toUpperCase();
                };

                const getStatusColor = (status) => {
                  switch (status) {
                    case "Active":
                      return "bg-secondary";
                    case "On Leave":
                      return "bg-accent";
                    case "Inactive":
                      return "bg-red-500";
                    default:
                      return "bg-gray-500";
                  }
                };

                const getStatusBadge = (status) => {
                  switch (status) {
                    case "Active":
                      return "bg-secondary/10 text-secondary-dark";
                    case "On Leave":
                      return "bg-accent/10 text-accent-dark";
                    case "Inactive":
                      return "bg-red-100 text-red-700";
                    default:
                      return "bg-gray-100 text-gray-700";
                  }
                };

                return (
                  <div
                    key={member.id}
                    className="group relative bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-105"
                  >
                    <div className="relative bg-white rounded-2xl p-6">
                      {/* Staff Photo/Avatar */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="relative">
                          <PersonAvatar
                            role="staff"
                            gender={member.gender}
                            size="xl"
                            className="shadow-lg border-4 border-white"
                          />
                          {/* Status Indicator */}
                          <div
                            className={`absolute -bottom-1 -right-1 w-6 h-6 ${getStatusColor(
                              member.status
                            )} border-4 border-white rounded-full shadow-md`}
                          ></div>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={`px-3 py-1 ${getStatusBadge(
                            member.status
                          )} rounded-full text-xs font-semibold`}
                        >
                          {member.status || "Active"}
                        </span>
                      </div>

                      {/* Staff Name */}
                      <h3 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-primary transition-all">
                        {member.name || "N/A"}
                      </h3>

                      {/* Role with Icon */}
                      <div className="flex items-center gap-2 mb-3">
                        <UserCog className="w-4 h-4 text-primary" />
                        <span className="inline-block px-3 py-1 bg-gradient-to-r from-primary/5 to-primary/5 text-primary-dark rounded-full text-sm font-semibold border border-primary/20">
                          {member.role || "Staff"}
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="space-y-3 mb-5">
                        {/* Email */}
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 text-slate-400">@</div>
                          <span className="text-sm text-slate-700 truncate">
                            {member.email || "No email"}
                          </span>
                        </div>

                        {/* Phone */}
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 text-slate-400">📞</div>
                          <span className="text-sm text-slate-700">
                            {member.phone || "No phone"}
                          </span>
                        </div>

                        {/* Department */}
                        {member.department && (
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-primary" />
                            <span className="text-sm text-slate-700 font-medium">
                              {member.department}
                            </span>
                          </div>
                        )}

                        {/* Salary */}
                        {member.salary && (
                          <div className="flex items-center gap-2 p-2 bg-secondary/5 rounded-lg">
                            <span className="text-sm text-slate-700">
                              Salary:{" "}
                              <span className="font-bold text-secondary">
                                PKR {member.salary.toLocaleString()}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-200">
                        <button
                          onClick={() => {
                            setSelectedStaffId(member.id);
                            setShowViewModal(true);
                          }}
                          className="px-3 py-2.5 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark transition-all font-medium text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => {
                            setSelectedStaffId(member.id);
                            setShowEditModal(true);
                          }}
                          className="px-3 py-2.5 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark transition-all font-medium text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(member)}
                          className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all font-medium text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredStaff.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <UserCog className="w-16 h-16 mx-auto mb-4 opacity-50 text-slate-400" />
          <p className="text-lg font-medium text-slate-900">
            No staff members found
          </p>
          <p className="text-sm text-slate-500">
            Try adjusting your search filters or add new staff members
          </p>
        </div>
      )}

      {/* Modals */}
      <AddStaffModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
      <EditStaffModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedStaffId(null);
        }}
        staffId={selectedStaffId}
      />
      <ViewStaffModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedStaffId(null);
        }}
        onOpenEdit={() => {
          // Close the view drawer and open the top-level edit drawer in parent
          setShowViewModal(false);
          setShowEditModal(true);
        }}
        staffId={selectedStaffId}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Staff Member"
        message={`Are you sure you want to delete ${
          staffToDelete?.name || "this staff member"
        }? This action cannot be undone.`}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={isDeleting}
      />
    </div>
  );
}
