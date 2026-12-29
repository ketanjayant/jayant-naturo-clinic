import React, { useEffect, useState } from 'react'
import { Navbar } from '../components/Navbar'
import { HeroSection } from '../components/HeroSection'
import { AboutSection } from '../components/AboutSection'
import { DoctorProfileSection } from '../components/DoctorProfileSection'
import { ServicesSection } from '../components/ServicesSection'
import { AppointmentSection } from '../components/AppointmentSection'
import { ReviewsSection } from '../components/ReviewsSection'
import { ContactSection } from '../components/ContactSection'
import { Footer } from '../components/Footer'
import { FloatingWhatsApp } from '../components/FloatingWhatsApp'
import {
  fetchActiveServices,
  fetchApprovedReviews,
  fetchClinicSettings,
} from '../lib/api'
import { DEFAULT_CLINIC_SETTINGS, DEFAULT_SERVICES } from '../lib/defaults'
import type { ClinicSettings, Review, ServiceItem } from '../types/clinic'

export const HomePage: React.FC = () => {
  const [settings, setSettings] = useState<ClinicSettings>(DEFAULT_CLINIC_SETTINGS)
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES)
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [preselectedService, setPreselectedService] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      const [settingsData, servicesData, reviewsRes] = await Promise.all([
        fetchClinicSettings(),
        fetchActiveServices(),
        fetchApprovedReviews(),
      ])
      if (!active) return
      setSettings(settingsData)
      setServices(servicesData)
      setReviews(reviewsRes.reviews)
      setReviewsLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const handleBookService = (serviceName: string) => {
    setPreselectedService(serviceName)
    const section = document.getElementById('appointment')
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <HeroSection settings={settings} />
        <AboutSection settings={settings} />
        <DoctorProfileSection settings={settings} />
        <ServicesSection
          services={services}
          settings={settings}
          onBookService={handleBookService}
        />
        <AppointmentSection
          settings={settings}
          services={services}
          preselectedService={preselectedService}
        />
        <ReviewsSection reviews={reviews} loading={reviewsLoading} />
        <ContactSection settings={settings} />
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </div>
  )
}
