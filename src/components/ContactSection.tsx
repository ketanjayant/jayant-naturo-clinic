import React from 'react'
import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react'
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGE } from '../lib/defaults'
import type { ClinicSettings } from '../types/clinic'
import { SectionEyebrow } from './BotanicalAccent'

interface ContactSectionProps {
  settings: ClinicSettings
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const lat = settings.latitude
  const lng = settings.longitude
  const phoneDigits = settings.phone_number.replace(/\D/g, '').slice(-10)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, WHATSAPP_DEFAULT_MESSAGE)

  return (
    <section id="contact" className="py-20 lg:py-24 bg-[#F0FDF4] botanical-dots">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <SectionEyebrow label="Contact & Location" />
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight mb-3">
            Visit {settings.clinic_name}
          </h2>
          <p className="text-base text-[#14532D]/80 leading-relaxed">
            Find us easily on JIC Road in Bugrasi, Bulandshahr. Reach out via phone or WhatsApp for
            appointment guidance and directions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Details Card */}
          <div className="lg:col-span-5 rounded-[2rem] bg-white p-7 sm:p-9 shadow-[0_20px_50px_-20px_rgba(20,83,45,0.18)] border border-[#166534]/12 flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#14532D] mb-1">
                {settings.clinic_name}
              </h3>
              <p className="text-sm font-medium text-[#166534] mb-6">
                {settings.doctor_name} • {settings.qualifications}
              </p>

              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#166534] border border-[#166534]/15 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#166534] mb-1">
                      Clinic Address
                    </p>
                    <p className="text-[15px] text-[#14532D]/90 leading-relaxed">
                      {settings.address}
                    </p>
                    <p className="text-xs text-[#14532D]/60 mt-1 font-mono">
                      Coordinates: {lat}, {lng}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#166534] border border-[#166534]/15 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#166534] mb-1">
                      Phone &amp; WhatsApp
                    </p>
                    <a
                      href={`tel:+91${phoneDigits}`}
                      className="text-base font-bold text-[#14532D] hover:text-[#166534] transition-colors"
                    >
                      +91 {phoneDigits}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#166534] border border-[#166534]/15 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#166534] mb-1">
                      Consultation Timings
                    </p>
                    <p className="text-sm text-[#14532D]/85 leading-relaxed">
                      {settings.clinic_hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Required Action Buttons */}
            <div className="mt-8 pt-6 border-t border-[#166534]/12 flex flex-wrap gap-3">
              <a
                id="contact-directions-btn"
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4 text-[#C5A059] shrink-0" />
                Get Directions
              </a>

              <a
                id="contact-call-btn"
                href={`tel:+91${phoneDigits}`}
                className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#14532D] text-sm font-semibold border border-[#166534]/20 transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#166534] shrink-0" />
                Call Now
              </a>

              <a
                id="contact-whatsapp-btn"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[125px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Responsive Interactive Google Maps Embed */}
          <div className="lg:col-span-7 rounded-[2rem] overflow-hidden bg-white shadow-[0_20px_50px_-20px_rgba(20,83,45,0.18)] border border-[#166534]/12 min-h-[360px] lg:min-h-[460px] relative">
            <iframe
              title={`${settings.clinic_name} Location Map`}
              src={embedUrl}
              className="w-full h-full min-h-[360px] lg:min-h-[460px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  )
}
