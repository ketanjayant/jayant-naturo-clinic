import React from 'react'
import { Calendar, MessageCircle, Navigation, Phone } from 'lucide-react'
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGE } from '../lib/defaults'
import type { ClinicSettings } from '../types/clinic'

interface FloatingWhatsAppProps {
  settings: ClinicSettings
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ settings }) => {
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, WHATSAPP_DEFAULT_MESSAGE)
  const phoneDigits = settings.phone_number.replace(/\D/g, '').slice(-10)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}`

  return (
    <>
      {/* Floating WhatsApp Button (Bottom-right on all screen sizes, lifts above mobile bottom nav on small screens) */}
      <a
        id="floating-whatsapp-btn"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Jayant Naturo Clinic"
        className="fixed right-4 bottom-20 md:right-6 md:bottom-6 z-40 inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5B] text-white font-semibold text-sm whatsapp-shadow transition-transform duration-200 hover:scale-[1.03]"
      >
        <MessageCircle className="w-5 h-5 fill-white/15 shrink-0" />
        <span>Chat on WhatsApp</span>
      </a>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Actions"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#166534]/15 shadow-[0_-6px_20px_-8px_rgba(20,83,45,0.18)]"
      >
        <div className="grid grid-cols-4 h-16">
          <a
            href={`tel:+91${phoneDigits}`}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#14532D] active:bg-[#F0FDF4]"
          >
            <Phone className="w-4.5 h-4.5 text-[#166534]" />
            <span>Call</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#15803D] active:bg-[#F0FDF4]"
          >
            <MessageCircle className="w-4.5 h-4.5 text-[#16A34A]" />
            <span>WhatsApp</span>
          </a>

          <a
            href="#appointment"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-white bg-[#166534] active:bg-[#14532D]"
          >
            <Calendar className="w-4.5 h-4.5 text-[#C5A059]" />
            <span>Book</span>
          </a>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#14532D] active:bg-[#F0FDF4]"
          >
            <Navigation className="w-4.5 h-4.5 text-[#166534]" />
            <span>Map</span>
          </a>
        </div>
      </nav>
    </>
  )
}
