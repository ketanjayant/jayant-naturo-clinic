export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled'

export type ReviewApprovalStatus = 'pending' | 'approved' | 'rejected' | 'hidden'

export interface Appointment {
  id: string
  appointment_reference: string
  patient_name: string
  mobile_number: string
  age: number
  gender: string | null
  service: string
  preferred_date: string
  preferred_time: string
  message: string | null
  status: AppointmentStatus
  created_at: string
}

export interface Review {
  id: string
  display_name: string
  rating: number
  review_text: string
  approval_status: ReviewApprovalStatus
  created_at: string
}

export interface ServiceItem {
  id: string
  service_name: string
  description: string
  details?: string | null
  image_url: string
  is_active: boolean
  sort_order: number
  created_at?: string
  updated_at?: string
}

export interface ClinicSettings {
  id: number
  clinic_name: string
  tagline: string
  hero_subtitle: string
  about_heading: string
  about_description: string
  doctor_name: string
  doctor_role: string
  qualifications: string
  phone_number: string
  whatsapp_number: string
  address: string
  latitude: number
  longitude: number
  profile_photo_url: string
  clinic_hours: string
  updated_at?: string
}
