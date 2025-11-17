"use client";

import { Suspense, useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  Search,
  Plus,
  X,
  CheckCircle,
  XCircle,
  Clock,
  UserX,
  Eye,
  Ban,
  List,
} from "lucide-react";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import {
  AddAppointmentModal,
  ViewAppointmentModal,
} from "@/features/appointments/components";
import {
  useToast,
  ConfirmDialog,
  Pagination,
  DateRangePicker,
  CalendarView,
} from "@/shared/components/ui";
import { useAppointments, useInvalidateQueries } from "@/hooks/useData";
import { useDebounce } from "@/hooks/useDebounce";
import { db } from "@/lib/supabase";

function AppointmentsPageInner() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const [dateFilter, setDateFilter] = useState("All Dates");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchPatient, setSearchPatient] = useState("");
  const [searchDoctor, setSearchDoctor] = useState("");

  // Debounce search inputs
  const debouncedSearchPatient = useDebounce(searchPatient, 300);
  const debouncedSearchDoctor = useDebounce(searchDoctor, 300);

  // Custom date range states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState(null);
  const [customEndDate, setCustomEndDate] = useState(null);

  // View mode state
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'calendar'

  // Handle view mode change with automatic date filter adjustment
  const handleViewModeChange = (newViewMode) => {
    setViewMode(newViewMode);

    // Automatically adjust date filter based on view mode
    if (newViewMode === "list" && dateFilter === "All Dates") {
      setDateFilter("Today");
    } else if (
      newViewMode === "calendar" &&
      (dateFilter === "Today" || dateFilter === "Tomorrow")
    ) {
      setDateFilter("All Dates");
    }
  };

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Confirm dialog states
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Fetch appointments with event-based data synchronization
  const { data: appointmentsData, isLoading } = useAppointments({
    page: 1,
    limit: 1000,
  });
  const { invalidateAppointments } = useInvalidateQueries();

  const appointments = appointmentsData || [];

  // Calculate stats with memoization
  const stats = useMemo(() => {
    const total = appointments.length;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAppointments = appointments.filter((a) => {
      const appDate = new Date(a.appointment_date);
      appDate.setHours(0, 0, 0, 0);
      return appDate.getTime() === today.getTime();
    }).length;

    const completed = appointments.filter(
      (a) => a.status === "Completed"
    ).length;
    const cancelled = appointments.filter(
      (a) => a.status === "Cancelled"
    ).length;

    return { total, today: todayAppointments, completed, cancelled };
  }, [appointments]);

  // Check for appointmentId in URL parameters and auto-open view modal
  useEffect(() => {
    const appointmentId = searchParams.get("appointmentId");

    if (appointmentId && appointments.length > 0 && !isLoading) {
      // Verify the appointment exists (ID is a UUID string, not a number)
      const appointmentExists = appointments.some(
        (a) => a.id === appointmentId
      );

      if (appointmentExists) {
        setSelectedAppointmentId(appointmentId);
        setShowViewModal(true);
        // Clear the URL parameter after a small delay to ensure modal opens
        setTimeout(() => {
          router.replace("/appointments", { scroll: false });
        }, 100);
      }
    }
  }, [searchParams, appointments, isLoading, router]);

  // Check for action parameter to open add modal
  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "add") {
      setShowAddModal(true);
    }
  }, [searchParams]);

  // Memoize filtered appointments
  const filteredAppointments = useMemo(() => {
    let filtered = [...appointments];

    // Apply date filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dateFilter === "Today") {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filtered = filtered.filter((a) => {
        const appDate = new Date(a.appointment_date);
        return appDate >= today && appDate < tomorrow;
      });
    } else if (dateFilter === "Tomorrow") {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);
      filtered = filtered.filter((a) => {
        const appDate = new Date(a.appointment_date);
        return appDate >= tomorrow && appDate < dayAfter;
      });
    } else if (dateFilter === "This Week") {
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() + 7);
      filtered = filtered.filter((a) => {
        const appDate = new Date(a.appointment_date);
        return appDate >= today && appDate < weekEnd;
      });
    } else if (dateFilter === "This Month") {
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      filtered = filtered.filter((a) => {
        const appDate = new Date(a.appointment_date);
        return appDate >= today && appDate < monthEnd;
      });
    } else if (dateFilter === "Custom" && customStartDate && customEndDate) {
      filtered = filtered.filter((a) => {
        const appDate = new Date(a.appointment_date);
        return isWithinInterval(appDate, {
          start: startOfDay(customStartDate),
          end: endOfDay(customEndDate),
        });
      });
    }

    // Apply status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((a) => a.status === statusFilter);
    }

    // Apply patient search (debounced)
    if (debouncedSearchPatient.trim()) {
      filtered = filtered.filter((a) =>
        a.patients?.name
          ?.toLowerCase()
          .includes(debouncedSearchPatient.toLowerCase())
      );
    }

    // Apply doctor search (debounced)
    if (debouncedSearchDoctor.trim()) {
      filtered = filtered.filter((a) =>
        a.doctors?.name
          ?.toLowerCase()
          .includes(debouncedSearchDoctor.toLowerCase())
      );
    }

    return filtered;
  }, [
    appointments,
    dateFilter,
    statusFilter,
    debouncedSearchPatient,
    debouncedSearchDoctor,
    customStartDate,
    customEndDate,
  ]);

  const handleDateFilterChange = (option) => {
    setDateFilter(option);
    if (option === "Custom") {
      setShowDatePicker(true);
    } else {
      setShowDatePicker(false);
      setCustomStartDate(null);
      setCustomEndDate(null);
    }
  };

  const handleCustomDateChange = (startDate, endDate) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
    setShowDatePicker(false);
  };

  const handleClearFilters = () => {
    setDateFilter("All Dates");
    setStatusFilter("All");
    setSearchPatient("");
    setSearchDoctor("");
    setCustomStartDate(null);
    setCustomEndDate(null);
    setShowDatePicker(false);
  };

  const dateFilterOptions = [
    "All Dates",
    "Today",
    "Tomorrow",
    "This Week",
    "This Month",
    "Custom",
  ];
  const statusFilterOptions = [
    "All",
    "Scheduled",
    "Completed",
    "Cancelled",
    "No Show",
  ];

  const handleViewAppointment = (appointmentId) => {
    setSelectedAppointmentId(appointmentId);
    setShowViewModal(true);
  };

  const handleCancelAppointment = (appointmentId) => {
    setAppointmentToCancel(appointmentId);
    setShowCancelConfirm(true);
  };

  const confirmCancelAppointment = async () => {
    try {
      setCancelLoading(true);
      await db.appointments.update(appointmentToCancel, {
        status: "Cancelled",
      });
      toast.success("Appointment cancelled successfully");
      setShowCancelConfirm(false);
      setAppointmentToCancel(null);
      invalidateAppointments();
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      toast.error("Failed to cancel appointment. Please try again.");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await db.appointments.update(appointmentId, { status: newStatus });
      toast.success(`Appointment status updated to ${newStatus}`);
      invalidateAppointments();
    } catch (error) {
      console.error("Error updating appointment status:", error);
      toast.error("Failed to update appointment status. Please try again.");
    }
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      Scheduled: "bg-primary/10 text-primary-dark hover:bg-primary/20",
      Completed: "bg-secondary/10 text-secondary-dark hover:bg-secondary/20",
      Cancelled: "bg-red-100 text-red-800 hover:bg-red-200",
      "No Show": "bg-accent/10 text-accent-dark hover:bg-accent/20",
    };
    return (
      statusStyles[status] || "bg-slate-100 text-slate-800 hover:bg-slate-200"
    );
  };

  // Calculate pagination
  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAppointments = filteredAppointments.slice(
    startIndex,
    endIndex
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Appointments</h1>
          <p className="text-slate-600 mt-1">Manage patient appointments</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-secondary to-secondary-dark text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Schedule Appointment</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Total Appointments
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.total}
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Today's Appointments
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.today}
          </p>
        </div>

        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Completed</h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.completed}
          </p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <XCircle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Cancelled</h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.cancelled}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
        {/* View Toggle and Date Filter */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Date Filter
            </label>
          </div>
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => handleViewModeChange("list")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => handleViewModeChange("calendar")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
                viewMode === "calendar"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Calendar className="w-4 h-4" />
              Calendar
            </button>
          </div>
        </div>

        {/* Date Filter Tabs */}
        <div>
          <div className="flex flex-wrap gap-2">
            {dateFilterOptions.map((option) => (
              <div key={option} className="relative">
                <button
                  onClick={() => handleDateFilterChange(option)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    dateFilter === option
                      ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {option}
                  {option === "Custom" && customStartDate && customEndDate && (
                    <span className="ml-2 text-xs opacity-90">
                      ({format(customStartDate, "MMM dd")} -{" "}
                      {format(customEndDate, "MMM dd")})
                    </span>
                  )}
                </button>
                {option === "Custom" && showDatePicker && (
                  <DateRangePicker
                    startDate={customStartDate}
                    endDate={customEndDate}
                    onDateChange={handleCustomDateChange}
                    onClose={() => setShowDatePicker(false)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Search Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by patient..."
              value={searchPatient}
              onChange={(e) => setSearchPatient(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by doctor..."
              value={searchDoctor}
              onChange={(e) => setSearchDoctor(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Status
          </label>
          <div className="flex flex-wrap gap-2">
            {statusFilterOptions.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  statusFilter === status
                    ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Results and Clear */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <span className="text-sm text-slate-600">
            {filteredAppointments.length} appointments
          </span>
          <button
            onClick={handleClearFilters}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Appointments List or Calendar View */}
      {viewMode === "calendar" ? (
        <CalendarView
          items={filteredAppointments}
          onItemClick={handleViewAppointment}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      SR
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      DATE & TIME
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      PATIENT
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      DOCTOR
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      REASON
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      STATUS
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedAppointments.map((appointment, index) => (
                    <tr
                      key={appointment.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {appointment.appointment_date
                          ? format(
                              new Date(appointment.appointment_date),
                              "MMM dd, yyyy h:mm a"
                            )
                          : "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {appointment.patients?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {appointment.doctors?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {appointment.reason || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <select
                          value={appointment.status || "Scheduled"}
                          onChange={(e) =>
                            handleStatusChange(appointment.id, e.target.value)
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-medium border-0 outline-none cursor-pointer transition-colors ${getStatusBadge(
                            appointment.status
                          )}`}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="No Show">No Show</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              handleViewAppointment(appointment.id)
                            }
                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleCancelAppointment(appointment.id)
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancel Appointment"
                            disabled={
                              appointment.status === "Cancelled" ||
                              appointment.status === "Completed"
                            }
                          >
                            <Ban className="w-4 h-4" />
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
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">
                No appointments found matching the filters
              </p>
              <p className="text-sm">Try adjusting your search criteria</p>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && filteredAppointments.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredAppointments.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          )}
        </div>
      )}

      {/* Modals */}
      <AddAppointmentModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={invalidateAppointments}
      />
      <ViewAppointmentModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedAppointmentId(null);
        }}
        appointmentId={selectedAppointmentId}
        onUpdate={invalidateAppointments}
      />

      {/* Confirm Cancel Dialog */}
      <ConfirmDialog
        isOpen={showCancelConfirm}
        onClose={() => {
          if (!cancelLoading) {
            setShowCancelConfirm(false);
            setAppointmentToCancel(null);
          }
        }}
        onConfirm={confirmCancelAppointment}
        title="Cancel Appointment"
        message={(() => {
          const appointment = appointments.find(
            (apt) => apt.id === appointmentToCancel
          );
          if (appointment) {
            const dateTime = new Date(
              appointment.appointment_date
            ).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            });
            return `Are you sure you want to cancel the appointment for ${
              appointment.patients?.name || "this patient"
            } with ${
              appointment.doctors?.name || "the doctor"
            } scheduled on ${dateTime}? The patient will need to reschedule.`;
          }
          return "Are you sure you want to cancel this appointment? The patient will need to reschedule.";
        })()}
        confirmText="Yes, Cancel Appointment"
        cancelText="No, Keep It"
        type="danger"
        loading={cancelLoading}
      />
    </div>
  );
}

export default function AppointmentsPage() {
  // Wrap the component that uses useSearchParams in a Suspense boundary per Next.js guidance
  // https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <AppointmentsPageInner />
    </Suspense>
  );
}
