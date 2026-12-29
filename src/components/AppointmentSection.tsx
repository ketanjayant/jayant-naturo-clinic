import React, { useEffect, useState } from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { submitAppointment } from '../lib/api'
import {
  buildAppointmentWhatsAppMessage,
  buildWhatsAppUrl,
  generateAppointmentReference,
  PREFERRED_TIME_SLOTS,
} from '../lib/defaults'
import { isSupabaseConfigured } from '../lib/supabase'
import type { ClinicSettings, ServiceItem } from '../types/clinic'
import { SectionEyebrow } from './BotanicalAccent'

interface AppointmentSectionProps {
  settings: ClinicSettings
  services: ServiceItem[]
  preselectedService: string
}

interface ConfirmedBooking {
  reference: string
  patientName: string
  mobileNumber: string
  age: string
  gender: string
  service: string
  preferredDate: string
  preferredTime: string
  message: string
  savedToDb: boolean
  whatsappUrl: string
  notice?: string
}

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const AppointmentSection: React.FC<AppointmentSectionProps> = ({
  settings,
  services,
  preselectedService,
}) => {
  const [patientName, setPatientName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [service, setService] = useState(
    preselectedService || services[0]?.service_name || 'Naturopathy Treatment'
  )
  const [preferredDate, setPreferredDate] = useState('')
  const [preferredTime, setPreferredTime] = useState(PREFERRED_TIME_SLOTS[0])
  const [message, setMessage] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null)

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService)
    }
  }, [preselectedService])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const cleanName = patientName.trim()
    const cleanPhone = mobileNumber.replace(/\D/g, '')
    const parsedAge = Number(age)

    if (cleanName.length < 2) {
      setError('Please enter the patient full name.')
      return
    }
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    if (!age || Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Please enter a valid age between 1 and 120.')
      return
    }
    if (!service) {
      setError('Please select a clinic service.')
      return
    }
    if (!preferredDate) {
      setError('Please select a preferred appointment date.')
      return
    }
    if (!preferredTime) {
      setError('Please select a preferred appointment time.')
      return
    }

    setSubmitting(true)
    try {
      const reference = generateAppointmentReference()
      const result = await submitAppointment({
        appointment_reference: reference,
        patient_name: cleanName,
        mobile_number: cleanPhone.slice(-10),
        age: parsedAge,
        gender: gender || null,
        service,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        message: message.trim() || null,
      })

      if (isSupabaseConfigured && !result.savedToDb) {
        setError(result.error || 'Could not save appointment request. Please try again.')
        return
      }

      const waMessage = buildAppointmentWhatsAppMessage({
        patientName: cleanName,
        mobileNumber: cleanPhone.slice(-10),
        age: parsedAge,
        gender,
        service,
        preferredDate,
        preferredTime,
        message: message.trim(),
        appointmentId: reference,
      })

      const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, waMessage)

      setConfirmed({
        reference,
        patientName: cleanName,
        mobileNumber: cleanPhone.slice(-10),
        age: String(parsedAge),
        gender,
        service,
        preferredDate,
        preferredTime,
        message: message.trim(),
        savedToDb: result.savedToDb,
        whatsappUrl,
        notice: !result.savedToDb ? result.error : undefined,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setConfirmed(null)
    setPatientName('')
    setMobileNumber('')
    setAge('')
    setGender('')
    setPreferredDate('')
    setMessage('')
    setError(null)
  }

  return (
    <section id="appointment" className="py-20 lg:py-24 bg-[#F0FDF4] botanical-dots">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Information Panel */}
          <div className="lg:col-span-5">
            <SectionEyebrow label="Book Appointment" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] leading-tight mb-4">
              Schedule Your Natural Wellness Consultation
            </h2>
            <p className="text-base text-[#14532D]/80 leading-relaxed mb-8">
              Submit your preferred date and service online — no patient account or login required.
              All appointment requests are recorded as <strong>Pending</strong> until confirmed by
              the clinic.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[#166534]/12 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#14532D] text-sm">Instant Reference ID</h3>
                  <p className="text-sm text-[#14532D]/75 mt-0.5">
                    Every request receives a unique appointment reference number for easy clinic
                    follow-up.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[#166534]/12 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#14532D] text-sm">
                    Direct WhatsApp Confirmation
                  </h3>
                  <p className="text-sm text-[#14532D]/75 mt-0.5">
                    After submitting, send your pre-filled appointment details straight to{' '}
                    <strong>{settings.whatsapp_number}</strong> on WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[#166534]/12 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#14532D] text-sm">Clinic Consultation Hours</h3>
                  <p className="text-sm text-[#14532D]/75 mt-0.5">{settings.clinic_hours}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`tel:+91${settings.phone_number.replace(/\D/g, '').slice(-10)}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#DCFCE7]/50 text-[#14532D] text-sm font-semibold border border-[#166534]/20 shadow-xs transition-colors"
              >
                <Phone className="w-4 h-4 text-[#166534]" />
                Call {settings.phone_number}
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp_number,
                  'Hello Jayant Naturo Clinic, I would like to enquire about appointment availability.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Now
              </a>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-[2rem] bg-white p-6 sm:p-9 lg:p-10 shadow-[0_20px_50px_-20px_rgba(20,83,45,0.2)] border border-[#166534]/12">
              {confirmed ? (
                <div className="text-center py-4 animate-fade-up">
                  <div className="w-16 h-16 rounded-full bg-[#F0FDF4] border border-[#22C55E]/40 text-[#166534] flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <p className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF9C3] text-[#854D0E] text-xs font-bold uppercase tracking-wider mb-3">
                    Status: Pending Confirmation
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#14532D] mb-2">
                    Appointment Request Received
                  </h3>
                  <p className="text-sm sm:text-base text-[#14532D]/80 max-w-md mx-auto mb-6">
                    Thank you, <strong>{confirmed.patientName}</strong>. Your request has been
                    generated with reference ID below. It will remain pending until confirmed by{' '}
                    {settings.clinic_name}.
                  </p>

                  {confirmed.notice && (
                    <div className="mb-6 flex items-start gap-2.5 text-left p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm">
                      <Info className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{confirmed.notice}</span>
                    </div>
                  )}

                  <div className="text-left rounded-2xl bg-[#F0FDF4] border border-[#166534]/15 p-5 mb-7 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 pb-2.5 border-b border-[#166534]/12">
                      <span className="text-[#14532D]/70 font-medium">Appointment ID</span>
                      <span className="font-bold text-[#166534] font-mono">
                        {confirmed.reference}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#14532D]/70">Patient Name</span>
                      <span className="font-semibold text-[#14532D]">{confirmed.patientName}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#14532D]/70">Mobile Number</span>
                      <span className="font-semibold text-[#14532D]">{confirmed.mobileNumber}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#14532D]/70">Service</span>
                      <span className="font-semibold text-[#14532D] text-right">
                        {confirmed.service}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#14532D]/70">Preferred Date &amp; Time</span>
                      <span className="font-semibold text-[#14532D] text-right">
                        {confirmed.preferredDate} • {confirmed.preferredTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a
                      id="appointment-send-whatsapp-btn"
                      href={confirmed.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm sm:text-[15px] shadow-md transition-all"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Send Details on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#14532D] font-semibold text-sm border border-[#166534]/20 transition-colors cursor-pointer"
                    >
                      Book Another Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="mb-2">
                    <h3 className="font-serif text-2xl font-bold text-[#14532D]">
                      Request an Appointment
                    </h3>
                    <p className="text-sm text-[#14532D]/70 mt-1">
                      Fields marked with <span className="text-red-600">*</span> are required.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
                    >
                      <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="apt-name"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Patient Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-name"
                        type="text"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Enter full name"
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="apt-mobile"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-mobile"
                        type="tel"
                        required
                        inputMode="tel"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="apt-age"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Age <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-age"
                        type="number"
                        min={1}
                        max={120}
                        required
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g. 34"
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="apt-gender"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Gender <span className="text-[#14532D]/45 font-normal">(optional)</span>
                      </label>
                      <select
                        id="apt-gender"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="apt-service"
                      className="block text-sm font-semibold text-[#14532D] mb-1.5"
                    >
                      Select Service <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="apt-service"
                      required
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.service_name}>
                          {s.service_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="apt-date"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Preferred Appointment Date <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-date"
                        type="date"
                        required
                        min={getTodayIso()}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="apt-time"
                        className="block text-sm font-semibold text-[#14532D] mb-1.5"
                      >
                        Preferred Time <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="apt-time"
                        required
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition"
                      >
                        {PREFERRED_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="apt-message"
                      className="block text-sm font-semibold text-[#14532D] mb-1.5"
                    >
                      Additional Message{' '}
                      <span className="text-[#14532D]/45 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="apt-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe your concern or preferred timing..."
                      className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 bg-white text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] transition resize-none"
                    />
                  </div>

                  <button
                    id="appointment-submit-btn"
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-[#166534] hover:bg-[#14532D] disabled:opacity-65 text-white text-base font-bold shadow-md shadow-[#166534]/25 hover:shadow-lg transition-all cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <Calendar className="w-5 h-5 text-[#C5A059]" />
                        Book Appointment
                      </>
                    )}
                  </button>

                  <p className="text-xs text-center text-[#14532D]/60">
                    Your personal contact details are kept private and are never displayed publicly.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
