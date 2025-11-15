'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/supabase'

// Custom hook for fetching patients with caching
export function usePatients(filters = {}) {
  return useQuery({
    queryKey: ['patients', filters],
    queryFn: () => db.patients.getAll(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Custom hook for fetching patient stats
export function usePatientStats() {
  return useQuery({
    queryKey: ['patient-stats'],
    queryFn: () => db.patients.getStats(),
    staleTime: 5 * 60 * 1000,
  })
}

// Custom hook for fetching doctors with caching
export function useDoctors(filters = {}) {
  return useQuery({
    queryKey: ['doctors', filters],
    queryFn: () => db.doctors.getAll(filters),
    staleTime: 10 * 60 * 1000, // 10 minutes (doctors change less frequently)
  })
}

// Custom hook for fetching services with caching
export function useServices(filters = {}) {
  return useQuery({
    queryKey: ['services', filters],
    queryFn: () => db.services.getAll(filters),
    staleTime: 15 * 60 * 1000, // 15 minutes (services rarely change)
  })
}

// Custom hook for fetching staff with caching
export function useStaff(filters = {}) {
  return useQuery({
    queryKey: ['staff', filters],
    queryFn: () => db.staff.getAll(filters),
    staleTime: 10 * 60 * 1000,
  })
}

// Custom hook for fetching appointments with caching
export function useAppointments(filters = {}) {
  return useQuery({
    queryKey: ['appointments', filters],
    queryFn: () => db.appointments.getAll(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes (appointments change frequently)
  })
}

// Custom hook for fetching today's appointments
export function useTodayAppointments() {
  return useQuery({
    queryKey: ['appointments', 'today'],
    queryFn: () => db.appointments.getToday(),
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Auto-refetch every 2 minutes
  })
}

// Custom hook for fetching invoices with caching
export function useInvoices(filters = {}) {
  return useQuery({
    queryKey: ['invoices', filters],
    queryFn: () => db.invoices.getAll(filters),
    staleTime: 3 * 60 * 1000, // 3 minutes
  })
}

// ==================== PATIENT MUTATIONS ====================

// Custom hook for adding a patient
export function useAddPatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patientData) => db.patients.create(patientData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] })
    },
  })
}

// Custom hook for updating a patient
export function useUpdatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.patients.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] })
    },
  })
}

// Custom hook for deleting a patient
export function useDeletePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.patients.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] })
    },
  })
}

// ==================== DOCTOR MUTATIONS ====================

// Custom hook for adding a doctor
export function useAddDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (doctorData) => db.doctors.create(doctorData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] })
    },
  })
}

// Custom hook for updating a doctor
export function useUpdateDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.doctors.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] })
    },
  })
}

// Custom hook for deleting a doctor
export function useDeleteDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.doctors.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] })
    },
  })
}

// ==================== APPOINTMENT MUTATIONS ====================

// Custom hook for adding an appointment
export function useAddAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (appointmentData) => db.appointments.create(appointmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

// Custom hook for updating an appointment
export function useUpdateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.appointments.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

// Custom hook for cancelling an appointment
export function useCancelAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.appointments.update(id, { status: 'Cancelled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

// Custom hook for deleting an appointment
export function useDeleteAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.appointments.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

// ==================== INVOICE MUTATIONS ====================

// Custom hook for adding an invoice
export function useAddInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (invoiceData) => db.invoices.create(invoiceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// Custom hook for updating an invoice
export function useUpdateInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.invoices.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// Custom hook for adding charges to an invoice
export function useAddInvoiceCharges() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invoiceId, charges }) => db.invoices.addCharges(invoiceId, charges),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// Custom hook for marking an invoice as paid
export function useMarkInvoicePaid() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.invoices.update(id, { status: 'Paid', paid_date: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// Custom hook for deleting an invoice
export function useDeleteInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.invoices.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// ==================== SERVICE MUTATIONS ====================

// Custom hook for adding a service
export function useAddService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (serviceData) => db.services.create(serviceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// Custom hook for updating a service
export function useUpdateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.services.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// Custom hook for deleting a service
export function useDeleteService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.services.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// ==================== STAFF MUTATIONS ====================

// Custom hook for adding a staff member
export function useAddStaff() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (staffData) => db.staff.create(staffData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
    },
  })
}

// Custom hook for updating a staff member
export function useUpdateStaff() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => db.staff.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
    },
  })
}

// Custom hook for deleting a staff member
export function useDeleteStaff() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.staff.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
    },
  })
}

// ==================== PATIENT SERVICES MUTATIONS ====================

// Custom hook for adding patient services
export function useAddPatientServices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ patientId, serviceIds }) => db.patientServices?.create({ patientId, serviceIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// ==================== UTILITY HOOKS ====================

// Hook to invalidate queries after mutations
export function useInvalidateQueries() {
  const queryClient = useQueryClient()

  return {
    invalidatePatients: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] })
    },
    invalidateDoctors: () => queryClient.invalidateQueries({ queryKey: ['doctors'] }),
    invalidateAppointments: () => queryClient.invalidateQueries({ queryKey: ['appointments'] }),
    invalidateInvoices: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
    invalidateServices: () => queryClient.invalidateQueries({ queryKey: ['services'] }),
    invalidateStaff: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
    invalidateAll: () => queryClient.invalidateQueries(),
  }
}
