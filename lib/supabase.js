import { createClient } from '@supabase/supabase-js'
import { auth } from './auth'
import { logger } from './logger'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-application': 'clinical-management-system'
    }
  }
})

// Database helper functions
export const db = {
  // Patients
  patients: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 50
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('patients')
        .select('*', { count: 'exact' })
        .order('updated_at', { ascending: false })
        .range(from, to)

      if (filters.gender) query = query.eq('gender', filters.gender)
      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,mr_number.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)
      }

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    getById: async (id) => {
      const { data, error } = await supabase.from('patients').select('*').eq('id', id).single()
      if (error) throw error
      return data
    },
    create: async (patient) => {
      // Remove mr_number from patient object if it exists - let database trigger generate it
      const { mr_number, ...patientData } = patient

      // DO NOT pass mr_number in the insert - the database trigger will auto-generate it
      // The trigger checks: IF NEW.mr_number IS NULL OR NEW.mr_number = '' THEN generate
      // When mr_number is not in the INSERT statement, PostgreSQL sets it to NULL, triggering the function
      const { data, error } = await supabase
        .from('patients')
        .insert([patientData])
        .select()
        .single()

      if (error) {
        // Provide more helpful error message if it's a unique constraint violation
        if (error.code === '23505' && error.message.includes('mr_number')) {
          throw new Error('MR Number generation failed due to collision. Please try again.')
        }
        throw error
      }
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('patients').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('patients').delete().eq('id', id)
      if (error) throw error
    },
    getStats: async () => {
      const { data, error } = await supabase.from('patients').select('gender, created_at')
      if (error) throw error

      const total = data.length
      const male = data.filter(p => p.gender === 'Male').length
      const female = data.filter(p => p.gender === 'Female').length

      const now = new Date()
      const thisMonth = data.filter(p => {
        const created = new Date(p.created_at)
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
      }).length

      return { total, male, female, thisMonth }
    }
  },

  // Doctors
  doctors: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 50
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('doctors')
        .select('*', { count: 'exact' })
        .order('updated_at', { ascending: false })
        .range(from, to)

      if (filters.specialization) query = query.eq('specialization', filters.specialization)
      if (filters.status) query = query.eq('status', filters.status)
      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,specialization.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)
      }

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    getById: async (id) => {
      const { data, error } = await supabase.from('doctors').select('*').eq('id', id).single()
      if (error) throw error
      return data
    },
    create: async (doctor) => {
      const { data, error } = await supabase.from('doctors').insert([doctor]).select().single()
      if (error) throw error
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('doctors').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('doctors').delete().eq('id', id)
      if (error) throw error
    }
  },

  // Appointments
  appointments: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 100
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('appointments')
        .select(`
          *,
          patients (id, name, mr_number, phone),
          doctors (id, name, specialization, consultation_fee)
        `, { count: 'exact' })
        .order('appointment_date', { ascending: false })
        .range(from, to)

      if (filters.status) query = query.eq('status', filters.status)
      if (filters.date) query = query.gte('appointment_date', filters.date)

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    getToday: async () => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patients (id, name, mr_number),
          doctors (id, name, specialization)
        `)
        .gte('appointment_date', today.toISOString())
        .lt('appointment_date', tomorrow.toISOString())
        .order('appointment_date', { ascending: true })

      if (error) throw error
      return data
    },
    getUnpaidByPatient: async (patientId) => {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          doctors (id, name, specialization)
        `)
        .eq('patient_id', patientId)
        .in('payment_status', ['Pending', 'Partially Paid'])
        .order('appointment_date', { ascending: true })

      if (error) throw error
      return data || []
    },
    create: async (appointment) => {
      const { data, error } = await supabase.from('appointments').insert([appointment]).select().single()
      if (error) throw error
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('appointments').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('appointments').delete().eq('id', id)
      if (error) throw error
    }
  },

  // Services
  services: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 50
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('services')
        .select('*', { count: 'exact' })
        .order('updated_at', { ascending: false })
        .range(from, to)

      if (filters.service_type) query = query.eq('service_type', filters.service_type)
      if (filters.status) query = query.eq('status', filters.status)

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    create: async (service) => {
      const { data, error } = await supabase.from('services').insert([service]).select().single()
      if (error) throw error
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('services').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('services').delete().eq('id', id)
      if (error) throw error
    }
  },

  // Staff
  staff: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 50
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('staff')
        .select('*', { count: 'exact' })
        .order('updated_at', { ascending: false })
        .range(from, to)

      if (filters.role) query = query.eq('role', filters.role)
      if (filters.status) query = query.eq('status', filters.status)

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    create: async (staff) => {
      const { data, error } = await supabase.from('staff').insert([staff]).select().single()
      if (error) throw error
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('staff').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('staff').delete().eq('id', id)
      if (error) throw error
    }
  },

  // Patient Charges
  patientCharges: {
    getAll: async (filters = {}) => {
      let query = supabase
        .from('patient_charges')
        .select(`
          *,
          patients (id, name, mr_number),
          doctors:prescribed_by (id, name, specialization),
          services (id, name, fee)
        `)
        .order('charge_date', { ascending: false })

      if (filters.patient_id) query = query.eq('patient_id', filters.patient_id)
      if (filters.payment_status) query = query.eq('payment_status', filters.payment_status)
      if (filters.charge_type) query = query.eq('charge_type', filters.charge_type)

      const { data, error } = await query
      if (error) throw error
      return data
    },
    getUnpaidByPatient: async (patientId) => {
      const { data, error } = await supabase
        .from('patient_charges')
        .select(`
          *,
          services (id, name, fee),
          doctors:prescribed_by (id, name)
        `)
        .eq('patient_id', patientId)
        .in('payment_status', ['Pending', 'Partially Paid'])
        .order('charge_date', { ascending: true })

      if (error) throw error
      return data || []
    },
    create: async (charge) => {
      const { data, error } = await supabase.from('patient_charges').insert([charge]).select().single()
      if (error) throw error
      return data
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('patient_charges').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('patient_charges').delete().eq('id', id)
      if (error) throw error
    }
  },

  // Invoices
  invoices: {
    getAll: async (filters = {}) => {
      // Add pagination support with defaults
      const page = filters.page || 1
      const limit = filters.limit || 50
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('invoices')
        .select(`
          *,
          patients (id, name, mr_number),
          invoice_items (*)
        `, { count: 'exact' })
        .order('invoice_date', { ascending: false })
        .range(from, to)

      if (filters.status) query = query.eq('status', filters.status)

      const { data, error, count } = await query
      if (error) throw error

      return {
        data,
        count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    },
    getById: async (id) => {
      try {
        // Try with doctor relation first
        const { data, error } = await supabase
          .from('invoices')
          .select(`
            *,
            patients (id, name, mr_number, phone, email, address),
            doctors (id, name, specialization),
            invoice_items (*)
          `)
          .eq('id', id)
          .single()

        if (error) {
          // If doctor relation fails (column doesn't exist), try without it
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('invoices')
            .select(`
              *,
              patients (id, name, mr_number, phone, email, address),
              invoice_items (*)
            `)
            .eq('id', id)
            .single()

          if (fallbackError) throw fallbackError
          return fallbackData
        }

        return data
      } catch (err) {
        throw err
      }
    },
    create: async (invoice, items) => {
      // Create invoice
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('invoices')
        .insert([invoice])
        .select()
        .single()

      if (invoiceError) throw invoiceError

      // Create invoice items
      const itemsWithInvoiceId = items.map(item => ({
        ...item,
        invoice_id: invoiceData.id
      }))

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsWithInvoiceId)

      if (itemsError) throw itemsError

      return invoiceData
    },
    update: async (id, updates) => {
      const { data, error } = await supabase.from('invoices').update(updates).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    delete: async (id) => {
      const { error } = await supabase.from('invoices').delete().eq('id', id)
      if (error) throw error
    },
    // Get all unpaid dues for a patient (appointments + charges)
    getUnpaidDuesByPatient: async (patientId) => {
      // Fetch unpaid appointments
      const unpaidAppointments = await db.appointments.getUnpaidByPatient(patientId)

      // Fetch unpaid charges
      const unpaidCharges = await db.patientCharges.getUnpaidByPatient(patientId)

      // Transform appointments to line items
      const appointmentItems = unpaidAppointments.map(apt => ({
        source: 'appointment',
        appointment_id: apt.id,
        description: `Consultation - ${apt.doctors?.name || 'Unknown'} (${new Date(apt.appointment_date).toLocaleDateString()})`,
        quantity: 1,
        unit_price: apt.consultation_fee || 0,
        amount: (apt.consultation_fee || 0) - (apt.paid_amount || 0),
        outstanding: (apt.consultation_fee || 0) - (apt.paid_amount || 0)
      }))

      // Transform charges to line items
      const chargeItems = unpaidCharges.map(charge => ({
        source: 'charge',
        charge_id: charge.id,
        service_id: charge.service_id,
        description: charge.description,
        quantity: charge.quantity || 1,
        unit_price: charge.unit_price,
        amount: charge.outstanding_amount || 0,
        outstanding: charge.outstanding_amount || 0
      }))

      return {
        appointments: unpaidAppointments,
        charges: unpaidCharges,
        lineItems: [...appointmentItems, ...chargeItems],
        totalOutstanding: [...appointmentItems, ...chargeItems].reduce((sum, item) => sum + (parseFloat(item.outstanding) || 0), 0)
      }
    }
  },

  // Settings
  settings: {
    getAll: async () => {
      const { data, error } = await supabase.from('settings').select('*').order('category', { ascending: true })
      if (error) throw error
      return data
    },
    getByCategory: async (category) => {
      const { data, error } = await supabase.from('settings').select('*').eq('category', category)
      if (error) throw error
      return data
    },
    getValue: async (category, key, defaultValue = null) => {
      const { data, error } = await supabase
        .from('settings')
        .select('setting_value, setting_type')
        .eq('category', category)
        .eq('setting_key', key)
        .single()

      if (error || !data) return defaultValue

      // Parse value based on type
      const value = data.setting_value
      switch (data.setting_type) {
        case 'number':
          return parseFloat(value)
        case 'boolean':
          return value === 'true'
        case 'json':
          return JSON.parse(value)
        default:
          return value
      }
    },
    getBulk: async (categories) => {
      const { data, error } = await supabase.from('settings').select('*').in('category', categories)
      if (error) throw error
      return data
    },
    upsert: async (category, key, value, type = 'string') => {
      const { data, error } = await supabase
        .from('settings')
        .upsert({
          category,
          setting_key: key,
          setting_value: value,
          setting_type: type,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'category,setting_key'
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    upsertMultiple: async (settings) => {
      const settingsData = settings.map(s => ({
        category: s.category,
        setting_key: s.key,
        setting_value: s.value,
        setting_type: s.type || 'string',
        updated_at: new Date().toISOString()
      }))

      const { data, error } = await supabase
        .from('settings')
        .upsert(settingsData, {
          onConflict: 'category,setting_key'
        })
        .select()

      if (error) throw error
      return data
    },
    update: async (category, key, value) => {
      const { data, error} = await supabase
        .from('settings')
        .upsert({ category, setting_key: key, setting_value: value })
        .eq('category', category)
        .eq('setting_key', key)
        .select()
        .single()

      if (error) throw error
      return data
    },
    delete: async (category, key) => {
      const { error } = await supabase
        .from('settings')
        .delete()
        .eq('category', category)
        .eq('setting_key', key)

      if (error) throw error
    }
  },

  // Users
  users: {
    login: async (email, password) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .eq('is_active', true)
        .single()

      if (error) throw error
      return data
    },
    loginSecure: async (email, password) => {
      try {
        // Fetch user by email only
        const { data: user, error } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .eq('is_active', true)
          .single()

        if (error || !user) {
          return { success: false, error: 'Invalid credentials' }
        }

        // Compare password with hashed password
        const isPasswordValid = await auth.comparePassword(password, user.password)

        if (!isPasswordValid) {
          return { success: false, error: 'Invalid credentials' }
        }

        return { success: true, user }
      } catch (error) {
        logger.error('Secure login error', error)
        return { success: false, error: 'Authentication failed' }
      }
    },
    create: async (userData) => {
      try {
        // Hash password before storing
        const hashedPassword = await auth.hashPassword(userData.password)

        const { data, error } = await supabase
          .from('users')
          .insert([{
            ...userData,
            password: hashedPassword
          }])
          .select()
          .single()

        if (error) throw error
        return data
      } catch (error) {
        logger.error('User creation error', error)
        throw error
      }
    },
    updatePassword: async (userId, newPassword) => {
      try {
        // Hash new password
        const hashedPassword = await auth.hashPassword(newPassword)

        const { data, error } = await supabase
          .from('users')
          .update({ password: hashedPassword })
          .eq('id', userId)
          .select()
          .single()

        if (error) throw error
        return data
      } catch (error) {
        logger.error('Password update error', error)
        throw error
      }
    },
    getById: async (id) => {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).single()
      if (error) throw error
      return data
    },
    updateLastLogin: async (id) => {
      const { data, error } = await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    }
  }
}
