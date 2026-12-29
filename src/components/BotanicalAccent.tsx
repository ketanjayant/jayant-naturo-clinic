import React from 'react'

export const LeafWatermark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M190 30C125 32 58 76 32 188C118 164 186 106 190 30Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeOpacity="0.22"
    />
    <path
      d="M32 188C84 134 132 88 188 32"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeOpacity="0.22"
      strokeLinecap="round"
    />
    <path
      d="M78 140C74 114 78 92 90 74"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.16"
      strokeLinecap="round"
    />
    <path
      d="M114 106C110 82 118 64 128 50"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.16"
      strokeLinecap="round"
    />
    <path
      d="M84 138C108 140 130 134 148 122"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.16"
      strokeLinecap="round"
    />
    <path
      d="M118 104C138 106 156 100 170 90"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.16"
      strokeLinecap="round"
    />
  </svg>
)

export const SectionEyebrow: React.FC<{ label: string; light?: boolean }> = ({
  label,
  light = false,
}) => (
  <div className="inline-flex items-center gap-2 mb-3">
    <span
      className={`h-[1.5px] w-6 rounded-full ${light ? 'bg-[#C5A059]' : 'bg-[#C5A059]'}`}
      aria-hidden="true"
    />
    <span
      className={`text-xs font-semibold uppercase tracking-[0.18em] ${
        light ? 'text-[#BBF7D0]' : 'text-[#166534]'
      }`}
    >
      {label}
    </span>
    <span
      className={`h-[1.5px] w-6 rounded-full ${light ? 'bg-[#C5A059]' : 'bg-[#C5A059]'}`}
      aria-hidden="true"
    />
  </div>
)
