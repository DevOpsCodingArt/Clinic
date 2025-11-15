'use client'

import { useState, useEffect, useCallback } from 'react'
import { db } from '@/lib/supabase'

// Event system for cross-component data synchronization
const dataEvents = new EventTarget()

const emitDataChange = (entity) => {
  dataEvents.dispatchEvent(new Event(entity))
  // Also emit a global change event
  dataEvents.dispatchEvent(new Event('data-change'))
}

// ==================== QUERY HOOKS ====================

// Custom hook for fetching patients
export function usePatients(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.patients.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('patients', handleChange)
    return () => dataEvents.removeEventListener('patients', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching patient stats
export function usePatientStats() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.patients.getStats()
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for patient changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('patients', handleChange)
    return () => dataEvents.removeEventListener('patients', handleChange)
  }, [fetchData])

  return { data, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching doctors
export function useDoctors(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.doctors.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('doctors', handleChange)
    return () => dataEvents.removeEventListener('doctors', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching services
export function useServices(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.services.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('services', handleChange)
    return () => dataEvents.removeEventListener('services', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching staff
export function useStaff(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.staff.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('staff', handleChange)
    return () => dataEvents.removeEventListener('staff', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching appointments
export function useAppointments(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.appointments.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('appointments', handleChange)
    return () => dataEvents.removeEventListener('appointments', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching today's appointments
export function useTodayAppointments() {
  const [data, setData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.appointments.getToday()
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    // Auto-refetch every 2 minutes
    const interval = setInterval(fetchData, 2 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchData])

  // Listen for appointment changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('appointments', handleChange)
    return () => dataEvents.removeEventListener('appointments', handleChange)
  }, [fetchData])

  return { data, isLoading, error, refetch: fetchData }
}

// Custom hook for fetching invoices
export function useInvoices(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await db.invoices.getAll(filters)
      setData(result)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Listen for data changes
  useEffect(() => {
    const handleChange = () => fetchData()
    dataEvents.addEventListener('invoices', handleChange)
    return () => dataEvents.removeEventListener('invoices', handleChange)
  }, [fetchData])

  return { data: data.data, count: data.count, totalPages: data.totalPages, isLoading, error, refetch: fetchData }
}

// ==================== MUTATION HOOKS ====================

// Generic mutation hook factory
function createMutationHook(mutationFn, entityName) {
  return function useMutation() {
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState(null)
    const [isSuccess, setIsSuccess] = useState(false)

    const mutate = useCallback(async (variables) => {
      setIsPending(true)
      setError(null)
      setIsSuccess(false)

      try {
        const result = await mutationFn(variables)
        setIsSuccess(true)
        // Emit data change event
        emitDataChange(entityName)
        return result
      } catch (err) {
        setError(err)
        throw err
      } finally {
        setIsPending(false)
      }
    }, [])

    const mutateAsync = mutate

    return { mutate, mutateAsync, isPending, error, isSuccess }
  }
}

// Patient mutations
export const useAddPatient = () => createMutationHook(
  (patientData) => db.patients.create(patientData),
  'patients'
)()

export const useUpdatePatient = () => createMutationHook(
  ({ id, data }) => db.patients.update(id, data),
  'patients'
)()

export const useDeletePatient = () => createMutationHook(
  (id) => db.patients.delete(id),
  'patients'
)()

// Doctor mutations
export const useAddDoctor = () => createMutationHook(
  (doctorData) => db.doctors.create(doctorData),
  'doctors'
)()

export const useUpdateDoctor = () => createMutationHook(
  ({ id, data }) => db.doctors.update(id, data),
  'doctors'
)()

export const useDeleteDoctor = () => createMutationHook(
  (id) => db.doctors.delete(id),
  'doctors'
)()

// Appointment mutations
export const useAddAppointment = () => createMutationHook(
  (appointmentData) => db.appointments.create(appointmentData),
  'appointments'
)()

export const useUpdateAppointment = () => createMutationHook(
  ({ id, data }) => db.appointments.update(id, data),
  'appointments'
)()

export const useCancelAppointment = () => createMutationHook(
  (id) => db.appointments.update(id, { status: 'Cancelled' }),
  'appointments'
)()

export const useDeleteAppointment = () => createMutationHook(
  (id) => db.appointments.delete(id),
  'appointments'
)()

// Invoice mutations
export const useAddInvoice = () => createMutationHook(
  (invoiceData) => db.invoices.create(invoiceData),
  'invoices'
)()

export const useUpdateInvoice = () => createMutationHook(
  ({ id, data }) => db.invoices.update(id, data),
  'invoices'
)()

export const useAddInvoiceCharges = () => createMutationHook(
  ({ invoiceId, charges }) => db.invoices.addCharges?.(invoiceId, charges),
  'invoices'
)()

export const useMarkInvoicePaid = () => createMutationHook(
  (id) => db.invoices.update(id, { status: 'Paid', paid_date: new Date().toISOString() }),
  'invoices'
)()

export const useDeleteInvoice = () => createMutationHook(
  (id) => db.invoices.delete(id),
  'invoices'
)()

// Service mutations
export const useAddService = () => createMutationHook(
  (serviceData) => db.services.create(serviceData),
  'services'
)()

export const useUpdateService = () => createMutationHook(
  ({ id, data }) => db.services.update(id, data),
  'services'
)()

export const useDeleteService = () => createMutationHook(
  (id) => db.services.delete(id),
  'services'
)()

// Staff mutations
export const useAddStaff = () => createMutationHook(
  (staffData) => db.staff.create(staffData),
  'staff'
)()

export const useUpdateStaff = () => createMutationHook(
  ({ id, data }) => db.staff.update(id, data),
  'staff'
)()

export const useDeleteStaff = () => createMutationHook(
  (id) => db.staff.delete(id),
  'staff'
)()

// Patient services mutations
export const useAddPatientServices = () => createMutationHook(
  ({ patientId, serviceIds }) => db.patientServices?.create({ patientId, serviceIds }),
  'patients'
)()

// ==================== UTILITY HOOKS ====================

// Manual refetch trigger
export function useRefetch() {
  return {
    refetchPatients: () => emitDataChange('patients'),
    refetchDoctors: () => emitDataChange('doctors'),
    refetchAppointments: () => emitDataChange('appointments'),
    refetchInvoices: () => emitDataChange('invoices'),
    refetchServices: () => emitDataChange('services'),
    refetchStaff: () => emitDataChange('staff'),
    refetchAll: () => emitDataChange('data-change'),
  }
}

// Alias for backward compatibility
export function useInvalidateQueries() {
  return {
    invalidatePatients: () => emitDataChange('patients'),
    invalidateDoctors: () => emitDataChange('doctors'),
    invalidateAppointments: () => emitDataChange('appointments'),
    invalidateInvoices: () => emitDataChange('invoices'),
    invalidateServices: () => emitDataChange('services'),
    invalidateStaff: () => emitDataChange('staff'),
    invalidateAll: () => emitDataChange('data-change'),
  }
}
