"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  X,
  User,
  Phone,
  Mail,
  FileText,
  Filter,
  Check,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  isBefore,
  startOfDay,
  addDays,
  addWeeks,
  subWeeks,
  startOfWeek as getStartOfWeek,
  endOfWeek as getEndOfWeek,
  addHours,
  subHours,
  getHours,
  getMinutes,
  setHours,
  setMinutes,
  parse,
} from "date-fns";

/**
 * Modern, larger calendar view with popup modal for daily appointments
 * Supports multiple view modes: hour, day, week, and month
 *
 * @param {Array} items - Array of items to display (appointments, events, tasks, etc.)
 * @param {Function} onItemClick - Callback when an item is clicked
 * @param {Function} onStatusChange - Callback when appointment status is changed (appointmentId, newStatus)
 * @param {Object} config - Configuration object for customization
 */
export default function CalendarView({ items = [], onItemClick, onStatusChange, config = {} }) {
  // Merge config with defaults
  const {
    dateField = "appointment_date",
    statusField = "status",
    titleField = "patients.name",
    timeFormat = "h:mm a",
    maxItemsPerDay = 3,
    statusColors = {
      Completed: "bg-emerald-500",
      Cancelled: "bg-red-500",
      Confirmed: "bg-blue-500",
      Scheduled: "bg-purple-500",
      "No Show": "bg-orange-500",
      default: "bg-slate-400",
    },
    headerGradient = "from-indigo-500 via-purple-500 to-pink-500",
    accentColor = "indigo",
    showTime = true,
    customItemRender = null,
  } = config;

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState('month'); // 'day', 'week', 'month'
  const [modalStatusFilter, setModalStatusFilter] = useState('Scheduled'); // Status filter for modal - default to Scheduled

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const daysInCalendar = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const weekDaysFull = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Helper function to get nested property value
  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, part) => acc?.[part], obj);
  };

  // Navigation handlers
  const handlePrevious = () => {
    if (viewMode === 'month') {
      setCurrentMonth(subMonths(currentMonth, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(subWeeks(currentDate, 1));
    } else if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, -1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentMonth(addMonths(currentMonth, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setCurrentMonth(now);
  };

  // Get display title based on view mode
  const getDisplayTitle = () => {
    if (viewMode === 'month') {
      return format(currentMonth, "MMMM yyyy");
    } else if (viewMode === 'week') {
      const weekStart = getStartOfWeek(currentDate);
      const weekEnd = getEndOfWeek(currentDate);
      return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`;
    } else if (viewMode === 'day') {
      return format(currentDate, "EEEE, MMMM d, yyyy");
    }
  };

  // Get items for a specific day
  const getItemsForDay = (date) => {
    return items.filter((item) => {
      const itemDate = new Date(item[dateField]);
      return isSameDay(itemDate, date);
    });
  };

  // Get items for a specific hour on a specific day
  const getItemsForHour = (date, hour) => {
    return items.filter((item) => {
      const itemDate = new Date(item[dateField]);
      return isSameDay(itemDate, date) && getHours(itemDate) === hour;
    });
  };

  // Get items for current hour view (selected hour)
  const getItemsForCurrentHour = () => {
    const hour = getHours(currentDate);
    return getItemsForHour(currentDate, hour);
  };

  // Get status color
  const getStatusColor = (status) => {
    return statusColors[status] || statusColors["default"];
  };

  // Check if date is in the past
  const isPastDate = (date) => {
    return isBefore(date, startOfDay(new Date()));
  };

  // Handle date click to show modal
  const handleDateClick = (date, dayItems) => {
    if (dayItems.length > 0) {
      setSelectedDate({ date, items: dayItems });
      setShowModal(true);
    }
  };

  // Get status badge color for modal
  const getStatusBadgeColor = (status) => {
    const colors = {
      Completed: "bg-emerald-100 text-emerald-800",
      Cancelled: "bg-red-100 text-red-800",
      Confirmed: "bg-blue-100 text-blue-800",
      Scheduled: "bg-purple-100 text-purple-800",
      "No Show": "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-slate-100 text-slate-800";
  };

  // Compact item render function for calendar grid
  const renderItem = (item, inMonthView = false) => {
    if (customItemRender) {
      return customItemRender(item);
    }

    const itemDate = new Date(item[dateField]);
    const status = item[statusField];
    const title = getNestedValue(item, titleField) || "Unknown";

    return (
      <div
        key={item.id}
        onClick={(e) => {
          // In month view, clicking on individual item opens its details
          if (inMonthView) {
            e.stopPropagation(); // Prevent day cell click
            onItemClick?.(item.id); // Open specific appointment details
          }
        }}
        className={`group relative px-2 py-1.5 rounded-md transition-all duration-200 ${
          inMonthView ? 'cursor-pointer hover:scale-105' : ''
        }`}
        style={{ backgroundColor: `${getStatusColor(status)}15` }}
      >
        <div className="flex items-center gap-1.5">
          <div
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: getStatusColor(status) }}
          />
          <div className="flex-1 min-w-0">
            {showTime && (
              <div className="text-[10px] font-bold opacity-80 leading-tight">
                {format(itemDate, timeFormat)}
              </div>
            )}
            <div className="text-xs font-medium truncate leading-tight">
              {title}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Modern Header */}
        <div className={`bg-gradient-to-r ${headerGradient} px-8 py-6`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <CalendarIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">
                  {getDisplayTitle()}
                </h2>
                <p className="text-sm text-white/90 font-medium mt-0.5">
                  {items.length}{" "}
                  {items.length === 1 ? "appointment" : "appointments"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevious}
                className="p-3 hover:bg-white/20 rounded-xl transition-all"
                aria-label="Previous"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>

              <button
                onClick={handleToday}
                className="px-5 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-bold rounded-xl transition-all"
              >
                Today
              </button>

              <button
                onClick={handleNext}
                className="p-3 hover:bg-white/20 rounded-xl transition-all"
                aria-label="Next"
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm p-1 rounded-xl">
            <button
              onClick={() => setViewMode('month')}
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                viewMode === 'month'
                  ? 'bg-white text-indigo-600 shadow-md'
                  : 'text-white hover:bg-white/20'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                viewMode === 'week'
                  ? 'bg-white text-indigo-600 shadow-md'
                  : 'text-white hover:bg-white/20'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                viewMode === 'day'
                  ? 'bg-white text-indigo-600 shadow-md'
                  : 'text-white hover:bg-white/20'
              }`}
            >
              Day
            </button>
          </div>
        </div>

        {/* Calendar Views */}
        <div className="p-6">
          {viewMode === 'month' && (
            <>
              {/* Week Days Header */}
              <div className="grid grid-cols-7 gap-3 mb-3">
                {weekDays.map((day, idx) => (
                  <div
                    key={idx}
                    className="text-center text-sm font-bold text-slate-600 uppercase py-3"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days Grid - Larger cells */}
              <div className="grid grid-cols-7 gap-3">
                {daysInCalendar.map((date) => {
                  const dayItems = getItemsForDay(date);
                  const isCurrentMonth = isSameMonth(date, currentMonth);
                  const isTodayDate = isToday(date);
                  const isPast = isPastDate(date);
                  const hasItems = dayItems.length > 0;

                  return (
                    <div
                      key={date.toString()}
                      onClick={() => handleDateClick(date, dayItems)}
                      className={`relative min-h-[140px] rounded-xl border-2 p-3 transition-all cursor-pointer ${
                        isCurrentMonth
                          ? isTodayDate
                            ? "bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-500 ring-2 ring-indigo-300 shadow-lg"
                            : hasItems
                            ? "bg-white border-slate-300 hover:border-indigo-400 hover:shadow-xl hover:scale-105"
                            : "bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:shadow-md"
                          : "bg-slate-50/30 border-slate-100/50"
                      } ${isPast && !isTodayDate ? "opacity-60" : ""}`}
                    >
                      {/* Date Number - Larger */}
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`text-lg font-bold ${
                            isCurrentMonth
                              ? isTodayDate
                                ? "text-indigo-700"
                                : "text-slate-800"
                              : "text-slate-400"
                          }`}
                        >
                          {format(date, "d")}
                        </div>

                        {/* Item count badge - Larger */}
                        {dayItems.length > 0 && (
                          <div className="flex items-center justify-center min-w-[24px] h-[24px] px-2 bg-indigo-600 text-white text-xs font-bold rounded-full shadow-md">
                            {dayItems.length}
                          </div>
                        )}
                      </div>

                      {/* Items for the day */}
                      <div className="space-y-1">
                        {dayItems
                          .slice(0, maxItemsPerDay)
                          .map((item) => renderItem(item, true))}

                        {dayItems.length > maxItemsPerDay && (
                          <div className="text-xs text-center py-2 px-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 font-bold rounded-lg cursor-pointer hover:from-indigo-200 hover:to-purple-200 transition-all">
                            +{dayItems.length - maxItemsPerDay} more
                          </div>
                        )}
                      </div>

                      {/* Today indicator - More prominent */}
                      {isTodayDate && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-600 to-transparent rounded-t-xl"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {viewMode === 'week' && (
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Week header with days */}
                <div className="grid grid-cols-8 gap-2 mb-2">
                  <div className="text-xs font-medium text-slate-500 text-right pr-2">Time</div>
                  {(() => {
                    const weekStart = getStartOfWeek(currentDate);
                    return Array.from({ length: 7 }, (_, i) => {
                      const date = addDays(weekStart, i);
                      const isTodayDate = isToday(date);
                      return (
                        <div key={i} className={`text-center p-3 rounded-lg ${isTodayDate ? 'bg-indigo-100' : 'bg-slate-50'}`}>
                          <div className={`text-xs font-medium ${isTodayDate ? 'text-indigo-600' : 'text-slate-500'}`}>
                            {format(date, 'EEE')}
                          </div>
                          <div className={`text-lg font-bold ${isTodayDate ? 'text-indigo-700' : 'text-slate-900'}`}>
                            {format(date, 'd')}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                {/* Time slots grid */}
                <div className="space-y-1">
                  {Array.from({ length: 24 }, (_, hour) => {
                    const weekStart = getStartOfWeek(currentDate);
                    return (
                      <div key={hour} className="grid grid-cols-8 gap-2">
                        <div className="text-xs font-medium text-slate-500 text-right pr-2 pt-2">
                          {format(setHours(new Date(), hour), 'h a')}
                        </div>
                        {Array.from({ length: 7 }, (_, day) => {
                          const date = addDays(weekStart, day);
                          const hourItems = getItemsForHour(date, hour);
                          return (
                            <div
                              key={day}
                              className="min-h-[60px] border border-slate-200 rounded-lg p-2 hover:bg-slate-50 transition-colors"
                            >
                              {hourItems.map((item) => (
                                <div
                                  key={item.id}
                                  onClick={() => onItemClick?.(item.id)}
                                  className="text-xs p-2 rounded-md mb-1 cursor-pointer hover:scale-105 transition-all"
                                  style={{ backgroundColor: `${getStatusColor(item[statusField])}15` }}
                                >
                                  <div className="font-semibold truncate">
                                    {format(new Date(item[dateField]), 'h:mm a')}
                                  </div>
                                  <div className="truncate text-slate-700">
                                    {getNestedValue(item, titleField)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <div className="space-y-2">
              {Array.from({ length: 24 }, (_, hour) => {
                const hourItems = getItemsForHour(currentDate, hour);
                const isCurrentHour = isToday(currentDate) && getHours(new Date()) === hour;
                return (
                  <div
                    key={hour}
                    className={`flex gap-4 p-4 rounded-xl border-2 ${
                      isCurrentHour
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    } transition-all`}
                  >
                    <div className="w-24 flex-shrink-0">
                      <div className={`text-sm font-bold ${isCurrentHour ? 'text-indigo-600' : 'text-slate-600'}`}>
                        {format(setHours(new Date(), hour), 'h:mm a')}
                      </div>
                      {isCurrentHour && (
                        <div className="text-xs text-indigo-500 font-medium">Now</div>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      {hourItems.length > 0 ? (
                        hourItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => onItemClick?.(item.id)}
                            className="p-4 rounded-lg border-2 border-slate-200 hover:border-indigo-400 hover:shadow-lg transition-all cursor-pointer group"
                            style={{ backgroundColor: `${getStatusColor(item[statusField])}10` }}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                  {getNestedValue(item, titleField)}
                                </div>
                                <div className="text-sm text-slate-600 mt-1">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  {format(new Date(item[dateField]), timeFormat)}
                                </div>
                                {item.reason && (
                                  <div className="text-sm text-slate-600 mt-1">{item.reason}</div>
                                )}
                              </div>
                              <span
                                className={`px-3 py-1 rounded-lg text-xs font-bold ${getStatusBadgeColor(item[statusField])}`}
                              >
                                {item[statusField]}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-slate-400 italic">No appointments</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Legend - Larger */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center justify-center gap-6 flex-wrap">
            {Object.entries(statusColors).map(([status, color]) => {
              if (status === "default") return null;
              return (
                <div key={status} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${color}`}></div>
                  <span className="text-sm font-medium text-slate-700">
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal for Daily Appointments */}
      {showModal && selectedDate && (
        <div
          className="fixed inset-0 top-[-30] bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className={`bg-gradient-to-r ${headerGradient} text-white p-6`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                    <CalendarIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">
                      {format(selectedDate.date, "EEEE, MMMM d, yyyy")}
                    </h3>
                    <p className="text-white/90 text-sm mt-0.5">
                      {(() => {
                        const count = selectedDate.items.filter(item => {
                          if (modalStatusFilter === 'All') return true;
                          if (modalStatusFilter === 'Cancelled/No Show') {
                            return item[statusField] === 'Cancelled' || item[statusField] === 'No Show';
                          }
                          return item[statusField] === modalStatusFilter;
                        }).length;
                        return `${count} ${count === 1 ? "appointment" : "appointments"}`;
                      })()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setModalStatusFilter('Scheduled'); // Reset filter to Scheduled on close
                  }}
                  className="p-2 hover:bg-white/20 rounded-xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-medium">Filter:</span>
                </div>
                <select
                  value={modalStatusFilter}
                  onChange={(e) => setModalStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white font-medium rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer hover:bg-white/30 transition-all"
                >
                  <option value="All" className="text-slate-900">All Status</option>
                  <option value="Scheduled" className="text-slate-900">Scheduled</option>
                  <option value="Completed" className="text-slate-900">Completed</option>
                  <option value="Cancelled/No Show" className="text-slate-900">Cancelled/No Show</option>
                </select>
              </div>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="overflow-y-auto max-h-[calc(85vh-220px)] p-6">
              {(() => {
                const filteredItems = selectedDate.items
                  .filter(item => {
                    if (modalStatusFilter === 'All') return true;
                    if (modalStatusFilter === 'Cancelled/No Show') {
                      return item[statusField] === 'Cancelled' || item[statusField] === 'No Show';
                    }
                    return item[statusField] === modalStatusFilter;
                  })
                  .sort((a, b) => new Date(a[dateField]) - new Date(b[dateField]));

                if (filteredItems.length === 0) {
                  return (
                    <div className="text-center py-12">
                      <Filter className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                      <p className="text-slate-500 font-medium">No appointments found</p>
                      <p className="text-slate-400 text-sm mt-1">Try changing the filter</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {filteredItems.map((item) => {
                      const itemDate = new Date(item[dateField]);
                      const status = item[statusField];
                      const patientName =
                        getNestedValue(item, "patients.name") ||
                        "Unknown Patient";
                      const doctorName =
                        getNestedValue(item, "doctors.name") || "Unknown Doctor";
                      const reason = item.reason || "No reason provided";

                      return (
                        <div
                          key={item.id}
                          className="bg-slate-50 rounded-xl p-5 border-2 border-slate-200 hover:border-indigo-400 hover:shadow-lg transition-all group"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div
                              className="flex items-center gap-3 flex-1 cursor-pointer"
                              onClick={() => {
                                setShowModal(false);
                                onItemClick?.(item.id);
                              }}
                            >
                              <div
                                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
                                style={{
                                  backgroundColor: getStatusColor(status),
                                }}
                              >
                                {patientName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h4 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                  {patientName}
                                </h4>
                                <div className="flex items-center gap-2 text-sm text-slate-600 mt-0.5">
                                  <Clock className="w-4 h-4" />
                                  <span className="font-semibold">
                                    {format(itemDate, timeFormat)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Status Dropdown */}
                            <div className="flex flex-col items-end gap-2">
                              <span
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${getStatusBadgeColor(
                                  status
                                )}`}
                              >
                                {status}
                              </span>
                              {onStatusChange && (
                                <select
                                  value={status === 'Cancelled' || status === 'No Show' ? 'Cancelled/No Show' : status}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    // If "Cancelled/No Show" is selected, keep the original status or default to "Cancelled"
                                    const newStatus = e.target.value === 'Cancelled/No Show'
                                      ? (status === 'No Show' ? 'No Show' : 'Cancelled')
                                      : e.target.value;
                                    onStatusChange(item.id, newStatus);
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="px-3 py-1.5 text-xs font-medium border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer hover:border-indigo-400 transition-all bg-white"
                                >
                                  <option value="Scheduled">Scheduled</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled/No Show">Cancelled/No Show</option>
                                </select>
                              )}
                            </div>
                          </div>

                          <div
                            className="space-y-2 pl-15 cursor-pointer"
                            onClick={() => {
                              setShowModal(false);
                              onItemClick?.(item.id);
                            }}
                          >
                            <div className="flex items-center gap-2 text-sm text-slate-700">
                              <User className="w-4 h-4 text-indigo-500" />
                              <span className="font-medium">Doctor:</span>
                              <span>{doctorName}</span>
                            </div>

                            <div className="flex items-start gap-2 text-sm text-slate-700">
                              <FileText className="w-4 h-4 text-indigo-500 mt-0.5" />
                              <div>
                                <span className="font-medium">Reason:</span>
                                <span className="ml-2">{reason}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
