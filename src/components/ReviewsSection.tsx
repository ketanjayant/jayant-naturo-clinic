import React, { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Star,
  X,
} from 'lucide-react'
import { submitReview } from '../lib/api'
import { isSupabaseConfigured } from '../lib/supabase'
import type { Review } from '../types/clinic'
import { SectionEyebrow } from './BotanicalAccent'

interface ReviewsSectionProps {
  reviews: Review[]
  loading: boolean
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews, loading }) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState<number | null>(null)
  const [reviewText, setReviewText] = useState('')
  const [honeypot, setHoneypot] = useState('') // Basic spam protection
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const stats = useMemo(() => {
    const total = reviews.length
    if (total === 0) return { total: 0, average: null as number | null }
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    return { total, average: sum / total }
  }, [reviews])

  const openModal = () => {
    setError(null)
    setSuccessMsg(null)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Silent honeypot check for automated spam bots
    if (honeypot.trim() !== '') {
      setSuccessMsg('Thank you for your feedback.')
      return
    }

    const cleanName = displayName.trim()
    const cleanText = reviewText.trim()

    if (cleanName.length < 2 || cleanName.length > 80) {
      setError('Please enter a display name (2 to 80 characters).')
      return
    }
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.')
      return
    }
    if (cleanText.length < 5 || cleanText.length > 1000) {
      setError('Please write at least a brief review message (5 to 1000 characters).')
      return
    }

    // Light client cooldown against rapid double-submissions
    const lastSubmitRaw = sessionStorage.getItem('jnc_last_review_ts')
    if (lastSubmitRaw && Date.now() - Number(lastSubmitRaw) < 20000) {
      setError('Please wait a few seconds before submitting another review.')
      return
    }

    setSubmitting(true)
    try {
      const result = await submitReview({
        display_name: cleanName,
        rating,
        review_text: cleanText,
      })

      if (!result.savedToDb) {
        setError(result.error || 'Could not submit your review right now.')
        return
      }

      sessionStorage.setItem('jnc_last_review_ts', String(Date.now()))
      setSuccessMsg(
        'Thank you for sharing your genuine feedback! Your review has been saved and will appear publicly after clinic administrator approval.'
      )
      setDisplayName('')
      setRating(5)
      setReviewText('')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    } catch {
      return ''
    }
  }

  return (
    <section id="reviews" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading + Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <SectionEyebrow label="Patient Feedback" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight mb-3">
              Patient Reviews &amp; Testimonials
            </h2>
            <p className="text-base text-[#14532D]/80 leading-relaxed">
              Verified feedback shared directly by visitors and patients. Reviews are published
              without phone numbers or private information after administrator moderation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Live Average Rating Card (zero fake ratings!) */}
            <div className="rounded-2xl bg-[#F0FDF4] border border-[#166534]/15 px-6 py-4 flex items-center gap-4">
              <div className="text-center">
                <p className="font-serif text-3xl font-bold text-[#14532D] leading-none">
                  {stats.average !== null ? stats.average.toFixed(1) : '—'}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534] mt-1">
                  Avg Rating
                </p>
              </div>
              <div className="h-10 w-[1px] bg-[#166534]/15" />
              <div>
                <div className="flex items-center gap-0.5 mb-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        stats.average !== null && star <= Math.round(stats.average)
                          ? 'text-[#C5A059] fill-[#C5A059]'
                          : 'text-[#166534]/20'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs font-medium text-[#14532D]/80">
                  {stats.total} {stats.total === 1 ? 'published review' : 'published reviews'}
                </p>
              </div>
            </div>

            <button
              id="write-review-btn"
              type="button"
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm sm:text-[15px] shadow-sm hover:shadow-md transition-all whitespace-nowrap cursor-pointer"
            >
              <MessageSquarePlus className="w-4.5 h-4.5 text-[#C5A059]" />
              Write a Review
            </button>
          </div>
        </div>

        {/* Review Grid or Honest Empty State */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#166534]">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span className="text-sm font-medium">Loading published reviews...</span>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-3xl bg-[#F0FDF4]/80 border border-dashed border-[#166534]/25 px-6 py-14 text-center max-w-3xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-white text-[#166534] border border-[#166534]/15 flex items-center justify-center mx-auto mb-4 shadow-xs">
              <Star className="w-7 h-7 text-[#C5A059]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#14532D] mb-2">
              No Published Reviews Yet
            </h3>
            <p className="text-sm sm:text-base text-[#14532D]/75 max-w-lg mx-auto mb-6 leading-relaxed">
              We never display fabricated ratings or fake testimonials. Real patient experiences
              will appear here automatically once submitted and approved by the clinic.
            </p>
            {!isSupabaseConfigured && (
              <p className="text-xs text-[#166534]/80 bg-white inline-block px-4 py-2 rounded-full border border-[#166534]/15 mb-5">
                Database setup pending: connect Supabase to enable permanent cross-device reviews.
              </p>
            )}
            <div>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#166534] text-[#14532D] hover:text-white border border-[#166534]/25 text-sm font-semibold transition-all cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Be the First to Write a Review
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col rounded-2xl bg-[#F0FDF4]/60 p-6 border border-[#166534]/12 shadow-xs"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'text-[#C5A059] fill-[#C5A059]'
                            : 'text-[#166534]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <time className="text-xs font-medium text-[#14532D]/60">
                    {formatDate(review.created_at)}
                  </time>
                </div>

                <p className="text-[15px] text-[#14532D]/90 leading-relaxed flex-1 mb-5 whitespace-pre-line">
                  “{review.review_text}”
                </p>

                <div className="pt-4 border-t border-[#166534]/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#166534] text-white text-sm font-bold flex items-center justify-center shrink-0">
                    {review.display_name.trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#14532D] truncate">
                      {review.display_name}
                    </p>
                    <p className="text-xs text-[#166534]">Verified Published Review</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14532D]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-[#166534]/15 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#C5A059] mb-1">
                  Share Your Experience
                </p>
                <h3
                  id="review-modal-title"
                  className="font-serif text-2xl font-bold text-[#14532D]"
                >
                  Write a Patient Review
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close review form"
                className="w-9 h-9 rounded-full bg-[#F0FDF4] text-[#14532D] hover:bg-[#166534] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {successMsg ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-[#F0FDF4] text-[#166534] flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <p className="text-[15px] text-[#14532D] leading-relaxed mb-6">{successMsg}</p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-7 py-3 rounded-full bg-[#166534] text-white text-sm font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
                  >
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="rev-website">Website</label>
                  <input
                    id="rev-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="rev-name"
                    className="block text-sm font-semibold text-[#14532D] mb-1.5"
                  >
                    Display Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    maxLength={80}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Rajesh K. (no phone numbers)"
                    className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534]"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#14532D] mb-2">
                    Star Rating <span className="text-red-600">*</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating ?? rating)
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          aria-label={`Rate ${star} out of 5 stars`}
                          className="p-1 rounded-lg hover:bg-[#F0FDF4] transition cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 ${
                              active ? 'text-[#C5A059] fill-[#C5A059]' : 'text-[#166534]/25'
                            }`}
                          />
                        </button>
                      )
                    })}
                    <span className="ml-2 text-sm font-semibold text-[#14532D]">{rating} / 5</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rev-text"
                    className="block text-sm font-semibold text-[#14532D] mb-1.5"
                  >
                    Review Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="rev-text"
                    rows={4}
                    required
                    maxLength={1000}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share your honest positive or constructive experience at the clinic..."
                    className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 text-[#14532D] placeholder:text-[#14532D]/40 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534] resize-none"
                  />
                  <p className="text-xs text-[#14532D]/60 mt-1">
                    Please avoid posting phone numbers or private medical details. Reviews appear
                    publicly after admin approval.
                  </p>
                </div>

                <button
                  id="submit-review-btn"
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#166534] hover:bg-[#14532D] disabled:opacity-65 text-white font-semibold text-sm sm:text-[15px] shadow-md transition-all cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      Submitting Review...
                    </>
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
