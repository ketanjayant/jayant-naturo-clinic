import React from 'react'
import { Flower2, HeartHandshake, Leaf, Sparkles, Stethoscope, SunMedium } from 'lucide-react'
import type { ClinicSettings } from '../types/clinic'
import { LeafWatermark, SectionEyebrow } from './BotanicalAccent'

interface AboutSectionProps {
  settings: ClinicSettings
}

const ABOUT_CARDS = [
  {
    title: 'Natural Healing',
    description:
      'Supportive, non-invasive care grounded in time-honoured naturopathic principles and the restorative wisdom of nature.',
    icon: Leaf,
  },
  {
    title: 'Holistic Healthcare',
    description:
      'Considering physical comfort, digestion, sleep, emotional calm and daily environment together as one connected picture.',
    icon: Sparkles,
  },
  {
    title: 'Personalised Care',
    description:
      'Every consultation is unhurried and tailored to your unique constitution, routine, age and wellness priorities.',
    icon: Stethoscope,
  },
  {
    title: 'Yoga & Wellness',
    description:
      'Gentle therapeutic postures, mindful breathing and relaxation techniques adapted to suit individual mobility.',
    icon: Flower2,
  },
  {
    title: 'Patient-Centred Treatment',
    description:
      'Clear, respectful communication focused on education, comfort and realistic wellness goals without exaggerated claims.',
    icon: HeartHandshake,
  },
  {
    title: 'Healthy Lifestyle Guidance',
    description:
      'Practical daily rhythms, nutrition advice and stress-care habits designed to fit naturally into everyday family life.',
    icon: SunMedium,
  },
]

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  return (
    <section id="about" className="relative py-20 lg:py-24 bg-white overflow-hidden">
      <LeafWatermark className="absolute top-12 -right-12 w-72 h-72 text-[#166534] opacity-40" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          {/* Natural Healthcare Photograph */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative">
              <div
                className="absolute -inset-3 rounded-[2rem] bg-[#F0FDF4] border border-[#166534]/10 rotate-1"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[1.75rem] shadow-[0_18px_40px_-20px_rgba(20,83,45,0.22)] border border-[#166534]/12">
                <img
                  src="/images/about-clinic.jpg"
                  alt="Natural herbs, fresh leaves, mortar and pestle in a bright naturopathy clinic room"
                  className="w-full h-full object-cover aspect-[4/3]"
                  loading="lazy"
                />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -right-5 bg-white rounded-2xl px-5 py-3.5 shadow-lg border border-[#166534]/12">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] flex items-center justify-center text-[#166534]">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Philosophy
                  </p>
                  <p className="text-sm font-bold text-[#14532D]">Gentle &amp; Root-Cause Focused</p>
                </div>
              </div>
            </div>
          </div>

          {/* Copy Column */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <SectionEyebrow label="About Clinic" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] leading-tight mb-5">
              {settings.about_heading}
            </h2>
            <p className="text-base sm:text-[17px] text-[#14532D]/85 leading-relaxed mb-6">
              {settings.about_description}
            </p>
            <p className="text-sm sm:text-[15px] text-[#14532D]/75 leading-relaxed">
              Located in Bugrasi, Bulandshahr, our peaceful clinical environment welcomes individuals
              and families seeking thoughtful natural therapies, yoga guidance, conservative pain
              management support and sustainable lifestyle consultations.
            </p>

            <div className="mt-7 flex flex-wrap gap-6 pt-6 border-t border-[#166534]/12">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#14532D]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                Clean, calm clinical setting
              </div>
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#14532D]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059]" />
                No exaggerated cure promises
              </div>
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#14532D]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#166534]" />
                Transparent natural guidance
              </div>
            </div>
          </div>
        </div>

        {/* Six Core Pillar Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ABOUT_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="group rounded-2xl bg-[#F0FDF4]/65 hover:bg-white p-6 border border-[#166534]/10 hover:border-[#166534]/25 shadow-sm hover:shadow-[0_14px_32px_-16px_rgba(20,83,45,0.18)] transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-white group-hover:bg-[#166534] text-[#166534] group-hover:text-white border border-[#166534]/15 flex items-center justify-center mb-4 transition-colors shadow-xs">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#14532D] mb-2">
                  {card.title}
                </h3>
                <p className="text-sm text-[#14532D]/80 leading-relaxed">{card.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
