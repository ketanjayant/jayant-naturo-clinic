import React from 'react'
import { ArrowRight, Calendar, MapPin, MessageCircle, ShieldCheck } from 'lucide-react'
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGE } from '../lib/defaults'
import type { ClinicSettings } from '../types/clinic'
import { LeafWatermark } from './BotanicalAccent'

interface HeroSectionProps {
  settings: ClinicSettings
}

export const HeroSection: React.FC<HeroSectionProps> = ({ settings }) => {
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, WHATSAPP_DEFAULT_MESSAGE)

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-white via-[#F0FDF4] to-[#E6F9EC]"
    >
      {/* Peaceful clinic sunlit backdrop subtly blended */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <img
          src="/images/hero-clinic.jpg"
          alt=""
          className="w-full h-full object-cover opacity-[0.13] object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-[#F0FDF4]/80" />
      </div>

      {/* Subtle botanical leaf watermarks */}
      <LeafWatermark className="absolute -top-8 -left-10 w-64 h-64 text-[#166534] opacity-70" />
      <LeafWatermark className="absolute -bottom-12 right-0 w-72 h-72 text-[#166534] opacity-50 rotate-180" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7 animate-fade-up">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#166534] mb-4">
              <span className="h-[2px] w-8 bg-[#C5A059] rounded-full" aria-hidden="true" />
              Welcome to {settings.clinic_name}
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#14532D] leading-[1.12] tracking-tight mb-5">
              {settings.tagline}
            </h1>

            <p className="text-base sm:text-lg text-[#14532D]/85 leading-relaxed max-w-xl mb-8">
              {settings.hero_subtitle}
            </p>

            {/* Three Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 mb-9">
              <a
                id="hero-book-btn"
                href="#appointment"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm sm:text-[15px] font-semibold shadow-md shadow-[#166534]/20 hover:shadow-lg transition-all"
              >
                <Calendar className="w-4 h-4 text-[#C5A059]" />
                Book Appointment
              </a>

              <a
                id="hero-whatsapp-btn"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm sm:text-[15px] font-semibold shadow-md shadow-[#16A34A]/20 hover:shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Consultation
              </a>

              <a
                id="hero-services-btn"
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-[#F0FDF4] text-[#14532D] text-sm sm:text-[15px] font-semibold border border-[#166534]/25 shadow-sm transition-all"
              >
                Explore Services
                <ArrowRight className="w-4 h-4 text-[#166534]" />
              </a>
            </div>

            {/* Subtle factual clinic highlights strip */}
            <div className="pt-6 border-t border-[#166534]/12 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#166534]/15 flex items-center justify-center shrink-0 text-[#166534]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Clinic Location
                  </p>
                  <p className="text-sm text-[#14532D]/85 leading-snug">
                    Bugrasi, Bulandshahr, UP – 245403
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#166534]/15 flex items-center justify-center shrink-0 text-[#166534]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Patient-Centred Care
                  </p>
                  <p className="text-sm text-[#14532D]/85 leading-snug">
                    Non-invasive natural wellness consultations
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Prominent Official Doctor Portrait (EXACT uploaded photo) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end animate-fade-up">
            <div className="relative w-full max-w-[380px]">
              {/* Subtle green & gold decorative botanical frame */}
              <div
                className="absolute -inset-3 rounded-[2.25rem] bg-gradient-to-br from-[#166534]/15 via-[#22C55E]/10 to-[#C5A059]/20 -rotate-2"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-3 -right-3 w-24 h-24 rounded-full bg-[#22C55E]/15 blur-xl"
                aria-hidden="true"
              />

              {/* Official Doctor Card */}
              <div className="relative rounded-[2rem] bg-white p-3 shadow-[0_20px_50px_-18px_rgba(20,83,45,0.25)] border border-[#166534]/15">
                <div className="relative overflow-hidden rounded-[1.5rem] bg-[#F0FDF4] aspect-[3/4]">
                  <img
                    src={settings.profile_photo_url}
                    alt={`${settings.doctor_name} — ${settings.qualifications}, ${settings.doctor_role}`}
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Subtle gentle bottom gradient so photo blends gracefully */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#14532D]/20 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </div>

                {/* Required caption below the photograph */}
                <div className="pt-4 pb-2 px-2 text-center">
                  <h2 className="font-serif text-xl sm:text-[22px] font-bold text-[#14532D] tracking-tight">
                    {settings.doctor_name}
                  </h2>
                  <p className="mt-1 text-xs sm:text-[13px] font-bold tracking-[0.08em] text-[#166534] uppercase">
                    {settings.qualifications}
                  </p>
                  <div className="w-12 h-[1.5px] bg-[#C5A059] mx-auto my-2 rounded-full" />
                  <p className="text-sm text-[#14532D]/80 font-medium">
                    {settings.doctor_role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
