import React, { useEffect, useState } from 'react'
import { Calendar, Menu, Phone, X } from 'lucide-react'
import { ClinicLogo } from './ClinicLogo'
import type { ClinicSettings } from '../types/clinic'

interface NavbarProps {
  settings: ClinicSettings
}

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About Clinic', href: '#about' },
  { label: 'Doctor Profile', href: '#doctor' },
  { label: 'Our Services', href: '#services' },
  { label: 'Book Appointment', href: '#appointment' },
  { label: 'Patient Reviews', href: '#reviews' },
  { label: 'Contact Us', href: '#contact' },
]

export const Navbar: React.FC<NavbarProps> = ({ settings }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleNavClick = () => setMenuOpen(false)

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_6px_24px_-10px_rgba(20,83,45,0.16)] border-b border-[#166534]/10'
          : 'bg-white/95 backdrop-blur-sm border-b border-[#166534]/10'
      }`}
    >
      {/* Top subtle contact strip on desktop */}
      <div className="hidden lg:block bg-[#166534] text-white text-xs">
        <div className="max-w-7xl mx-auto px-6 h-8 flex items-center justify-between">
          <p className="text-[#DCFCE7] truncate">
            {settings.address}
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <a
              href={`tel:+91${settings.phone_number.replace(/\D/g, '').slice(-10)}`}
              className="inline-flex items-center gap-1.5 text-white hover:text-[#BBF7D0] transition-colors font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
              +91 {settings.phone_number.replace(/\D/g, '').slice(-10)}
            </a>
            <span className="text-white/30">|</span>
            <span className="text-[#DCFCE7]">{settings.doctor_name} ({settings.qualifications})</span>
          </div>
        </div>
      </div>

      {/* Main sticky nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-[72px] flex items-center justify-between gap-4">
          <a
            href="#home"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] rounded-xl"
            aria-label={`${settings.clinic_name} Home`}
          >
            <ClinicLogo clinicName={settings.clinic_name} size="md" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#14532D] hover:text-[#166534] hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Compact desktop nav for lg (1024-1279px) */}
          <nav className="hidden lg:flex xl:hidden items-center gap-0.5" aria-label="Primary Navigation">
            {NAV_ITEMS.filter((i) => i.href !== '#appointment').map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#14532D] hover:text-[#166534] hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              id="nav-book-appointment-btn"
              href="#appointment"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 text-[#C5A059]" />
              Book Appointment
            </a>

            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#166534]/20 text-[#14532D] hover:bg-[#F0FDF4] transition-colors"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-[#166534]/10 shadow-xl">
          <nav className="px-4 py-4 space-y-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium text-[#14532D] hover:bg-[#F0FDF4] active:bg-[#DCFCE7] transition-colors"
              >
                <span>{item.label}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]/70" />
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-[#166534]/10 flex flex-col gap-2.5">
              <a
                href="#appointment"
                onClick={handleNavClick}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#166534] text-white font-semibold text-sm shadow-sm"
              >
                <Calendar className="w-4 h-4 text-[#C5A059]" />
                Book Appointment
              </a>
              <a
                href={`tel:+91${settings.phone_number.replace(/\D/g, '').slice(-10)}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#F0FDF4] text-[#14532D] font-semibold text-sm border border-[#166534]/15"
              >
                <Phone className="w-4 h-4 text-[#166534]" />
                Call {settings.phone_number}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
