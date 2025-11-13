"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  UserCog,
  Briefcase,
  Receipt,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  {
    icon: Users,
    label: "Patients",
    href: "/patients",
    submenu: [
      { label: "All Patients", href: "/patients" },
      { label: "Add Patient", href: "/patients/add" },
      { label: "Patient Form Designer", href: "/patients/form-designer" },
    ],
  },
  {
    icon: Stethoscope,
    label: "Doctors",
    href: "/doctors",
    submenu: [
      { label: "All Doctors", href: "/doctors" },
      { label: "Doctor Form Designer", href: "/doctors/form-designer" },
    ],
  },
  { icon: Calendar, label: "Appointments", href: "/appointments" },
  { icon: UserCog, label: "Staff", href: "/staff" },
  { icon: Briefcase, label: "Services", href: "/services" },
  { icon: Receipt, label: "Invoices", href: "/invoices" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();

  // Memoize active dropdowns calculation to prevent unnecessary re-renders
  const activeDropdowns = useMemo(() => {
    const active = {};
    menuItems.forEach((item) => {
      if (item.submenu) {
        const isSubMenuActive = item.submenu.some(
          (subItem) =>
            pathname === subItem.href || pathname.startsWith(subItem.href + "/")
        );
        if (isSubMenuActive) {
          active[item.label] = true;
        }
      }
    });
    return active;
  }, [pathname]);

  const [openDropdowns, setOpenDropdowns] = useState(activeDropdowns);

  // Update dropdowns when pathname changes - only if needed
  useEffect(() => {
    setOpenDropdowns((prev) => {
      // Check if we need to update
      let needsUpdate = false;
      Object.keys(activeDropdowns).forEach((key) => {
        if (!prev[key]) {
          needsUpdate = true;
        }
      });

      if (!needsUpdate) return prev;

      // Merge active dropdowns with current state
      return { ...prev, ...activeDropdowns };
    });
  }, [activeDropdowns]);

  const toggleDropdown = (label) => {
    setOpenDropdowns((prev) => {
      const isCurrentlyOpen = prev[label];

      // If clicking on an already open dropdown, just toggle it
      if (isCurrentlyOpen) {
        return {
          ...prev,
          [label]: false,
        };
      }

      // If opening a new dropdown, close all others with animation
      const newState = {};
      Object.keys(prev).forEach((key) => {
        newState[key] = false; // Close all others
      });
      newState[label] = true; // Open the clicked one

      return newState;
    });
  };

  const handleLogout = () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    logout();
    setShowLogoutDialog(false);
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-primary-600 to-primary-800 text-white transition-all duration-300 ease-in-out z-50 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-primary-500/30">
        {collapsed ? (
          <Link
            href="/dashboard"
            className="flex items-center justify-center w-full group"
          >
            <div className="relative w-10 h-10 flex-shrink-0">
              useMemo(
              <img
                src="/icon.svg"
                alt="Clinical MS"
                className="w-full h-full drop-shadow-lg group-hover:scale-110 transition-transform duration-300"
              />
              , [])
            </div>
          </Link>
        ) : (
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex-shrink-0">
              <img
                src="/icon.svg"
                alt="Clinical MS"
                className="w-full h-full drop-shadow-lg group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div>
              <h1 className="font-bold text-xl leading-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                Clinical MS
              </h1>
              <p className="text-xs text-primary-100 font-medium">
                Management System
              </p>
            </div>
          </Link>
        )}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Collapse button for collapsed state */}
      {collapsed && (
        <div className="absolute top-4 -right-3 z-50">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-full bg-primary-600 hover:bg-primary-700 transition-colors shadow-lg"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Menu Items */}
      <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-168px)]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const hasSubmenu = item.submenu && item.submenu.length > 0;
          const isOpen = openDropdowns[item.label];

          if (hasSubmenu && !collapsed) {
            return (
              <div key={item.href} className="space-y-1">
                <button
                  onClick={() => toggleDropdown(item.label)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-white text-primary-600 shadow-lg"
                      : "hover:bg-white/10 text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <div
                    className={`transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4 flex-shrink-0" />
                  </div>
                </button>

                {/* Submenu with smooth animations */}
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen
                      ? "max-h-96 opacity-100 translate-y-0"
                      : "max-h-0 opacity-0 -translate-y-2"
                  }`}
                >
                  <div className="ml-4 space-y-1 mt-1">
                    {item.submenu.map((subItem, index) => {
                      const isSubActive = pathname === subItem.href;
                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 text-sm transform ${
                            isSubActive
                              ? "bg-white/20 text-white font-semibold scale-105"
                              : "hover:bg-white/10 text-primary-100 hover:scale-105"
                          }`}
                          style={{
                            transitionDelay: isOpen ? `${index * 30}ms` : "0ms",
                          }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />
                          <span>{subItem.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-white text-primary-600 shadow-lg"
                  : "hover:bg-white/10 text-white"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? item.label : ""}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="absolute bottom-4 left-4 right-4">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 bg-red-500/20 hover:bg-red-500/30 text-white border border-red-400/30 ${
            collapsed ? "justify-center" : ""
          }`}
          title={collapsed ? "Logout" : ""}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={confirmLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout? You will need to log in again to access your account."
        confirmText="Logout"
        cancelText="Cancel"
        type="warning"
      />
    </aside>
  );
}
