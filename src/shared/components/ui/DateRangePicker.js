'use client'

import { useState, useEffect, useRef } from 'react'
import { Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns'

export default function DateRangePicker({
  startDate,
  endDate,
  onDateChange,
  onClose
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectingStart, setSelectingStart] = useState(true)
  const [tempStartDate, setTempStartDate] = useState(startDate || null)
  const [tempEndDate, setTempEndDate] = useState(endDate || null)
  const [hoveredDate, setHoveredDate] = useState(null)
  const pickerRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  const daysInCalendar = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const handleDateClick = (date) => {
    if (selectingStart || !tempStartDate) {
      setTempStartDate(date)
      setTempEndDate(null)
      setSelectingStart(false)
    } else {
      if (date < tempStartDate) {
        setTempEndDate(tempStartDate)
        setTempStartDate(date)
      } else {
        setTempEndDate(date)
      }
    }
  }

  const handleApply = () => {
    if (tempStartDate && tempEndDate) {
      onDateChange(tempStartDate, tempEndDate)
      onClose()
    }
  }

  const handleClear = () => {
    setTempStartDate(null)
    setTempEndDate(null)
    setSelectingStart(true)
  }

  const isDateInRange = (date) => {
    if (!tempStartDate || !tempEndDate) {
      if (tempStartDate && hoveredDate && !selectingStart) {
        const start = tempStartDate < hoveredDate ? tempStartDate : hoveredDate
        const end = tempStartDate < hoveredDate ? hoveredDate : tempStartDate
        return isWithinInterval(date, { start, end })
      }
      return false
    }
    return isWithinInterval(date, { start: tempStartDate, end: tempEndDate })
  }

  const isStartDate = (date) => tempStartDate && isSameDay(date, tempStartDate)
  const isEndDate = (date) => tempEndDate && isSameDay(date, tempEndDate)

  const getDayClasses = (date) => {
    const baseClasses = 'w-8 h-8 flex items-center justify-center rounded text-xs font-medium transition-all cursor-pointer'

    if (!isSameMonth(date, currentMonth)) {
      return `${baseClasses} text-slate-300 hover:bg-slate-50`
    }

    if (isStartDate(date) || isEndDate(date)) {
      return `${baseClasses} bg-primary text-white hover:bg-primary-hover shadow-sm`
    }

    if (isDateInRange(date)) {
      return `${baseClasses} bg-primary/10 text-primary-dark hover:bg-primary/20`
    }

    if (isToday(date)) {
      return `${baseClasses} text-primary font-bold border border-primary hover:bg-primary/10`
    }

    return `${baseClasses} text-slate-700 hover:bg-slate-100`
  }

  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  return (
    <div
      ref={pickerRef}
      className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl border border-slate-200 p-4 z-50 animate-fade-in"
      style={{ minWidth: '280px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-primary" />
          Select Date Range
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-100 rounded transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Selected Range Display */}
      <div className="mb-3 p-2 bg-primary/5 rounded border border-primary/20">
        <div className="flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-600 font-medium">Start:</span>
            <span className="ml-1 text-slate-900 font-semibold">
              {tempStartDate ? format(tempStartDate, 'MMM dd') : 'Not set'}
            </span>
          </div>
          <div>
            <span className="text-slate-600 font-medium">End:</span>
            <span className="ml-1 text-slate-900 font-semibold">
              {tempEndDate ? format(tempEndDate, 'MMM dd') : 'Not set'}
            </span>
          </div>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1 hover:bg-slate-100 rounded transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-slate-600" />
        </button>
        <h4 className="text-sm font-bold text-slate-900">
          {format(currentMonth, 'MMMM yyyy')}
        </h4>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1 hover:bg-slate-100 rounded transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </button>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="w-8 h-6 flex items-center justify-center text-[10px] font-bold text-slate-600"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-0.5 mb-3">
        {daysInCalendar.map((date) => (
          <button
            key={date.toString()}
            onClick={() => handleDateClick(date)}
            onMouseEnter={() => setHoveredDate(date)}
            onMouseLeave={() => setHoveredDate(null)}
            className={getDayClasses(date)}
          >
            {format(date, 'd')}
          </button>
        ))}
      </div>

      {/* Quick Select Presets */}
      <div className="grid grid-cols-3 gap-1.5 mb-3 pb-3 border-t border-slate-200 pt-3">
        <button
          onClick={() => {
            const today = new Date()
            setTempStartDate(today)
            setTempEndDate(today)
            setSelectingStart(false)
          }}
          className="px-2 py-1.5 text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
        >
          Today
        </button>
        <button
          onClick={() => {
            const today = new Date()
            const weekAgo = new Date(today)
            weekAgo.setDate(weekAgo.getDate() - 7)
            setTempStartDate(weekAgo)
            setTempEndDate(today)
            setSelectingStart(false)
          }}
          className="px-2 py-1.5 text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
        >
          Last 7 Days
        </button>
        <button
          onClick={() => {
            const today = new Date()
            const monthAgo = new Date(today)
            monthAgo.setDate(monthAgo.getDate() - 30)
            setTempStartDate(monthAgo)
            setTempEndDate(today)
            setSelectingStart(false)
          }}
          className="px-2 py-1.5 text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
        >
          Last 30 Days
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleClear}
          className="flex-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors font-medium text-xs"
        >
          Clear
        </button>
        <button
          onClick={handleApply}
          disabled={!tempStartDate || !tempEndDate}
          className="flex-1 px-3 py-1.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded hover:from-primary-dark hover:to-primary-dark transition-all font-medium text-xs shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Apply
        </button>
      </div>
    </div>
  )
}
