import React from 'react'
import { Award, Calendar, CheckCircle2, MessageCircle } from 'lucide-react'
import {
  buildWhatsAppUrl,
  DOCTOR_FOCUS_AREAS,
  DOCTOR_QUALIFICATIONS_LIST,
  WHATSAPP_DEFAULT_MESSAGE,
} from '../lib/defaults'
import type { ClinicSettings } from '../types/clinic'
import { LeafWatermark, SectionEyebrow } from './BotanicalAccent'

interface DoctorProfileSectionProps {
  settings: ClinicSettings
}

export const DoctorProfileSection: React.FC<DoctorProfileSectionProps> = ({ settings }) => {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.doctor_name}, ${WHATSAPP_DEFAULT_MESSAGE}`
  )

  const qualificationsList = settings.qualifications
    ? settings.qualifications
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean)
    : DOCTOR_QUALIFICATIONS_LIST

  return (
    <section
      id="doctor"
      className="relative py-20 lg:py-24 bg-[#F0FDF4] botanical-dots overflow-hidden"
    >
      <LeafWatermark className="absolute bottom-6 -left-12 w-72 h-72 text-[#166534] opacity-40" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SectionEyebrow label="Doctor Profile" />
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Meet Your Wellness Practitioner
          </h2>
        </div>

        {/* Premium Green & White Doctor Profile Card */}
        <div className="rounded-[2rem] bg-white shadow-[0_24px_60px_-22px_rgba(20,83,45,0.2)] border border-[#166534]/12 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Portrait Column */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#166534] to-[#14532D] p-7 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#C5A059 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
                aria-hidden="true"
              />
              <div className="relative w-full max-w-[300px]">
                <div className="rounded-[1.75rem] p-2 bg-white/10 ring-1 ring-[#C5A059]/60 backdrop-blur-xs">
                  <div className="overflow-hidden rounded-[1.35rem] aspect-[3/4] bg-[#F0FDF4]">
                    <img
                      src={settings.profile_photo_url}
                      alt={`${settings.doctor_name} official portrait`}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="text-center mt-5">
                  <p className="font-serif text-xl font-bold text-white">{settings.doctor_name}</p>
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#BBF7D0] uppercase mt-1">
                    {settings.qualifications}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Information Column */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5A059] mb-2">
                Official Clinic Practitioner
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] mb-2">
                {settings.doctor_name}
              </h3>
              <p className="text-base text-[#166534] font-medium mb-6">{settings.doctor_role}</p>

              <div className="h-[1px] w-full bg-[#166534]/12 mb-7" />

              {/* Qualifications */}
              <div className="mb-7">
                <h4 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#14532D] mb-3.5">
                  <Award className="w-4 h-4 text-[#C5A059]" />
                  Qualifications
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {qualificationsList.map((qual) => (
                    <span
                      key={qual}
                      className="inline-flex items-center px-4 py-2 rounded-xl bg-[#F0FDF4] text-[#14532D] border border-[#166534]/15 text-sm font-bold tracking-wide"
                    >
                      {qual}
                    </span>
                  ))}
                </div>
              </div>

              {/* Professional Focus */}
              <div className="mb-8">
                <h4 className="text-sm font-bold uppercase tracking-wider text-[#14532D] mb-3.5">
                  Professional Focus
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {DOCTOR_FOCUS_AREAS.map((area) => (
                    <li key={area} className="flex items-center gap-2.5 text-[15px] text-[#14532D]/90">
                      <CheckCircle2 className="w-4.5 h-4.5 text-[#22C55E] shrink-0" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  id="doctor-book-btn"
                  href="#appointment"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm sm:text-[15px] font-semibold shadow-sm hover:shadow-md transition-all"
                >
                  <Calendar className="w-4 h-4 text-[#C5A059]" />
                  Book Appointment
                </a>

                <a
                  id="doctor-whatsapp-btn"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm sm:text-[15px] font-semibold shadow-sm hover:shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  Contact on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
