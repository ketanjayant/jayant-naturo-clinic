import { supabase, isSupabaseConfigured } from './supabase'
import { DEFAULT_CLINIC_SETTINGS, DEFAULT_SERVICES } from './defaults'
import type {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  Review,
  ReviewApprovalStatus,
  ServiceItem,
} from '../types/clinic'

export async function fetchClinicSettings(): Promise<ClinicSettings> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_CLINIC_SETTINGS
  }
  const { data, error } = await supabase
    .from('clinic_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error || !data) {
    return DEFAULT_CLINIC_SETTINGS
  }
  return data as ClinicSettings
}

export async function fetchActiveServices(): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_SERVICES.filter((s) => s.is_active)
  }
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('service_name', { ascending: true })

  if (error || !data) {
    return DEFAULT_SERVICES.filter((s) => s.is_active)
  }
  return data as ServiceItem[]
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('service_name', { ascending: true })

  if (error) throw error
  return (data || []) as ServiceItem[]
}

export async function saveServiceAdmin(
  service: Partial<ServiceItem> & { service_name: string; description: string; image_url: string }
): Promise<ServiceItem> {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (service.id) {
    const { data, error } = await supabase
      .from('services')
      .update({
        service_name: service.service_name,
        description: service.description,
        details: service.details ?? null,
        image_url: service.image_url,
        is_active: service.is_active ?? true,
        sort_order: service.sort_order ?? 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', service.id)
      .select()
      .single()
    if (error) throw error
    return data as ServiceItem
  } else {
    const { data, error } = await supabase
      .from('services')
      .insert({
        service_name: service.service_name,
        description: service.description,
        details: service.details ?? null,
        image_url: service.image_url,
        is_active: service.is_active ?? true,
        sort_order: service.sort_order ?? 0,
      })
      .select()
      .single()
    if (error) throw error
    return data as ServiceItem
  }
}

export async function deleteServiceAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}

export async function submitAppointment(payload: {
  appointment_reference: string
  patient_name: string
  mobile_number: string
  age: number
  gender: string | null
  service: string
  preferred_date: string
  preferred_time: string
  message: string | null
}): Promise<{ savedToDb: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      savedToDb: false,
      error:
        'Supabase environment variables are not configured yet. Your WhatsApp booking message is ready below.',
    }
  }

  const { error } = await supabase.from('appointments').insert({
    ...payload,
    status: 'Pending',
  })

  if (error) {
    return { savedToDb: false, error: error.message }
  }
  return { savedToDb: true }
}

export async function fetchAppointmentsAdmin(): Promise<Appointment[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []) as Appointment[]
}

export async function updateAppointmentStatusAdmin(
  id: string,
  status: AppointmentStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteAppointmentAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('appointments').delete().eq('id', id)
  if (error) throw error
}

export async function fetchApprovedReviews(): Promise<{ reviews: Review[]; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { reviews: [] }
  }
  const { data, error } = await supabase
    .from('reviews')
    .select('id, display_name, rating, review_text, approval_status, created_at')
    .eq('approval_status', 'approved')
    .order('created_at', { ascending: false })

  if (error) {
    return { reviews: [], error: error.message }
  }
  return { reviews: (data || []) as Review[] }
}

export async function submitReview(payload: {
  display_name: string
  rating: number
  review_text: string
}): Promise<{ savedToDb: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      savedToDb: false,
      error:
        'Connect Supabase (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) to permanently store and publish patient reviews across all devices.',
    }
  }
  const { error } = await supabase.from('reviews').insert({
    display_name: payload.display_name.trim(),
    rating: payload.rating,
    review_text: payload.review_text.trim(),
    approval_status: 'pending',
  })
  if (error) {
    return { savedToDb: false, error: error.message }
  }
  return { savedToDb: true }
}

export async function fetchAllReviewsAdmin(): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []) as Review[]
}

export async function updateReviewStatusAdmin(
  id: string,
  approval_status: ReviewApprovalStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('reviews').update({ approval_status }).eq('id', id)
  if (error) throw error
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

export async function updateClinicSettingsAdmin(
  updates: Partial<ClinicSettings>
): Promise<ClinicSettings> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('clinic_settings')
    .upsert({
      id: 1,
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()
  if (error) throw error
  return data as ClinicSettings
}

export async function checkCurrentUserIsAdmin(): Promise<boolean> {
  if (!supabase) return false
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return false
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle()
  if (error || !data) return false
  return true
}
