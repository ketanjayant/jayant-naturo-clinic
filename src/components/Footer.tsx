import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, MapPin, MessageCircle, Navigation, Phone, X } from 'lucide-react'
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGE } from '../lib/defaults'
import type { ClinicSettings } from '../types/clinic'
import { ClinicLogo } from './ClinicLogo'

interface FooterProps {
  settings: ClinicSettings
}

type LegalDocKey = 'privacy' | 'terms' | 'disclaimer' | null

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const [legalDoc, setLegalDoc] = useState<LegalDocKey>(null)
  const phoneDigits = settings.phone_number.replace(/\D/g, '').slice(-10)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}`
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, WHATSAPP_DEFAULT_MESSAGE)

  const legalContent: Record<Exclude<LegalDocKey, null>, { title: string; body: string[] }> = {
    privacy: {
      title: 'Privacy Policy',
      body: [
        `${settings.clinic_name} respects your privacy. Personal information submitted through our appointment booking form—such as your full name, mobile number, age, preferred service, and optional message—is used solely to coordinate your consultation request.`,
        'Patient phone numbers and private appointment details are never published on this website. Only authorised clinic administrators can view appointment requests through our secured admin dashboard.',
        'Published patient reviews display only your chosen display name, star rating, review message, and date of submission. Please avoid including sensitive personal or contact details inside public review comments.',
        `If you wish to request correction or deletion of an appointment request or review, please contact us directly at +91 ${phoneDigits}.`,
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      body: [
        `By using the ${settings.clinic_name} website, you agree to provide accurate information when submitting appointment requests or patient reviews.`,
        'Online appointment requests submitted through this website remain Pending until confirmed directly by the clinic via phone call or WhatsApp message.',
        'Submitted reviews are subject to moderation to prevent spam, abusive language, or accidental disclosure of private personal data. Genuine positive and constructive feedback is welcome.',
        'Clinic timings, available services, and consultation guidelines may be updated periodically without prior notice.',
      ],
    },
    disclaimer: {
      title: 'Medical Disclaimer',
      body: [
        `The information provided on this website is intended for general educational and informational purposes regarding naturopathy, yoga therapy, and holistic wellness services offered at ${settings.clinic_name}.`,
        'Website content is not a substitute for professional medical diagnosis, emergency care, or advice from a qualified healthcare practitioner. If you are experiencing a medical emergency, please seek immediate hospital or emergency care.',
        'Individual responses to naturopathic therapies, yoga therapy, cupping, acupuncture, dry needling, fasting guidance, and lifestyle interventions vary from person to person. No guaranteed cure claims are made or implied.',
      ],
    },
  }

  return (
    <footer className="bg-[#14532D] text-white pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand & Practitioner Summary */}
          <div className="lg:col-span-4">
            <ClinicLogo variant="dark" clinicName={settings.clinic_name} size="lg" />
            <p className="mt-4 text-sm font-semibold text-[#C5A059] tracking-wide">
              {settings.tagline}
            </p>
            <div className="mt-5 pt-5 border-t border-white/12">
              <p className="font-serif text-lg font-bold text-white">{settings.doctor_name}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BBF7D0] mt-1">
                {settings.qualifications}
              </p>
              <p className="text-sm text-[#DCFCE7]/80 mt-1">{settings.doctor_role}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#C5A059] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DCFCE7]/90">
              <li>
                <a href="#home" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Clinic
                </a>
              </li>
              <li>
                <a href="#doctor" className="hover:text-white transition-colors">
                  Doctor Profile
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#appointment" className="hover:text-white transition-colors">
                  Book Appointment
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-white transition-colors">
                  Reviews
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Actions */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#C5A059] mb-4">
              Clinic Contact
            </h3>
            <div className="space-y-3.5 text-sm text-[#DCFCE7]/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#22C55E] shrink-0 mt-1" />
                <p className="leading-relaxed">{settings.address}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#22C55E] shrink-0" />
                <a href={`tel:+91${phoneDigits}`} className="hover:text-white font-semibold">
                  {settings.phone_number}
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#C5A059]" />
                  Google Maps Directions
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-xs font-semibold text-white transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Contact
                </a>
              </div>
            </div>
          </div>

          {/* Policies & Portal */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#C5A059] mb-4">
              Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DCFCE7]/90">
              <li>
                <button
                  type="button"
                  onClick={() => setLegalDoc('privacy')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalDoc('terms')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Terms and Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalDoc('disclaimer')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Medical Disclaimer
                </button>
              </li>
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs text-[#BBF7D0]/80 hover:text-white transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#DCFCE7]/75 md:pr-52">
          <p>
            © {new Date().getFullYear()} {settings.clinic_name}. All rights reserved.
          </p>
          <p>Bugrasi, Bulandshahr, Uttar Pradesh – 245403</p>
        </div>
      </div>

      {/* Legal Information Modal */}
      {legalDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D381E]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalDoc(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white text-[#14532D] p-6 sm:p-8 shadow-2xl border border-[#166534]/15 animate-fade-up max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 className="font-serif text-2xl font-bold text-[#14532D]">
                {legalContent[legalDoc].title}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#F0FDF4] text-[#14532D] hover:bg-[#166534] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3.5 text-sm text-[#14532D]/85 leading-relaxed">
              {legalContent[legalDoc].body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setLegalDoc(null)}
              className="mt-6 w-full py-3 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  )
}
