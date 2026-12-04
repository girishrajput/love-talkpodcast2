'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail,
  Search,
  ArrowLeft,
  Lock,
  Loader2,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  Phone,
  Inbox,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  department: 'info' | 'support' | 'advertise' | 'hr' | string;
  recipient_email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived' | string;
  ip_address?: string | null;
  created_at: string;
}

const DEPT_BADGE_MAP: Record<string, { label: string; classes: string }> = {
  info: {
    label: 'General Info',
    classes: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20',
  },
  support: {
    label: 'Support',
    classes: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  advertise: {
    label: 'Advertise',
    classes: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  hr: {
    label: 'Careers / HR',
    classes: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
};

const STATUS_BADGE_MAP: Record<string, string> = {
  new: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  read: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
  replied: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  archived: 'bg-gray-500/15 text-gray-500 border-gray-500/30',
};

export default function SuperAdminInquiriesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInquiries = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/super-admin/inquiries', {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || json.message || 'Failed to load inquiries.');
      }
      setInquiries(Array.isArray(json.data) ? json.data : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load inquiries.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?.role === 'super_admin') {
      fetchInquiries();
    }
  }, [authLoading, user]);

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        <p className="text-xs text-gray-500 font-semibold">Verifying Super Admin Authorization...</p>
      </div>
    );
  }

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <Lock className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">403 Access Denied</h2>
        <p className="text-xs text-gray-500">Only Super Admins can view Contact Us inquiries.</p>
        <Link
          href="/login"
          className="inline-block px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition"
        >
          Login as Super Admin
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (id: string, nextStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/super-admin/inquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
        );
      }
    } catch (err) {
      console.error('Failed to update inquiry status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Delete this inquiry permanently?')) {
      return;
    }
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/super-admin/inquiries/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete inquiry:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = inquiries.filter((inq) => {
    if (deptFilter !== 'all' && inq.department !== deptFilter) return false;
    if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.subject.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q) ||
        inq.recipient_email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const newCount = inquiries.filter((i) => i.status === 'new').length;
  const infoCount = inquiries.filter((i) => i.department === 'info').length;
  const supportCount = inquiries.filter((i) => i.department === 'support').length;
  const advertiseCount = inquiries.filter((i) => i.department === 'advertise').length;
  const hrCount = inquiries.filter((i) => i.department === 'hr').length;

  return (
    <div className="space-y-8 pb-20 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/super-admin"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-purple-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Super Admin Dashboard
        </Link>

        <button
          type="button"
          onClick={fetchInquiries}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Inbox
        </button>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-gray-900 to-gray-950 p-8 rounded-3xl text-white border border-purple-800/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
            <Inbox className="w-4 h-4" /> Contact Us Inbox
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Listener & Business Inquiries</h1>
          <p className="text-xs text-gray-300">
            All submissions from <span className="font-mono">/contact</span> and{' '}
            <span className="font-mono">/about</span> routed by department mailbox.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center">
            <div className="text-xl font-extrabold font-mono">{inquiries.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-gray-300">Total</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-center">
            <div className="text-xl font-extrabold font-mono text-rose-300">{newCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-rose-200">New</div>
          </div>
        </div>
      </div>

      {/* Department Quick Counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { id: 'info', label: 'info@lovetalkpodcast.in', count: infoCount },
          { id: 'support', label: 'support@lovetalkpodcast.in', count: supportCount },
          { id: 'advertise', label: 'advertise@lovetalkpodcast.in', count: advertiseCount },
          { id: 'hr', label: 'hr@lovetalkpodcast.in', count: hrCount },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setDeptFilter(deptFilter === item.id ? 'all' : item.id)}
            className={`p-4 rounded-2xl border text-left transition ${
              deptFilter === item.id
                ? 'bg-purple-600/10 border-purple-500 ring-1 ring-purple-500'
                : 'bg-white dark:bg-gray-900 border-gray-200/80 dark:border-gray-800/80 hover:border-purple-400'
            }`}
          >
            <div className="text-2xl font-extrabold font-mono text-gray-900 dark:text-white">
              {item.count}
            </div>
            <div className="text-[11px] font-mono text-gray-500 truncate">{item.label}</div>
          </button>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800/80 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender, email, subject, or message..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Departments</option>
            <option value="info">info@ (General)</option>
            <option value="support">support@ (Support)</option>
            <option value="advertise">advertise@ (Ads)</option>
            <option value="hr">hr@ (Careers / HR)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Inquiries List */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading inquiries...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-14 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 space-y-3">
          <Mail className="w-10 h-10 text-gray-400 mx-auto" />
          <h3 className="font-bold text-base text-gray-900 dark:text-white">No Inquiries Found</h3>
          <p className="text-xs text-gray-500">
            {inquiries.length === 0
              ? 'No messages have been submitted through the Contact Us form yet.'
              : 'No messages match your current filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => {
            const deptInfo = DEPT_BADGE_MAP[inq.department] || DEPT_BADGE_MAP.info;
            const statusClasses = STATUS_BADGE_MAP[inq.status] || STATUS_BADGE_MAP.new;

            return (
              <div
                key={inq.id}
                className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${deptInfo.classes}`}
                      >
                        {inq.recipient_email}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${statusClasses}`}
                      >
                        {inq.status}
                      </span>
                      <span className="text-[11px] text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(inq.created_at).toLocaleString()}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                      {inq.subject}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-300">
                      <span className="font-bold text-gray-900 dark:text-white">{inq.name}</span>
                      <span>•</span>
                      <a
                        href={`mailto:${inq.email}?subject=${encodeURIComponent('Re: ' + inq.subject)}`}
                        className="font-mono text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
                      >
                        {inq.email} <ExternalLink className="w-3 h-3" />
                      </a>
                      {inq.phone && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-emerald-500" /> {inq.phone}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      disabled={updatingId === inq.id}
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>

                    <button
                      type="button"
                      disabled={updatingId === inq.id}
                      onClick={() => handleDelete(inq.id)}
                      title="Delete inquiry"
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {inq.message}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400 font-mono">
                  <span>ID: {inq.id}</span>
                  {inq.ip_address && <span>IP: {inq.ip_address}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
