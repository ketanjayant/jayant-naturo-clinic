import React from 'react'

interface ClinicLogoProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  clinicName?: string
  showSubtitle?: boolean
}

export const ClinicLogo: React.FC<ClinicLogoProps> = ({
  variant = 'light',
  size = 'md',
  clinicName = 'Jayant Naturo Clinic',
  showSubtitle = true,
}) => {
  const iconDim = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#14532D]'
  const subColor = variant === 'dark' ? 'text-[#BBF7D0]' : 'text-[#166534]/80'

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Custom Emblem: Green leaves + human wellness silhouette + medical cross + subtle herbal gold ring */}
      <div
        className={`${iconDim} shrink-0 rounded-xl flex items-center justify-center shadow-sm ${
          variant === 'dark'
            ? 'bg-white/10 ring-1 ring-[#C5A059]/60'
            : 'bg-[#166534] ring-1 ring-[#C5A059]/40'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-[82%] h-[82%]">
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="#C5A059"
            strokeWidth="1.75"
            strokeOpacity="0.85"
          />
          {/* Left healing leaf */}
          <path
            d="M31.5 50C20 45.5 14 34 17.5 20.5C25.5 23 29.5 30 31.5 40.5"
            fill="#22C55E"
          />
          {/* Right healing leaf */}
          <path
            d="M32.5 50C44 45.5 50 34 46.5 20.5C38.5 23 34.5 30 32.5 40.5"
            fill="#4ADE80"
          />
          {/* Subtle leaf veins */}
          <path
            d="M21 26C24.5 32 27.5 38 30 44"
            stroke="#14532D"
            strokeWidth="1.1"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />
          <path
            d="M43 26C39.5 32 36.5 38 34 44"
            stroke="#14532D"
            strokeWidth="1.1"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />
          {/* Human wellness crown/head */}
          <circle cx="32" cy="17.5" r="4" fill="#FFFFFF" />
          {/* Graceful wellness arms arc */}
          <path
            d="M22.5 23.5C26 26.5 38 26.5 41.5 23.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Medical Cross */}
          <path
            d="M29.6 29H34.4V34.2H39.6V39H34.4V44.2H29.6V39H24.4V34.2H29.6V29Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-tight">
        <span
          className={`font-serif font-bold tracking-tight ${titleColor} ${
            size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-[17px]'
          }`}
        >
          {clinicName}
        </span>
        {showSubtitle && (
          <span
            className={`text-[10.5px] font-medium uppercase tracking-[0.14em] ${subColor}`}
          >
            Naturopathy &amp; Wellness
          </span>
        )}
      </div>
    </div>
  )
}
