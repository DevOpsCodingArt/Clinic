"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  Search,
  Phone,
  Trash2,
  Eye,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  Droplet,
  User,
} from "lucide-react";
import { ViewPatientModal } from "@/features/patients/components";
import {
  useToast,
  ConfirmDialog,
  Pagination,
  PersonAvatar,
} from "@/shared/components/ui";
import {
  usePatients,
  usePatientStats,
  useDeletePatient,
  useInvalidateQueries,
} from "@/hooks/useData";
import { useDebounce } from "@/hooks/useDebounce";

function PatientsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [searchName, setSearchName] = useState("");
  const [searchMR, setSearchMR] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'card'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Confirm dialog states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);

  // Debounce search inputs for better performance
  const debouncedSearchName = useDebounce(searchName, 300);
  const debouncedSearchMR = useDebounce(searchMR, 300);
  const debouncedSearchPhone = useDebounce(searchPhone, 300);

  // Fetch patients with event-based data synchronization
  const { data: patientsData, isLoading } = usePatients({
    page: 1,
    limit: 500,
  });
  const { data: stats } = usePatientStats();

  // Delete mutation with automatic refetch
  const deleteMutation = useDeletePatient();
  const { invalidatePatients } = useInvalidateQueries();

  // Memoize filtered patients to avoid unnecessary recalculations
  const filteredPatients = useMemo(() => {
    let filtered = patientsData || [];

    // Apply gender filter
    if (genderFilter !== "All") {
      filtered = filtered.filter((p) => p.gender === genderFilter);
    }

    // Apply name search
    if (debouncedSearchName.trim()) {
      filtered = filtered.filter((p) =>
        p.name?.toLowerCase().includes(debouncedSearchName.toLowerCase())
      );
    }

    // Apply MR number search
    if (debouncedSearchMR.trim()) {
      filtered = filtered.filter((p) =>
        p.mr_number?.toLowerCase().includes(debouncedSearchMR.toLowerCase())
      );
    }

    // Apply phone search
    if (debouncedSearchPhone.trim()) {
      filtered = filtered.filter((p) =>
        p.phone?.includes(debouncedSearchPhone)
      );
    }

    return filtered;
  }, [
    patientsData,
    genderFilter,
    debouncedSearchName,
    debouncedSearchMR,
    debouncedSearchPhone,
  ]);

  const handleDelete = (id) => {
    setPatientToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(patientToDelete);
      toast.success("Patient deleted successfully");
      setShowDeleteConfirm(false);
      setPatientToDelete(null);
    } catch (error) {
      console.error("Error deleting patient:", error);
      toast.error("Failed to delete patient. Please try again.");
    }
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setShowViewModal(true);
  };

  const handlePatientUpdate = (updatedPatient) => {
    setSelectedPatient(updatedPatient);
    invalidatePatients(); // Refresh patients and stats
  };

  const genderButtons = ["All", "Male", "Female", "Other"];

  // Calculate pagination
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Patient Management
          </h1>
          <p className="text-slate-600 mt-1">
            Manage and view all patient records
          </p>
        </div>
        <a
          href="/patients/add"
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-lg hover:shadow-xl"
        >
          <Users className="w-5 h-5" />
          <span className="font-medium">Add New Patient</span>
        </a>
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
            Total Patients
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats?.total || 0}
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Male Patients
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats?.male || 0}
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Female Patients
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats?.female || 0}
          </p>
        </div>

        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            New This Month
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats?.thisMonth || 0}
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by MR number..."
              value={searchMR}
              onChange={(e) => setSearchMR(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by phone..."
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Gender Filter Buttons and View Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {genderButtons.map((gender) => (
              <button
                key={gender}
                onClick={() => setGenderFilter(gender)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  genderFilter === gender
                    ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {gender}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "list"
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="List View"
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("card")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "card"
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">
            All Patients ({filteredPatients.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredPatients.length > 0 ? (
          viewMode === "list" ? (
            /* List View */
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      SR
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      MR NUMBER
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      NAME
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      GENDER
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      PHONE
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      BLOOD GROUP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      CITY
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedPatients.map((patient, index) => (
                    <tr
                      key={patient.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary">
                        {patient.mr_number || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {patient.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {patient.gender || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {patient.phone || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {patient.blood_group || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {patient.city || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleViewPatient(patient)}
                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(patient.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            /* Card View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
              {paginatedPatients.map((patient) => {
                const genderColor =
                  patient.gender === "Male"
                    ? {
                        gradient: "from-primary to-primary",
                        bg: "bg-primary/5",
                        text: "text-primary-dark",
                        accent: "bg-primary",
                      }
                    : patient.gender === "Female"
                    ? {
                        gradient: "from-primary to-primary-dark",
                        bg: "bg-primary/5",
                        text: "text-primary-dark",
                        accent: "bg-primary",
                      }
                    : {
                        gradient: "from-primary to-primary",
                        bg: "bg-primary/5",
                        text: "text-primary-dark",
                        accent: "bg-primary",
                      };

                return (
                  <div
                    key={patient.id}
                    className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200 hover:border-transparent"
                  >
                    {/* Colorful Top Accent Bar */}
                    <div
                      className={`h-1.5 bg-gradient-to-r ${genderColor.gradient}`}
                    ></div>

                    {/* Card Content */}
                    <div className="p-6">
                      {/* Header with Avatar */}
                      <div className="flex items-start gap-4 mb-5">
                        {/* Large Avatar with Hover Effect */}
                        <div className="relative transition-transform group-hover:scale-110">
                          <PersonAvatar
                            role="patient"
                            gender={patient.gender}
                            size="lg"
                            className="shadow-lg group-hover:shadow-xl"
                          />
                          <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none"></div>
                        </div>

                        {/* Name and MR */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg text-slate-900 mb-1 truncate group-hover:text-primary transition-colors">
                            {patient.name || "N/A"}
                          </h3>
                          <div
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${genderColor.bg} ${genderColor.text} text-xs font-semibold`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${genderColor.accent}`}
                            ></span>
                            {patient.mr_number || "N/A"}
                          </div>
                        </div>
                      </div>

                      {/* Info Grid with Icons */}
                      <div className="space-y-3 mb-5">
                        {/* Gender Badge */}
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${genderColor.bg}`}>
                            <User className={`w-4 h-4 ${genderColor.text}`} />
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-sm text-slate-500 font-medium">
                              Gender
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${genderColor.bg} ${genderColor.text}`}
                            >
                              {patient.gender || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Phone */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-secondary/5">
                            <Phone className="w-4 h-4 text-secondary" />
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-sm text-slate-500 font-medium">
                              Phone
                            </span>
                            <span className="text-sm text-slate-900 font-medium truncate ml-2">
                              {patient.phone || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Blood Group */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-red-50">
                            <Droplet className="w-4 h-4 text-red-600" />
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-sm text-slate-500 font-medium">
                              Blood Group
                            </span>
                            <span className="text-sm text-red-700 font-bold">
                              {patient.blood_group || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* City */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-accent/5">
                            <MapPin className="w-4 h-4 text-accent" />
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-sm text-slate-500 font-medium">
                              City
                            </span>
                            <span className="text-sm text-slate-900 font-medium truncate ml-2">
                              {patient.city || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-4 border-t border-slate-100">
                        <button
                          onClick={() => handleViewPatient(patient)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary text-white rounded-lg hover:from-primary hover:to-primary-dark transition-all shadow-md hover:shadow-lg font-semibold text-sm group/btn"
                        >
                          <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                          View
                        </button>
                        <button
                          onClick={() => handleDelete(patient.id)}
                          className="px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all font-semibold text-sm border border-red-200 hover:border-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Decorative Gradient Overlay on Hover */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${genderColor.gradient} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`}
                    ></div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="text-center py-12 text-slate-500">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No patients found</p>
            <p className="text-sm">Try adjusting your search filters</p>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && filteredPatients.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPatients.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>

      {/* View Patient Modal */}
      <ViewPatientModal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        patient={selectedPatient}
        onUpdate={handlePatientUpdate}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setPatientToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Patient"
        message="Are you sure you want to delete this patient? This action cannot be undone and will permanently remove all patient data."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}

export default function PatientsPage() {
  // Wrap the component that uses useSearchParams in a Suspense boundary per Next.js guidance
  // https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <PatientsPageInner />
    </Suspense>
  );
}
