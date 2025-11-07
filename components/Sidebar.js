'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/AuthContext'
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
  ChevronUp,
  Hospital,
  LogOut
} from 'lucide-react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  {
    icon: Users,
    label: 'Patients',
    href: '/patients',
    submenu: [
      { label: 'All Patients', href: '/patients' },
      { label: 'Add Patient', href: '/patients/add' },
      { label: 'Patient Form Designer', href: '/patients/form-designer' }
    ]
  },
  {
    icon: Stethoscope,
    label: 'Doctors',
    href: '/doctors',
    submenu: [
      { label: 'All Doctors', href: '/doctors' },
      { label: 'Add Doctor', href: '/doctors/add' },
      { label: 'Doctor Form Designer', href: '/doctors/form-designer' }
    ]
  },
  { icon: Calendar, label: 'Appointments', href: '/appointments' },
  { icon: UserCog, label: 'Staff', href: '/staff' },
  { icon: Briefcase, label: 'Services', href: '/services' },
  { icon: Receipt, label: 'Invoices', href: '/invoices' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [openDropdowns, setOpenDropdowns] = useState({})
  const pathname = usePathname()
  const { logout } = useAuth()

  const toggleDropdown = (label) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [label]: !prev[label]
    }))
  }

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout()
    }
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-primary-600 to-primary-800 text-white transition-all duration-300 ease-in-out z-50 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-primary-500/30">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="relative bg-gradient-to-br from-white to-blue-50 p-2.5 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            <Hospital className="w-7 h-7 text-primary-600 relative z-10" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-bold text-xl leading-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">Clinical MS</h1>
              <p className="text-xs text-primary-100 font-medium">Management System</p>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-168px)]">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const hasSubmenu = item.submenu && item.submenu.length > 0
          const isOpen = openDropdowns[item.label]

          if (hasSubmenu && !collapsed) {
            return (
              <div key={item.href} className="space-y-1">
                <button
                  onClick={() => toggleDropdown(item.label)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-primary-600 shadow-lg'
                      : 'hover:bg-white/10 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 flex-shrink-0" />
                  )}
                </button>

                {/* Submenu with animation */}
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="ml-4 space-y-1 mt-1">
                    {item.submenu.map((subItem) => {
                      const isSubActive = pathname === subItem.href
                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 text-sm ${
                            isSubActive
                              ? 'bg-white/20 text-white font-semibold'
                              : 'hover:bg-white/10 text-primary-100'
                          }`}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />
                          <span>{subItem.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-white text-primary-600 shadow-lg'
                  : 'hover:bg-white/10 text-white'
              } ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : ''}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Logout Button */}
      <div className="absolute bottom-4 left-4 right-4">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 bg-red-500/20 hover:bg-red-500/30 text-white border border-red-400/30 ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  )
}
