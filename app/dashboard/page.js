"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/supabase";
import { StatCard } from "@/shared/components/ui";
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
} from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    activeDoctors: 20,
    completedAppointments: 0,
    cancelledAppointments: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Get today's appointments
      const today = await db.appointments.getToday();

      // Get all appointments to calculate stats
      const allAppointments = await db.appointments.getAll({});
      const completed = allAppointments.filter(
        (a) => a.status === "Completed"
      ).length;
      const cancelled = allAppointments.filter(
        (a) => a.status === "Cancelled"
      ).length;

      setStats({
        todayAppointments: today.length,
        activeDoctors: 20,
        completedAppointments: completed,
        cancelledAppointments: cancelled,
      });

      setRecentAppointments(today.slice(0, 5));
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      label: "Add Patient",
      icon: UserPlus,
      color: "from-blue-500 to-blue-600",
      href: "/patients/add",
    },
    {
      label: "Schedule",
      icon: CalendarPlus,
      color: "from-purple-500 to-purple-600",
      href: "/appointments/new",
    },
    {
      label: "Add Doctor",
      icon: UserCog,
      color: "from-green-500 to-green-600",
      href: "/doctors/add",
    },
    {
      label: "Add Service",
      icon: Briefcase,
      color: "from-orange-500 to-orange-600",
      href: "/services/add",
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
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 p-2 rounded-lg">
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
              <div className="space-y-4">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-primary-100 text-primary-700 rounded-full w-12 h-12 flex items-center justify-center font-semibold text-lg">
                        {appointment.patients?.name?.charAt(0) || "A"}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {appointment.patients?.name || "Unknown Patient"}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {appointment.doctors?.name || "Unknown Doctor"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-900">
                        {format(
                          new Date(appointment.appointment_date),
                          "HH:mm"
                        )}
                      </p>
                      <p className="text-xs text-slate-600">
                        {format(
                          new Date(appointment.appointment_date),
                          "MMM dd, yyyy"
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No appointments for today</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-2.5 rounded-xl shadow-lg">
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
    </div>
  );
}
