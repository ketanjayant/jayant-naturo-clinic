import React, { useState } from 'react'
import {
  Activity,
  Apple,
  Calendar,
  CircleDot,
  Compass,
  Droplets,
  Flower2,
  HandHeart,
  HeartPulse,
  Leaf,
  MessageCircle,
  Sparkles,
  Stethoscope,
  SunMedium,
  X,
} from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/defaults'
import type { ClinicSettings, ServiceItem } from '../types/clinic'
import { SectionEyebrow } from './BotanicalAccent'

interface ServicesSectionProps {
  services: ServiceItem[]
  settings: ClinicSettings
  onBookService: (serviceName: string) => void
}

function getServiceIcon(name: string) {
  const lower = name.toLowerCase()
  if (lower.includes('naturopath')) return Leaf
  if (lower.includes('cupping')) return CircleDot
  if (lower.includes('dry needling')) return Sparkles
  if (lower.includes('yoga')) return Flower2
  if (lower.includes('acupuncture')) return Compass
  if (lower.includes('pain')) return HeartPulse
  if (lower.includes('physio') || lower.includes('rehab')) return Activity
  if (lower.includes('fasting')) return Droplets
  if (lower.includes('diet') || lower.includes('nutrition')) return Apple
  if (lower.includes('lifestyle')) return SunMedium
  if (lower.includes('manual')) return HandHeart
  return Stethoscope
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  settings,
  onBookService,
}) => {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null)

  const handleBookClick = (serviceName: string) => {
    setSelectedService(null)
    onBookService(serviceName)
  }

  return (
    <section id="services" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <SectionEyebrow label="Our Services" />
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight mb-4">
            Holistic &amp; Natural Care Services
          </h2>
          <p className="text-base text-[#14532D]/80 leading-relaxed">
            Explore our supportive naturopathy, yoga therapy and wellness services designed around
            individual comfort and healthy lifestyle habits. Care plans are personalised following
            consultation and do not replace emergency medical care.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-[#F0FDF4] border border-[#166534]/15">
            <p className="text-[#14532D]/80">
              No services are currently published. Please contact the clinic directly on WhatsApp.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {services.map((service) => {
              const Icon = getServiceIcon(service.service_name)
              return (
                <article
                  key={service.id}
                  className="group flex flex-col rounded-2xl bg-white border border-[#166534]/12 overflow-hidden shadow-[0_6px_24px_-14px_rgba(20,83,45,0.16)] hover:shadow-[0_18px_38px_-16px_rgba(20,83,45,0.24)] hover:border-[#166534]/28 transition-all duration-300"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F0FDF4]">
                    <img
                      src={service.image_url || '/images/svc-naturopathy.jpg'}
                      alt={service.service_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-3.5 left-3.5 w-10 h-10 rounded-xl bg-white/95 backdrop-blur-xs text-[#166534] shadow-sm flex items-center justify-center border border-[#166534]/10">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 p-6">
                    <h3 className="font-serif text-xl font-bold text-[#14532D] mb-2.5 leading-snug">
                      {service.service_name}
                    </h3>
                    <p className="text-sm text-[#14532D]/80 leading-relaxed mb-6 flex-1">
                      {service.description}
                    </p>

                    <div className="flex items-center gap-2.5 pt-4 border-t border-[#166534]/10">
                      <button
                        type="button"
                        onClick={() => setSelectedService(service)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#14532D] text-sm font-semibold border border-[#166534]/15 transition-colors cursor-pointer"
                      >
                        Learn More
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookClick(service.service_name)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Book Appointment
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Quick WhatsApp banner below services */}
        <div className="mt-14 rounded-2xl bg-gradient-to-r from-[#166534] to-[#14532D] px-6 py-7 sm:px-10 sm:py-8 flex flex-col md:flex-row items-center justify-between gap-6 text-white shadow-lg">
          <div className="text-center md:text-left">
            <h3 className="font-serif text-2xl font-bold mb-1">
              Unsure which consultation suits your needs?
            </h3>
            <p className="text-[#DCFCE7] text-sm sm:text-base">
              Speak directly with Jayant Naturo Clinic on WhatsApp for guidance before visiting.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              settings.whatsapp_number,
              'Hello Jayant Naturo Clinic, I would like guidance on choosing the right service for my consultation.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white font-semibold text-sm sm:text-[15px] shadow-md transition-colors"
          >
            <MessageCircle className="w-4.5 h-4.5" />
            Ask on WhatsApp
          </a>
        </div>
      </div>

      {/* Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14532D]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden border border-[#166534]/15 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 sm:h-60 bg-[#F0FDF4]">
              <img
                src={selectedService.image_url || '/images/svc-naturopathy.jpg'}
                alt={selectedService.service_name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 text-[#14532D] hover:bg-[#166534] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#C5A059] mb-1.5">
                Service Overview
              </p>
              <h3
                id="service-modal-title"
                className="font-serif text-2xl sm:text-3xl font-bold text-[#14532D] mb-3"
              >
                {selectedService.service_name}
              </h3>
              <p className="text-[15px] text-[#14532D]/85 leading-relaxed mb-4">
                {selectedService.description}
              </p>
              {selectedService.details && (
                <p className="text-sm text-[#14532D]/80 leading-relaxed bg-[#F0FDF4] p-4 rounded-xl border border-[#166534]/10 mb-5">
                  {selectedService.details}
                </p>
              )}
              <p className="text-xs text-[#14532D]/65 italic mb-6">
                Note: Supportive natural wellness services vary by individual and do not constitute
                guaranteed cures. Please consult directly with {settings.doctor_name}.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleBookClick(selectedService.service_name)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#C5A059]" />
                  Book Appointment
                </button>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp_number,
                    `Hello Jayant Naturo Clinic, I would like to know more about ${selectedService.service_name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
