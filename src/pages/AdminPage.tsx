import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Stethoscope,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { ClinicLogo } from '../components/ClinicLogo'
import {
  checkCurrentUserIsAdmin,
  deleteAppointmentAdmin,
  deleteReviewAdmin,
  deleteServiceAdmin,
  fetchAllReviewsAdmin,
  fetchAllServicesAdmin,
  fetchAppointmentsAdmin,
  fetchClinicSettings,
  saveServiceAdmin,
  updateAppointmentStatusAdmin,
  updateClinicSettingsAdmin,
  updateReviewStatusAdmin,
} from '../lib/api'
import { buildWhatsAppUrl, DEFAULT_CLINIC_SETTINGS } from '../lib/defaults'
import { isSupabaseConfigured, supabase, supabaseConfigError } from '../lib/supabase'
import type {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  Review,
  ReviewApprovalStatus,
  ServiceItem,
} from '../types/clinic'

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'reviews'
  | 'services'
  | 'doctor'
  | 'clinic'
  | 'content'

const NAV_TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'reviews', label: 'Patient Reviews', icon: MessageSquare },
  { id: 'services', label: 'Services', icon: Stethoscope },
  { id: 'doctor', label: 'Doctor Profile', icon: UserRound },
  { id: 'clinic', label: 'Clinic Info', icon: Building2 },
  { id: 'content', label: 'Website Content', icon: FileText },
]

export const AdminPage: React.FC = () => {
  const [authChecking, setAuthChecking] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [loadingData, setLoadingData] = useState(false)
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  // Data states
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [services, setServices] = useState<ServiceItem[]>([])
  const [settings, setSettings] = useState<ClinicSettings>(DEFAULT_CLINIC_SETTINGS)

  // Appointment filters
  const [aptSearch, setAptSearch] = useState('')
  const [aptDateFilter, setAptDateFilter] = useState('')
  const [aptStatusFilter, setAptStatusFilter] = useState<string>('ALL')

  // Service editor state
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null)
  const [savingService, setSavingService] = useState(false)

  // Settings saving
  const [savingSettings, setSavingSettings] = useState(false)

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text })
    window.setTimeout(() => setToast(null), 4000)
  }

  const verifySession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false)
      setIsAdmin(false)
      return
    }
    setAuthChecking(true)
    try {
      const { data } = await supabase.auth.getUser()
      if (!data.user) {
        setIsAdmin(false)
        setUserEmail(null)
        return
      }
      setUserEmail(data.user.email ?? null)
      const adminOk = await checkCurrentUserIsAdmin()
      if (!adminOk) {
        setAuthError(
          'Your account is signed in, but is not yet listed in public.admin_users. Add your user UUID to admin_users in Supabase SQL Editor.'
        )
        setIsAdmin(false)
        return
      }
      setAuthError(null)
      setIsAdmin(true)
    } finally {
      setAuthChecking(false)
    }
  }, [])

  useEffect(() => {
    verifySession()
    if (!supabase) return
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      verifySession()
    })
    return () => {
      sub.subscription.unsubscribe()
    }
  }, [verifySession])

  const loadDashboardData = useCallback(async () => {
    if (!isAdmin) return
    setLoadingData(true)
    try {
      const [apts, revs, svcs, cfg] = await Promise.all([
        fetchAppointmentsAdmin(),
        fetchAllReviewsAdmin(),
        fetchAllServicesAdmin(),
        fetchClinicSettings(),
      ])
      setAppointments(apts)
      setReviews(revs)
      setServices(svcs)
      setSettings(cfg)
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to load dashboard data.')
    } finally {
      setLoadingData(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (isAdmin) {
      loadDashboardData()
    }
  }, [isAdmin, loadDashboardData])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setAuthError(null)
    setLoginLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      })
      if (error) {
        setAuthError(error.message)
        return
      }
      await verifySession()
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setIsAdmin(false)
    setUserEmail(null)
    setAppointments([])
    setReviews([])
    setServices([])
  }

  // Computed KPIs
  const kpis = useMemo(() => {
    const totalApt = appointments.length
    const pendingApt = appointments.filter((a) => a.status === 'Pending').length
    const confirmedApt = appointments.filter((a) => a.status === 'Confirmed').length
    const approvedRevs = reviews.filter((r) => r.approval_status === 'approved')
    const pendingRevs = reviews.filter((r) => r.approval_status === 'pending').length
    const avgRating =
      approvedRevs.length > 0
        ? approvedRevs.reduce((acc, r) => acc + r.rating, 0) / approvedRevs.length
        : null
    return {
      totalApt,
      pendingApt,
      confirmedApt,
      publishedReviews: approvedRevs.length,
      pendingRevs,
      avgRating,
    }
  }, [appointments, reviews])

  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase()
    return appointments.filter((apt) => {
      if (aptDateFilter && apt.preferred_date !== aptDateFilter) return false
      if (aptStatusFilter !== 'ALL' && apt.status !== aptStatusFilter) return false
      if (!q) return true
      return (
        apt.patient_name.toLowerCase().includes(q) ||
        apt.mobile_number.toLowerCase().includes(q) ||
        apt.service.toLowerCase().includes(q) ||
        apt.appointment_reference.toLowerCase().includes(q)
      )
    })
  }, [appointments, aptSearch, aptDateFilter, aptStatusFilter])

  const handleAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatusAdmin(id, status)
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
      showToast('ok', `Appointment marked as ${status}.`)
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm('Delete this appointment request permanently?')) return
    try {
      await deleteAppointmentAdmin(id)
      setAppointments((prev) => prev.filter((a) => a.id !== id))
      showToast('ok', 'Appointment deleted.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete appointment.')
    }
  }

  const handleReviewStatus = async (id: string, status: ReviewApprovalStatus) => {
    try {
      await updateReviewStatusAdmin(id, status)
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, approval_status: status } : r))
      )
      showToast('ok', `Review updated to ${status}.`)
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update review.')
    }
  }

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Delete this review permanently?')) return
    try {
      await deleteReviewAdmin(id)
      setReviews((prev) => prev.filter((r) => r.id !== id))
      showToast('ok', 'Review deleted.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete review.')
    }
  }

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingService) return
    if (!editingService.service_name?.trim() || !editingService.description?.trim()) {
      showToast('err', 'Service name and description are required.')
      return
    }
    setSavingService(true)
    try {
      const saved = await saveServiceAdmin({
        id: editingService.id,
        service_name: editingService.service_name.trim(),
        description: editingService.description.trim(),
        details: editingService.details?.trim() || null,
        image_url: editingService.image_url?.trim() || '/images/svc-naturopathy.jpg',
        is_active: editingService.is_active ?? true,
        sort_order: Number(editingService.sort_order ?? services.length + 1),
      })
      setServices((prev) => {
        const exists = prev.some((s) => s.id === saved.id)
        const next = exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved]
        return next.sort((a, b) => a.sort_order - b.sort_order)
      })
      setEditingService(null)
      showToast('ok', 'Service saved successfully.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Could not save service.')
    } finally {
      setSavingService(false)
    }
  }

  const handleToggleServiceActive = async (svc: ServiceItem) => {
    try {
      const updated = await saveServiceAdmin({ ...svc, is_active: !svc.is_active })
      setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
      showToast('ok', `${svc.service_name} ${updated.is_active ? 'enabled' : 'hidden'}.`)
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to toggle service.')
    }
  }

  const handleDeleteService = async (svc: ServiceItem) => {
    if (!window.confirm(`Remove "${svc.service_name}" from the services list?`)) return
    try {
      await deleteServiceAdmin(svc.id)
      setServices((prev) => prev.filter((s) => s.id !== svc.id))
      showToast('ok', 'Service removed.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete service.')
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const updated = await updateClinicSettingsAdmin(settings)
      setSettings(updated)
      showToast('ok', 'Settings saved and published live.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save settings.')
    } finally {
      setSavingSettings(false)
    }
  }

  // Unconfigured or Login Gate
  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0FDF4]">
        <Loader2 className="w-7 h-7 animate-spin text-[#166534]" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F0FDF4] via-white to-[#DCFCE7] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_24px_60px_-20px_rgba(20,83,45,0.22)] border border-[#166534]/15">
          <div className="flex justify-center mb-6">
            <ClinicLogo clinicName="Jayant Naturo Clinic" size="lg" />
          </div>

          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] text-[#166534] text-xs font-bold uppercase tracking-wider mb-3">
              <Lock className="w-3.5 h-3.5" />
              Admin Portal
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#14532D]">
              Administrator Sign In
            </h1>
            <p className="text-sm text-[#14532D]/70 mt-1">
              Restricted to authorised clinic staff only.
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm leading-relaxed">
                <p className="font-bold mb-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Supabase Setup Required
                </p>
                {supabaseConfigError && (
                  <p className="text-xs font-medium bg-amber-100/80 border border-amber-300/70 rounded-lg px-2.5 py-2 mb-2.5">
                    {supabaseConfigError}
                  </p>
                )}
                <p className="text-xs leading-relaxed">
                  To enable secure administrator authentication and permanent database management:
                </p>
                <ol className="list-decimal ml-4 mt-2 space-y-1 text-xs">
                  <li>Run <code className="bg-amber-100 px-1 rounded">supabase/schema.sql</code> in your Supabase SQL Editor.</li>
                  <li>Create an admin user in Supabase Authentication → Users and insert its UUID into <code className="bg-amber-100 px-1 rounded">public.admin_users</code>.</li>
                  <li>Add <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> (<code className="bg-amber-100 px-1 rounded">https://&lt;project-ref&gt;.supabase.co</code>) and <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> (publishable/anon key) to your <code className="bg-amber-100 px-1 rounded">.env</code> file.</li>
                </ol>
              </div>
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Clinic Website
              </Link>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {authError && (
                <div className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@jayantnaturoclinic.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-[#166534]/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/50 focus:border-[#166534]"
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#166534] hover:bg-[#14532D] disabled:opacity-65 text-white font-semibold text-sm shadow-md transition cursor-pointer"
              >
                {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-[#C5A059]" />}
                Sign In to Dashboard
              </button>

              {userEmail && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-xs text-red-700 hover:underline pt-1 cursor-pointer"
                >
                  Sign out ({userEmail})
                </button>
              )}

              <div className="pt-3 text-center">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to public website
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    )
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#F4FBF6] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#14532D] text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <ClinicLogo variant="dark" clinicName="Jayant Naturo" size="sm" showSubtitle={false} />
          <p className="text-[11px] text-[#BBF7D0] mt-2 truncate">{userEmail}</p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#166534] text-white ring-1 ring-[#C5A059]/40'
                    : 'text-[#DCFCE7]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-[#DCFCE7] hover:bg-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-200 hover:bg-red-500/20 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14532D]">
              {NAV_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="text-sm text-[#14532D]/70">
              {settings.clinic_name} — Admin Management Console
            </p>
          </div>
          <button
            type="button"
            onClick={loadDashboardData}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#166534]/20 text-sm font-semibold text-[#14532D] hover:bg-[#F0FDF4] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 border ${
              toast.type === 'ok'
                ? 'bg-[#DCFCE7] border-[#22C55E]/40 text-[#14532D]'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { label: 'Total Appointment Requests', value: kpis.totalApt, icon: Calendar },
                { label: 'Pending Appointments', value: kpis.pendingApt, icon: Clock },
                { label: 'Confirmed Appointments', value: kpis.confirmedApt, icon: CheckCircle2 },
                { label: 'Total Published Reviews', value: kpis.publishedReviews, icon: MessageSquare },
                { label: 'Pending Reviews', value: kpis.pendingRevs, icon: EyeOff },
                {
                  label: 'Average Patient Rating',
                  value: kpis.avgRating !== null ? `${kpis.avgRating.toFixed(1)} / 5` : '—',
                  icon: Star,
                },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white p-5 border border-[#166534]/12 shadow-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]/80">
                        {stat.label}
                      </p>
                      <p className="font-serif text-3xl font-bold text-[#14532D] mt-1">
                        {stat.value}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="rounded-2xl bg-white p-6 border border-[#166534]/12 shadow-xs">
              <h2 className="font-serif text-xl font-bold text-[#14532D] mb-4">
                Recent Appointment Requests
              </h2>
              {appointments.length === 0 ? (
                <p className="text-sm text-[#14532D]/70">No appointments submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-[#166534] bg-[#F0FDF4]">
                      <tr>
                        <th className="py-2.5 px-3 rounded-l-lg">Ref</th>
                        <th className="py-2.5 px-3">Patient</th>
                        <th className="py-2.5 px-3">Service</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3 rounded-r-lg">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#166534]/10">
                      {appointments.slice(0, 5).map((apt) => (
                        <tr key={apt.id}>
                          <td className="py-3 px-3 font-mono text-xs">{apt.appointment_reference}</td>
                          <td className="py-3 px-3 font-semibold">{apt.patient_name}</td>
                          <td className="py-3 px-3">{apt.service}</td>
                          <td className="py-3 px-3">{apt.preferred_date}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                apt.status === 'Confirmed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : apt.status === 'Completed'
                                  ? 'bg-blue-100 text-blue-800'
                                  : apt.status === 'Cancelled'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {apt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white p-4 border border-[#166534]/12 shadow-xs flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#166534]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={aptSearch}
                  onChange={(e) => setAptSearch(e.target.value)}
                  placeholder="Search name, phone, service, ID..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#166534]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/40"
                />
              </div>
              <input
                type="date"
                value={aptDateFilter}
                onChange={(e) => setAptDateFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#166534]/20 text-sm"
              />
              <select
                value={aptStatusFilter}
                onChange={(e) => setAptStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#166534]/20 text-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {(aptSearch || aptDateFilter || aptStatusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setAptSearch('')
                    setAptDateFilter('')
                    setAptStatusFilter('ALL')
                  }}
                  className="px-3 py-2 text-xs font-semibold text-[#166534] hover:bg-[#F0FDF4] rounded-xl cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-3">
              {filteredAppointments.length === 0 ? (
                <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#14532D]/70 border border-[#166534]/12">
                  No matching appointments found.
                </div>
              ) : (
                filteredAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-2xl bg-white p-5 border border-[#166534]/12 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#166534] bg-[#F0FDF4] px-2.5 py-0.5 rounded-md">
                          {apt.appointment_reference}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            apt.status === 'Confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'Completed'
                              ? 'bg-blue-100 text-blue-800'
                              : apt.status === 'Cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#14532D] text-lg">
                        {apt.patient_name}{' '}
                        <span className="text-sm font-normal text-[#14532D]/70">
                          (Age {apt.age}
                          {apt.gender ? `, ${apt.gender}` : ''})
                        </span>
                      </h3>
                      <p className="text-sm text-[#14532D]/85">
                        <strong>Service:</strong> {apt.service} • <strong>Slot:</strong>{' '}
                        {apt.preferred_date} ({apt.preferred_time})
                      </p>
                      <p className="text-sm text-[#14532D]/80">
                        <strong>Mobile:</strong> {apt.mobile_number}
                      </p>
                      {apt.message && (
                        <p className="text-xs text-[#14532D]/70 bg-[#F0FDF4] p-2.5 rounded-lg mt-1">
                          {apt.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {apt.status !== 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleAppointmentStatus(apt.id, 'Confirmed')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Confirm
                        </button>
                      )}
                      {apt.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => handleAppointmentStatus(apt.id, 'Completed')}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      {apt.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleAppointmentStatus(apt.id, 'Cancelled')}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <a
                        href={buildWhatsAppUrl(
                          apt.mobile_number,
                          `Hello ${apt.patient_name}, regarding your appointment request (${apt.appointment_reference}) for ${apt.service} at ${settings.clinic_name} on ${apt.preferred_date} (${apt.preferred_time}): `
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteAppointment(apt.id)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete appointment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#14532D]/70 border border-[#166534]/12">
                No reviews submitted yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-white p-5 border border-[#166534]/12 shadow-xs flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#14532D]">{rev.display_name}</span>
                      <span className="inline-flex items-center gap-0.5 text-[#C5A059] text-sm font-bold">
                        <Star className="w-3.5 h-3.5 fill-[#C5A059]" /> {rev.rating}/5
                      </span>
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          rev.approval_status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rev.approval_status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : rev.approval_status === 'hidden'
                            ? 'bg-gray-200 text-gray-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rev.approval_status}
                      </span>
                    </div>
                    <p className="text-sm text-[#14532D]/85 whitespace-pre-line">{rev.review_text}</p>
                    <p className="text-xs text-[#14532D]/55">
                      {new Date(rev.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-start gap-2 shrink-0">
                    {rev.approval_status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(rev.id, 'approved')}
                        className="px-3 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                    {rev.approval_status !== 'hidden' && (
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(rev.id, 'hidden')}
                        className="px-3 py-1.5 rounded-lg bg-gray-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Hide
                      </button>
                    )}
                    {rev.approval_status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(rev.id, 'rejected')}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: SERVICES */}
        {activeTab === 'services' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    service_name: '',
                    description: '',
                    details: '',
                    image_url: '/images/svc-naturopathy.jpg',
                    is_active: true,
                    sort_order: services.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Service
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-2xl bg-white p-4 border border-[#166534]/12 shadow-xs flex gap-4"
                >
                  <img
                    src={svc.image_url}
                    alt={svc.service_name}
                    className="w-24 h-24 rounded-xl object-cover shrink-0 bg-[#F0FDF4]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#14532D] text-sm leading-snug">
                        {svc.service_name}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                          svc.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {svc.is_active ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-xs text-[#14532D]/75 line-clamp-2 mt-1">
                      {svc.description}
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => setEditingService(svc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0FDF4] text-[#14532D] text-xs font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleServiceActive(svc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#166534]/20 text-xs font-semibold text-[#14532D] cursor-pointer"
                      >
                        {svc.is_active ? (
                          <>
                            <EyeOff className="w-3 h-3" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" /> Enable
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(svc)}
                        className="p-1 rounded-lg text-red-700 hover:bg-red-50 ml-auto cursor-pointer"
                        aria-label="Delete service"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: DOCTOR PROFILE */}
        {activeTab === 'doctor' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white p-6 border border-[#166534]/12 shadow-xs space-y-4 max-w-2xl"
          >
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Doctor Name
              </label>
              <input
                type="text"
                value={settings.doctor_name}
                onChange={(e) => setSettings({ ...settings, doctor_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Qualifications (comma-separated)
              </label>
              <input
                type="text"
                value={settings.qualifications}
                onChange={(e) => setSettings({ ...settings, qualifications: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Role Subtitle
              </label>
              <input
                type="text"
                value={settings.doctor_role}
                onChange={(e) => setSettings({ ...settings, doctor_role: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Profile Photo URL
              </label>
              <input
                type="text"
                value={settings.profile_photo_url}
                onChange={(e) => setSettings({ ...settings, profile_photo_url: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-3 rounded-full bg-[#166534] text-white text-sm font-semibold cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Doctor Profile'}
            </button>
          </form>
        )}

        {/* TAB 6: CLINIC INFO */}
        {activeTab === 'clinic' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white p-6 border border-[#166534]/12 shadow-xs space-y-4 max-w-2xl"
          >
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Clinic Name
              </label>
              <input
                type="text"
                value={settings.clinic_name}
                onChange={(e) => setSettings({ ...settings, clinic_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settings.phone_number}
                  onChange={(e) => setSettings({ ...settings, phone_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Address
              </label>
              <textarea
                rows={2}
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={settings.latitude}
                  onChange={(e) =>
                    setSettings({ ...settings, latitude: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={settings.longitude}
                  onChange={(e) =>
                    setSettings({ ...settings, longitude: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Clinic Hours
              </label>
              <input
                type="text"
                value={settings.clinic_hours}
                onChange={(e) => setSettings({ ...settings, clinic_hours: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-3 rounded-full bg-[#166534] text-white text-sm font-semibold cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Clinic Information'}
            </button>
          </form>
        )}

        {/* TAB 7: WEBSITE CONTENT */}
        {activeTab === 'content' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white p-6 border border-[#166534]/12 shadow-xs space-y-4 max-w-2xl"
          >
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Hero Headline / Tagline
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                About Section Heading
              </label>
              <input
                type="text"
                value={settings.about_heading}
                onChange={(e) => setSettings({ ...settings, about_heading: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                About Section Description
              </label>
              <textarea
                rows={4}
                value={settings.about_description}
                onChange={(e) => setSettings({ ...settings, about_description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#166534]/20"
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-3 rounded-full bg-[#166534] text-white text-sm font-semibold cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Publish Content Updates'}
            </button>
          </form>
        )}
      </main>

      {/* Service Add/Edit Modal */}
      {editingService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14532D]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-[#166534]/15 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#14532D]">
                {editingService.id ? 'Edit Service' : 'Add New Service'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-1.5 rounded-full hover:bg-[#F0FDF4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={editingService.service_name ?? ''}
                onChange={(e) =>
                  setEditingService({ ...editingService, service_name: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#166534]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Short Description *
              </label>
              <textarea
                rows={3}
                required
                value={editingService.description ?? ''}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#166534]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14532D] mb-1">
                Detailed Overview (modal)
              </label>
              <textarea
                rows={3}
                value={editingService.details ?? ''}
                onChange={(e) =>
                  setEditingService({ ...editingService, details: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#166534]/20 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">Image URL</label>
                <input
                  type="text"
                  value={editingService.image_url ?? ''}
                  onChange={(e) =>
                    setEditingService({ ...editingService, image_url: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#166534]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#14532D] mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editingService.sort_order ?? 0}
                  onChange={(e) =>
                    setEditingService({ ...editingService, sort_order: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#166534]/20 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-[#14532D]">
              <input
                type="checkbox"
                checked={editingService.is_active ?? true}
                onChange={(e) =>
                  setEditingService({ ...editingService, is_active: e.target.checked })
                }
              />
              Visible to public visitors
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="px-4 py-2 rounded-xl border border-[#166534]/20 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingService}
                className="px-5 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold cursor-pointer"
              >
                {savingService ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
