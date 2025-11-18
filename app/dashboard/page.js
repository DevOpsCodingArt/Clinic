"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { StatCard, Modal } from "@/shared/components/ui";
import { useTodayAppointments, useAppointments, useDoctors } from "@/hooks/useData";
import {
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  TrendingUp,
  UserPlus,
  CalendarPlus,
  UserCog,
  Briefcase,
  Clock,
  User,
  Phone,
  Mail,
  MapPin,
  Stethoscope,
  FileText,
  Heart,
  Activity,
} from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const router = useRouter();
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showPatientModal, setShowPatientModal] = useState(false);

  // Fetch today's appointments with React Query (1min cache + auto-refetch)
  const { data: todayAppointments = [], isLoading: loadingToday } = useTodayAppointments();

  // Fetch all appointments for stats (2min cache)
  const { data: allAppointmentsData, isLoading: loadingAll } = useAppointments({ page: 1, limit: 1000 });

  // Fetch doctors count for stats
  const { count: doctorsCount = 0, isLoading: loadingDoctors } = useDoctors({ page: 1, limit: 1 });

  const allAppointments = allAppointmentsData?.data || [];
  const loading = loadingToday || loadingAll || loadingDoctors;

  // Memoize stats calculation
  const stats = useMemo(() => {
    const completed = allAppointments.filter(a => a.status === "Completed").length;
    const cancelled = allAppointments.filter(a => a.status === "Cancelled").length;

    return {
      todayAppointments: todayAppointments.length,
      activeDoctors: doctorsCount,
      completedAppointments: completed,
      cancelledAppointments: cancelled,
    };
  }, [todayAppointments, allAppointments, doctorsCount]);

  // Memoize recent appointments (first 5)
  const recentAppointments = useMemo(() => todayAppointments.slice(0, 5), [todayAppointments]);

  const handleAppointmentClick = (appointment) => {
    // Navigate to appointments page with the appointment ID
    router.push(`/appointments?appointmentId=${appointment.id}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-secondary/10 text-secondary-dark border-secondary/20";
      case "Cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      case "Scheduled":
        return "bg-primary/10 text-primary-dark border-primary/20";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const quickActions = [
    {
      label: "Add Patient",
      icon: UserPlus,
      color: "from-primary to-primary",
      href: "/patients/add",
    },
    {
      label: "Schedule",
      icon: CalendarPlus,
      color: "from-primary to-primary",
      href: "/appointments?action=add",
    },
    {
      label: "Add Doctor",
      icon: UserCog,
      color: "from-secondary to-secondary",
      href: "/doctors?action=add",
    },
    {
      label: "Add Service",
      icon: Briefcase,
      color: "from-accent to-accent",
      href: "/services?action=add",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="text-slate-600 mt-1">
            Welcome back! Here's what's happening today.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Calendar}
          title="Today's Appointments"
          value={stats.todayAppointments}
          subtitle="Today's Schedule"
          gradient={true}
          gradientClass="gradient-info"
          loading={loading}
        />
        <StatCard
          icon={Users}
          title="Active Doctors"
          value={stats.activeDoctors}
          subtitle={
            <span className="flex items-center gap-1 text-white/90">
              <TrendingUp className="w-3 h-3" />
              8% vs last month
            </span>
          }
          gradient={true}
          gradientClass="gradient-purple"
          loading={loading}
        />
        <StatCard
          icon={CheckCircle}
          title="Completed"
          value={stats.completedAppointments}
          subtitle="Appointments"
          gradient={true}
          gradientClass="gradient-success"
          loading={loading}
        />
        <StatCard
          icon={XCircle}
          title="Cancelled"
          value={stats.cancelledAppointments}
          subtitle="Appointments"
          gradient={true}
          gradientClass="gradient-danger"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Appointments */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-primary/5 to-primary/5 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-lg">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">
                  Recent Appointments
                </h2>
                <p className="text-sm text-slate-600">
                  {recentAppointments.length} Total
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : recentAppointments.length > 0 ? (
              <div className="space-y-3">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    onClick={() => handleAppointmentClick(appointment)}
                    className="group relative bg-gradient-to-r from-slate-50 to-primary/5 rounded-xl p-4 border border-slate-200 hover:border-primary/30 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                  >
                    {/* Hover effect background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative">
                          <div className="bg-gradient-to-br from-primary to-primary text-white rounded-full w-14 h-14 flex items-center justify-center font-bold text-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                            {appointment.patients?.name
                              ?.charAt(0)
                              ?.toUpperCase() || "P"}
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-secondary w-4 h-4 rounded-full border-2 border-white"></div>
                        </div>

                        {/* Patient Info */}
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 text-lg group-hover:text-primary transition-colors">
                            {appointment.patients?.name || "Unknown Patient"}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Stethoscope className="w-4 h-4 text-slate-400" />
                            <p className="text-sm text-slate-600 font-medium">
                              {appointment.doctors?.name || "Unknown"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Time and Status */}
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                          <p className="font-bold text-lg text-slate-900">
                            {format(
                              new Date(appointment.appointment_date),
                              "hh:mm a"
                            )}
                          </p>
                          <p className="text-xs text-slate-500 font-medium">
                            {format(
                              new Date(appointment.appointment_date),
                              "MMM dd, yyyy"
                            )}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                            appointment.status
                          )}`}
                        >
                          {appointment.status || "Scheduled"}
                        </span>
                      </div>
                    </div>

                    {/* Click indicator */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Activity className="w-5 h-5 text-primary animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gradient-to-br from-slate-100 to-slate-200 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-10 h-10 text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium">
                  No appointments for today
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Check back later or schedule a new appointment
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-accent/5 to-accent/5 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-accent to-accent p-2.5 rounded-xl shadow-lg">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Quick Actions</h2>
                  <p className="text-xs text-slate-500">
                    Frequently used features
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <a
                    key={index}
                    href={action.href}
                    className={`relative overflow-hidden group bg-gradient-to-br ${action.color} rounded-2xl text-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}
                  >
                    {/* Animated background effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    {/* Content */}
                    <div className="relative z-10 p-6 flex flex-col items-start gap-3">
                      <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                        <Icon className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="font-bold text-base">{action.label}</p>
                        <p className="text-xs text-white/80 mt-0.5">
                          Click to start
                        </p>
                      </div>
                    </div>

                    {/* Decorative circles */}
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4 text-slate-500 text-sm">
        © 2025 Clinical Management System. All rights reserved.
      </div>

      {/* Patient Info Modal */}
      <Modal
        isOpen={showPatientModal}
        onClose={() => {
          setShowPatientModal(false);
          setSelectedAppointment(null);
        }}
        title="Patient Information"
        size="large"
      >
        {selectedAppointment && (
          <div className="space-y-6">
            {/* Patient Header */}
            <div className="flex items-center gap-6 pb-6 border-b border-slate-200">
              <div className="relative">
                <div className="bg-gradient-to-br from-primary to-primary text-white rounded-full w-20 h-20 flex items-center justify-center font-bold text-3xl shadow-xl">
                  {selectedAppointment.patients?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "P"}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-secondary w-6 h-6 rounded-full border-4 border-white"></div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-900 mb-1">
                  {selectedAppointment.patients?.name || "Unknown Patient"}
                </h2>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    MR# {selectedAppointment.patients?.mr_number || "N/A"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    {selectedAppointment.patients?.blood_group || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Patient Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Contact Information */}
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
                <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary" />
                  Contact Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Phone:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.patients?.phone || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Email:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.patients?.email || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                    <div>
                      <span className="text-slate-600">Address:</span>
                      <p className="font-semibold text-slate-900">
                        {selectedAppointment.patients?.address || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medical Information */}
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
                <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Medical Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Blood Group:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.patients?.blood_group || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Gender:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.patients?.gender || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Date of Birth:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.patients?.date_of_birth
                        ? format(
                            new Date(
                              selectedAppointment.patients.date_of_birth
                            ),
                            "MMM dd, yyyy"
                          )
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Appointment Details */}
            <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 rounded-xl p-4 border border-secondary/20">
              <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-secondary" />
                Appointment Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-600">Doctor:</span>
                  <p className="font-semibold text-slate-900">
                    {selectedAppointment.doctors?.name || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600">Date & Time:</span>
                  <p className="font-semibold text-slate-900">
                    {format(
                      new Date(selectedAppointment.appointment_date),
                      "MMM dd, yyyy 'at' hh:mm a"
                    )}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600">Status:</span>
                  <span
                    className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                      selectedAppointment.status
                    )}`}
                  >
                    {selectedAppointment.status || "Scheduled"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600">Reason:</span>
                  <p className="font-semibold text-slate-900">
                    {selectedAppointment.reason || "Regular Checkup"}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-slate-200">
              <a
                href={`/patients?search=${selectedAppointment.patients?.mr_number}`}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-colors font-medium text-center shadow-md"
              >
                View Full Profile
              </a>
              <a
                href={`/appointments?search=${selectedAppointment.patients?.name}`}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:from-primary-dark hover:to-primary-dark transition-colors font-medium text-center shadow-md"
              >
                View All Appointments
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
