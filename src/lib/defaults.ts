import type { ClinicSettings, ServiceItem } from '../types/clinic'

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  id: 1,
  clinic_name: 'Jayant Naturo Clinic',
  tagline: 'Natural Healing, Holistic Wellness',
  hero_subtitle:
    'Experience personalised healthcare through naturopathy, yoga therapy and natural wellness practices.',
  about_heading: 'About Jayant Naturo Clinic',
  about_description:
    'Jayant Naturo Clinic is dedicated to promoting health and wellness through natural healing approaches, naturopathy, yoga therapy and holistic lifestyle management. Our aim is to provide personalised care with a focus on improving overall well-being and quality of life.',
  doctor_name: 'DR. K.K. JAYANT',
  doctor_role: 'Naturopathy & Holistic Wellness Practitioner',
  qualifications: 'BNYS, CMS AND ED, CCT',
  phone_number: '9520099231',
  whatsapp_number: '+91 9520099231',
  address: 'Mohalla Bhoor Vala, JIC Road, Bugrasi, Bulandshahr, Uttar Pradesh, India – 245403',
  latitude: 28.6118259,
  longitude: 78.144488,
  profile_photo_url: '/images/doctor-jayant.png',
  clinic_hours: 'Mon – Sat: 9:00 AM – 2:00 PM & 4:00 PM – 7:00 PM | Sun: By Appointment',
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc-1',
    service_name: 'Naturopathy Treatment',
    description:
      "Individualised natural healthcare plans focused on supporting the body's innate restorative capacity using gentle non-invasive modalities.",
    details:
      "Consultations assess daily habits, digestion, sleep, stress levels and physical comfort. Supportive natural modalities such as hydro-based care, mud packs, herbal compresses and lifestyle adjustments are recommended according to each patient's needs.",
    image_url: '/images/svc-naturopathy.jpg',
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'svc-2',
    service_name: 'Cupping Therapy',
    description:
      'Traditional suction-based wellness therapy designed to promote local circulation, relieve muscular tightness and encourage relaxation.',
    details:
      'Conducted in a clean, hygienic clinical environment using sanitised therapy cups. Often incorporated as supportive care for shoulder tension, back stiffness and general muscular fatigue.',
    image_url: '/images/svc-cupping.jpg',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'svc-3',
    service_name: 'Dry Needling',
    description:
      'Targeted musculoskeletal technique addressing myofascial trigger points to support muscular comfort and healthy range of motion.',
    details:
      'Performed carefully following an individual physical assessment using sterile single-use supplies. Commonly paired with corrective stretching and movement guidance.',
    image_url: '/images/svc-dry-needling.jpg',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'svc-4',
    service_name: 'Yoga Therapy',
    description:
      'Structured therapeutic postures, breathwork (pranayama) and guided relaxation tailored to age, mobility and personal wellness goals.',
    details:
      'One-on-one and guided therapeutic yoga routines designed to improve flexibility, posture, respiratory comfort, joint mobility and everyday stress resilience.',
    image_url: '/images/svc-yoga-therapy.jpg',
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'svc-5',
    service_name: 'Acupuncture',
    description:
      'Holistic meridian-based practice aimed at supporting balance, relaxation and natural comfort alongside lifestyle guidance.',
    details:
      'Calm, sterile sessions thoughtfully planned after listening to your health history and symptoms. Offered as supportive complementary care without invasive procedures.',
    image_url: '/images/svc-acupuncture.jpg',
    is_active: true,
    sort_order: 5,
  },
  {
    id: 'svc-6',
    service_name: 'Pain Management',
    description:
      'Conservative, non-surgical supportive care for back, neck, knee and joint discomfort combining natural therapies and mobility work.',
    details:
      'Each plan focuses on identifying contributing postural or lifestyle factors while using gentle manual care, targeted therapies and home exercise guidance to support daily comfort.',
    image_url: '/images/svc-pain-management.jpg',
    is_active: true,
    sort_order: 6,
  },
  {
    id: 'svc-7',
    service_name: 'Physiotherapy & Rehabilitation Support',
    description:
      'Guided functional movement, strengthening and recovery support to help improve mobility, balance and confidence in daily activity.',
    details:
      'Suitable for individuals seeking structured rehabilitation exercises, post-discomfort conditioning, joint mobility drills and ergonomic posture support.',
    image_url: '/images/svc-physiotherapy.jpg',
    is_active: true,
    sort_order: 7,
  },
  {
    id: 'svc-8',
    service_name: 'Fasting Therapy',
    description:
      'Supervised, safe and mindful dietary rest protocols rooted in naturopathic principles to support digestive balance and vitality.',
    details:
      'Recommendations are always personalised based on age, health status and routine. Never generic or extreme—patients receive clear preparation and gentle refeeding guidance.',
    image_url: '/images/svc-fasting-therapy.jpg',
    is_active: true,
    sort_order: 8,
  },
  {
    id: 'svc-9',
    service_name: 'Diet & Nutrition Guidance',
    description:
      'Practical, whole-food Indian nutrition planning aligned with seasonal ingredients, digestion and sustainable daily habits.',
    details:
      'Rather than restrictive crash diets, patients receive realistic meal patterns emphasizing wholesome plant-rich foods, hydration and mindful eating habits.',
    image_url: '/images/svc-diet-nutrition.jpg',
    is_active: true,
    sort_order: 9,
  },
  {
    id: 'svc-10',
    service_name: 'Lifestyle Management',
    description:
      'Holistic coaching across sleep hygiene, stress reduction, daily rhythm (dinacharya) and sustainable wellness habits.',
    details:
      'A calm, step-by-step approach to help working professionals, families and seniors establish balanced routines that support long-term well-being.',
    image_url: '/images/svc-lifestyle.jpg',
    is_active: true,
    sort_order: 10,
  },
  {
    id: 'svc-11',
    service_name: 'Manual Therapy',
    description:
      'Hands-on gentle soft tissue and joint mobilisation techniques aimed at easing stiffness and improving functional comfort.',
    details:
      'Tailored to patient comfort level and combined with simple home care stretches so improvements carry over into everyday movement.',
    image_url: '/images/svc-manual-therapy.jpg',
    is_active: true,
    sort_order: 11,
  },
  {
    id: 'svc-12',
    service_name: 'Natural Wellness Consultation',
    description:
      'A comprehensive, unhurried first visit to discuss your health concerns, daily routine and personalised natural care roadmap.',
    details:
      'Ideal for anyone new to naturopathy or seeking thoughtful, patient-centred guidance on preventive wellness and holistic self-care.',
    image_url: '/images/svc-consultation.jpg',
    is_active: true,
    sort_order: 12,
  },
]

export const WHATSAPP_DEFAULT_MESSAGE =
  'Hello Jayant Naturo Clinic, I would like to know more about your treatment services and book an appointment.'

export function buildWhatsAppUrl(phoneDigits: string, message?: string): string {
  const cleanDigits = phoneDigits.replace(/\D/g, '')
  const normalized = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits
  if (!message) {
    return `https://wa.me/${normalized}`
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function buildAppointmentWhatsAppMessage(details: {
  patientName: string
  mobileNumber: string
  age: number | string
  gender?: string
  service: string
  preferredDate: string
  preferredTime: string
  message?: string
  appointmentId: string
}): string {
  return `Hello Jayant Naturo Clinic,

I would like to book an appointment.

Patient Name: ${details.patientName}
Mobile Number: ${details.mobileNumber}
Age: ${details.age}${details.gender ? `\nGender: ${details.gender}` : ''}
Selected Service: ${details.service}
Preferred Date: ${details.preferredDate}
Preferred Time: ${details.preferredTime}
Additional Message: ${details.message?.trim() || 'None'}
Appointment ID: ${details.appointmentId}

Please confirm my appointment.`
}

export function generateAppointmentReference(): string {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let rand = ''
  const buf = new Uint32Array(4)
  crypto.getRandomValues(buf)
  for (let i = 0; i < 4; i++) {
    rand += chars[buf[i] % chars.length]
  }
  return `JNC-${yy}${mm}${dd}-${rand}`
}

export const PREFERRED_TIME_SLOTS = [
  '09:00 AM – 10:00 AM',
  '10:00 AM – 11:00 AM',
  '11:00 AM – 12:00 PM',
  '12:00 PM – 01:00 PM',
  '01:00 PM – 02:00 PM',
  '04:00 PM – 05:00 PM',
  '05:00 PM – 06:00 PM',
  '06:00 PM – 07:00 PM',
]

export const DOCTOR_FOCUS_AREAS = [
  'Naturopathy',
  'Yoga Therapy',
  'Holistic Wellness',
  'Natural Pain Management',
  'Lifestyle Management',
  'Rehabilitation Support',
]

export const DOCTOR_QUALIFICATIONS_LIST = ['BNYS', 'CMS AND ED', 'CCT']
