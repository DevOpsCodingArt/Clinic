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

// Custom hook for deleting a patient with optimistic updates
export function useDeletePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.patients.delete(id),
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['patients'] })

      // Snapshot the previous value
      const previousPatients = queryClient.getQueryData(['patients'])

      // Optimistically update to the new value
      queryClient.setQueriesData({ queryKey: ['patients'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((patient) => patient.id !== id) || []
        }
      })

      // Return context with the snapshotted value
      return { previousPatients }
    },
    onError: (err, id, context) => {
      // If the mutation fails, use the context to roll back
      queryClient.setQueryData(['patients'], context.previousPatients)
    },
    onSettled: () => {
      // Always refetch after error or success to ensure sync
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] })
    },
  })
}

// Custom hook for deleting a doctor with optimistic updates
export function useDeleteDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.doctors.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['doctors'] })
      const previousDoctors = queryClient.getQueryData(['doctors'])

      queryClient.setQueriesData({ queryKey: ['doctors'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((doctor) => doctor.id !== id) || []
        }
      })

      return { previousDoctors }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['doctors'], context.previousDoctors)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] })
    },
  })
}

// Custom hook for deleting an appointment with optimistic updates
export function useDeleteAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.appointments.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['appointments'] })
      const previousAppointments = queryClient.getQueryData(['appointments'])

      queryClient.setQueriesData({ queryKey: ['appointments'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((appointment) => appointment.id !== id) || []
        }
      })

      return { previousAppointments }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['appointments'], context.previousAppointments)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

// Custom hook for deleting an invoice with optimistic updates
export function useDeleteInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.invoices.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['invoices'] })
      const previousInvoices = queryClient.getQueryData(['invoices'])

      queryClient.setQueriesData({ queryKey: ['invoices'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((invoice) => invoice.id !== id) || []
        }
      })

      return { previousInvoices }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['invoices'], context.previousInvoices)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

// Custom hook for deleting a service with optimistic updates
export function useDeleteService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.services.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['services'] })
      const previousServices = queryClient.getQueryData(['services'])

      queryClient.setQueriesData({ queryKey: ['services'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((service) => service.id !== id) || []
        }
      })

      return { previousServices }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['services'], context.previousServices)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// Custom hook for deleting a staff member with optimistic updates
export function useDeleteStaff() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => db.staff.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['staff'] })
      const previousStaff = queryClient.getQueryData(['staff'])

      queryClient.setQueriesData({ queryKey: ['staff'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          data: old.data?.filter((staff) => staff.id !== id) || []
        }
      })

      return { previousStaff }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['staff'], context.previousStaff)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
    },
  })
}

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
