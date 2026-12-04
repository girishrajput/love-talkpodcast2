'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Headphones,
  Megaphone,
  Briefcase,
  Info,
  Send,
  Copy,
  Check,
  CheckCircle2,
  MapPin,
  Clock,
  Globe,
  Radio,
  Building2,
  Instagram,
  Youtube,
  Loader2,
  AlertCircle,
  ArrowRight,
  Phone,
  Sparkles,
} from 'lucide-react';

type DepartmentId = 'info' | 'support' | 'advertise' | 'hr';

interface ContactDepartment {
  id: DepartmentId;
  title: string;
  subtitle: string;
  email: string;
  description: string;
  defaultSubject: string;
  responseTime: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClasses: string;
  iconBgClasses: string;
  ringClasses: string;
}

const CONTACT_DEPARTMENTS: ContactDepartment[] = [
  {
    id: 'info',
    title: 'General Info & Media',
    subtitle: 'Podcast Inquiries & Guest Bookings',
    email: 'info@lovetalkpodcast.in',
    description:
      'Questions about Love Talk Podcast episodes, relationship story submissions, guest appearances, press interviews, or general feedback for Kota RJ Pawan.',
    defaultSubject: 'General Inquiry / Guest Collaboration',
    responseTime: 'Within 24 hours',
    badge: 'General Desk',
    icon: Info,
    accentClasses: 'border-brand-500/30 hover:border-brand-500',
    iconBgClasses: 'bg-brand-500/10 text-brand-600 dark:text-brand-400',
    ringClasses: 'ring-brand-500 border-brand-500',
  },
  {
    id: 'support',
    title: 'Listener & Member Support',
    subtitle: 'Account, Billing & Audio Help',
    email: 'support@lovetalkpodcast.in',
    description:
      'Dedicated helpdesk for Youth (₹99) and Professional (₹399) memberships, Razorpay payments, sign-in assistance, or playback troubleshooting.',
    defaultSubject: 'Membership / Technical Support Request',
    responseTime: 'Within 12–24 hours',
    badge: 'Priority Helpdesk',
    icon: Headphones,
    accentClasses: 'border-emerald-500/30 hover:border-emerald-500',
    iconBgClasses: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    ringClasses: 'ring-emerald-500 border-emerald-500',
  },
  {
    id: 'advertise',
    title: 'Sponsorships & Advertising',
    subtitle: 'Brand Partnerships & Media Kit',
    email: 'advertise@lovetalkpodcast.in',
    description:
      'Partner with Love Talk Podcast across 40+ audio platforms. Reach young adults and professionals through episode sponsorships, host-read ads, and campaigns.',
    defaultSubject: 'Sponsorship & Advertising Inquiry',
    responseTime: 'Within 24 hours',
    badge: 'Brand Deals',
    icon: Megaphone,
    accentClasses: 'border-amber-500/30 hover:border-amber-500',
    iconBgClasses: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    ringClasses: 'ring-amber-500 border-amber-500',
  },
  {
    id: 'hr',
    title: 'Careers & HR',
    subtitle: 'Jobs, Internships & Creators',
    email: 'hr@lovetalkpodcast.in',
    description:
      'Join Kota RJ Pawan’s production team. Write to us regarding audio editing, psychology research internships, content writing, or community management roles.',
    defaultSubject: 'Career / Internship Application',
    responseTime: '2–3 Business Days',
    badge: 'Talent & Team',
    icon: Briefcase,
    accentClasses: 'border-purple-500/30 hover:border-purple-500',
    iconBgClasses: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    ringClasses: 'ring-purple-500 border-purple-500',
  },
];

export default function ContactPage() {
  const [selectedDept, setSelectedDept] = useState<DepartmentId>('info');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    id: string;
    recipient_email: string;
  } | null>(null);

  const activeDepartment =
    CONTACT_DEPARTMENTS.find((d) => d.id === selectedDept) || CONTACT_DEPARTMENTS[0];

  const handleSelectDepartment = (dept: ContactDepartment) => {
    setSelectedDept(dept.id);
    setSubmittedRecord(null);
    setSubmitError(null);
    if (!subject.trim()) {
      setSubject(dept.defaultSubject);
    }
  };

  const handleCopyEmail = (targetEmail: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(targetEmail);
      setCopiedEmail(targetEmail);
      setTimeout(() => setCopiedEmail(null), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          department: selectedDept,
          subject: subject || activeDepartment.defaultSubject,
          message,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        const firstValidationError = json?.errors
          ? (Object.values(json.errors).flat()[0] as string)
          : null;
        throw new Error(
          firstValidationError || json.message || json.error || 'Could not send message.'
        );
      }

      setSubmittedRecord({
        id: json.data?.id || '',
        recipient_email: json.data?.recipient_email || activeDepartment.email,
      });
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit your inquiry right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-14 pb-20 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-brand-950 via-gray-900 to-gray-950 p-8 sm:p-14 rounded-3xl text-white border border-brand-800/40 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-bold uppercase tracking-wider">
            <Mail className="w-4 h-4 text-brand-400" /> Official Contact Desk
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Get in Touch with <span className="text-brand-400">Love Talk Podcast</span>
          </h1>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            Whether you are a listener with a question for <strong>Kota RJ Pawan</strong>, a brand looking to sponsor an episode, a member needing support, or an aspiring creator wanting to work with us — reach the right desk directly.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-semibold text-gray-300">
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Avg Response: 24 Hours
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400" /> Kota, Rajasthan, India
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-purple-400" /> TrueLove18Club International
            </span>
          </div>
        </div>
      </section>

      {/* 4 Dedicated Email Desk Cards */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Direct Department Mailboxes
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Click any card to route your inquiry form to that team, or write directly via email.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {CONTACT_DEPARTMENTS.map((dept) => {
            const Icon = dept.icon;
            const isSelected = selectedDept === dept.id;
            const isCopied = copiedEmail === dept.email;

            return (
              <div
                key={dept.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectDepartment(dept)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectDepartment(dept);
                  }
                }}
                className={`p-6 rounded-3xl bg-white dark:bg-gray-900 border transition-all flex flex-col justify-between space-y-5 shadow-sm cursor-pointer text-left ${
                  isSelected
                    ? `ring-2 ${dept.ringClasses} shadow-lg`
                    : `border-gray-200/80 dark:border-gray-800/80 ${dept.accentClasses}`
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${dept.iconBgClasses}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                      {dept.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                      {dept.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {dept.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 bg-gray-50 dark:bg-gray-800/80 px-3 py-2 rounded-xl border border-gray-200/60 dark:border-gray-700/60">
                    <a
                      href={`mailto:${dept.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline truncate"
                    >
                      {dept.email}
                    </a>
                    <button
                      type="button"
                      onClick={(e) => handleCopyEmail(dept.email, e)}
                      title={`Copy ${dept.email}`}
                      className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 transition-colors flex-shrink-0"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span>{dept.responseTime}</span>
                    <span
                      className={`font-bold ${
                        isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'
                      }`}
                    >
                      {isSelected ? 'Selected ✓' : 'Select →'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Content Grid: Inquiry Form (Left) + Official Studio/Organization Details (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Message Form */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 p-6 sm:p-10 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-xl space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              <Sparkles className="w-3.5 h-3.5" /> Direct Routing Form
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              Send Us a Message
            </h2>
            <p className="text-xs text-gray-500">
              Routing to{' '}
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                {activeDepartment.email}
              </span>{' '}
              ({activeDepartment.title})
            </p>
          </div>

          {submitError && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {submittedRecord ? (
            <div className="p-8 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
                  Inquiry Sent Successfully!
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                  Your message has been delivered to{' '}
                  <strong className="font-mono text-emerald-700 dark:text-emerald-300">
                    {submittedRecord.recipient_email}
                  </strong>
                  . Our team will respond within 24–48 hours.
                </p>
                {submittedRecord.id && (
                  <p className="text-[11px] font-mono text-gray-400 pt-1">
                    Reference ID: {submittedRecord.id}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow transition"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Department Pill Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Select Department *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CONTACT_DEPARTMENTS.map((dept) => (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => handleSelectDepartment(dept)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-center transition ${
                        selectedDept === dept.id
                          ? 'bg-brand-600 text-white border-brand-600 shadow'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-brand-500'
                      }`}
                    >
                      {dept.id === 'info' && 'General Info'}
                      {dept.id === 'support' && 'Support'}
                      {dept.id === 'advertise' && 'Advertise'}
                      {dept.id === 'hr' && 'Careers / HR'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={activeDepartment.defaultSubject}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Your Message *
                </label>
                <textarea
                  required
                  rows={5}
                  minLength={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details of your question, support request, partnership proposal, or portfolio..."
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Inquiry...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send to {activeDepartment.email}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right: Official Organization Details & Community Channels */}
        <div className="lg:col-span-5 space-y-6">
          {/* Organization & Studio Info Card */}
          <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                  Official Studio & Corporate Desk
                </h3>
                <p className="text-xs text-gray-500">Love Talk Podcast By Kota RJ Pawan</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-gray-600 dark:text-gray-300">
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 space-y-1">
                <div className="font-bold text-gray-900 dark:text-white">Parent Organization</div>
                <p className="leading-relaxed">
                  Media Flagship Subsidiary of{' '}
                  <strong className="text-gray-900 dark:text-white">
                    TrueLove18Club International Luxurious Wellness Private Limited India
                  </strong>
                </p>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Broadcast Base</div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Kota, Rajasthan, India (Streaming Globally in 40+ Platforms)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Support Hours</div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Monday – Saturday, 10:00 AM – 7:00 PM IST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-sky-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Official Domains</div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href="https://www.lovetalkpodcast.in"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-600 dark:text-brand-400 hover:underline font-mono"
                    >
                      www.lovetalkpodcast.in
                    </a>
                    <span className="text-gray-400">•</span>
                    <a
                      href="https://www.truelove18club.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-600 dark:text-brand-400 hover:underline font-mono"
                    >
                      www.truelove18club.com
                    </a>
                    <span className="text-gray-400">•</span>
                    <a
                      href="https://www.notifyhealthpodcast.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-600 dark:text-brand-400 hover:underline font-mono"
                    >
                      www.notifyhealthpodcast.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* All 4 Email Quick Summary Card */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-500" /> Quick Email Directory
            </h3>
            <ul className="space-y-2.5 text-xs">
              {CONTACT_DEPARTMENTS.map((dept) => (
                <li
                  key={dept.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0"
                >
                  <span className="text-gray-500 dark:text-gray-400 font-medium">{dept.title}</span>
                  <a
                    href={`mailto:${dept.email}`}
                    className="font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    {dept.email}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect on Social Community Channels */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 p-6 rounded-3xl border border-gray-800 text-white space-y-4 shadow-lg">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-brand-400">
              Official Communities
            </h3>
            <p className="text-xs text-gray-400">
              Join our listener discussions on Telegram, Instagram, Facebook & YouTube.
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
              <a
                href="https://t.me/lovetalkpodcast01"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-sky-500/20 border border-white/10 hover:border-sky-500/50 flex items-center gap-2 transition"
              >
                <Send className="w-3.5 h-3.5 text-sky-400" /> Telegram
              </a>
              <a
                href="https://www.instagram.com/kotarjpawan?stkn=Y2tkOGhpYTA3enph"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/50 flex items-center gap-2 transition"
              >
                <Instagram className="w-3.5 h-3.5 text-pink-400" /> Instagram
              </a>
              <a
                href="https://youtube.com/@kotarjpawan/community?si=ccqBGKMONX4HK2ug"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/50 flex items-center gap-2 transition"
              >
                <Youtube className="w-3.5 h-3.5 text-red-400" /> YouTube
              </a>
              <Link
                href="/about"
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-brand-500/20 border border-white/10 hover:border-brand-500/50 flex items-center justify-between gap-2 transition"
              >
                <span>About Host</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
