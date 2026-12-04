'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Radio, ShieldCheck, Mail, Lock, AlertCircle, X, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { GoogleAuthModal } from '@/components/GoogleAuthModal';

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, loginWithGoogle, loginWithPassword, devLogin } = useAuth();
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'admin' | 'google'>('admin');
  
  // Super Admin Credentials Form
  const [email, setEmail] = useState('girishkumarlodhi7@gmail.com');
  const [password, setPassword] = useState('SuperAdmin@2026!');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocalhost, setIsLocalhost] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        setIsLocalhost(true);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      if (user.role === 'super_admin' || user.role === 'admin') {
        router.push('/super-admin');
      } else {
        router.push('/account');
      }
    }
  }, [user, router]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const urlParams = new URLSearchParams(window.location.search);
    const errParam = urlParams.get('error');
    if (errParam) {
      setAuthError(decodeURIComponent(errParam));
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    const hash = window.location.hash;
    if (hash && hash.includes('id_token=')) {
      try {
        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const idToken = params.get('id_token');
        if (idToken) {
          loginWithGoogle(idToken).then(() => {
            window.history.replaceState({}, document.title, window.location.pathname);
          }).catch((err: any) => {
            console.error('Google OAuth Hash sync failed:', err);
            setAuthError(err.message || 'Failed to sync Google user session');
          });
        }
      } catch (err: any) {
        console.error('Failed to parse Google OAuth redirect token:', err);
        setAuthError('Invalid Google OAuth token response');
      }
    }
  }, [loginWithGoogle]);

  const handleGoogleRedirect = () => {
    const origin = window.location.origin;
    const isSubfolder = window.location.pathname.startsWith('/love-talkpodcast2/public');
    const basePath = isSubfolder ? '/love-talkpodcast2/public' : '';
    window.location.href = `${origin}${basePath}/auth/google`;
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    setAuthError(null);
    try {
      const loggedUser = await loginWithPassword(email, password);
      if (loggedUser.role === 'super_admin' || loggedUser.role === 'admin') {
        router.push('/super-admin');
      } else {
        router.push('/account');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDevLogin = async (targetEmail: string) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const loggedUser = await devLogin(targetEmail);
      if (loggedUser.role === 'super_admin' || loggedUser.role === 'admin') {
        router.push('/super-admin');
      } else {
        router.push('/account');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Quick login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-brand-600 to-rose-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-brand-500/30">
          <Radio className="w-8 h-8 animate-pulse" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Welcome to Love Talk
        </h1>
        <p className="text-xs text-gray-500">Sign in to access your account, playlists, and Super Admin suite.</p>
      </div>

      {/* Main Login Card */}
      <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-xl space-y-6">
        
        {/* Error Alert with Dismiss */}
        {authError && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-2xl text-xs font-semibold flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{authError}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setAuthError(null)} 
              className="p-1 hover:bg-rose-500/20 rounded-lg transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Selection: Admin Login vs Google Sign-In */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'admin'
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-purple-500" />
            <span>Super Admin</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('google')}
            className={`py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'google'
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Google Sign-In</span>
          </button>
        </div>

        {/* TAB 1: Super Admin Login Form */}
        {activeTab === 'admin' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Super Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@lovetalkpodcast.in"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In as Super Admin</span>
                  <ArrowRight className="w-4 h-4 ml-auto" />
                </>
              )}
            </button>

            {/* Default credentials hint */}
            <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-900/50 text-[11px] text-purple-700 dark:text-purple-300 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" /> Super Admin Credentials:
              </div>
              <div className="font-mono text-[10px] space-y-0.5 text-purple-900 dark:text-purple-200">
                <div>• Email: <span className="font-semibold">girishkumarlodhi7@gmail.com</span></div>
                <div>• Email: <span className="font-semibold">superadmin@lovetalkpodcast.in</span></div>
                <div>• Password: <span className="font-semibold">SuperAdmin@2026!</span></div>
              </div>
            </div>

            {/* Localhost 1-Click Fast Login */}
            {isLocalhost && (
              <div className="pt-2 border-t border-gray-200 dark:border-gray-800 space-y-2">
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Localhost Fast Access (1-Click)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting || isLoading}
                    onClick={() => handleQuickDevLogin('girishkumarlodhi7@gmail.com')}
                    className="py-2.5 px-3 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 dark:hover:bg-purple-900/60 text-purple-800 dark:text-purple-200 text-xs font-bold transition text-center border border-purple-300/50"
                  >
                    🚀 Girish (Admin)
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || isLoading}
                    onClick={() => handleQuickDevLogin('superadmin@lovetalkpodcast.in')}
                    className="py-2.5 px-3 rounded-xl bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 text-xs font-bold transition text-center border border-indigo-300/50"
                  >
                    👑 Pawan (Admin)
                  </button>
                </div>
              </div>
            )}
          </form>
        )}

        {/* TAB 2: Google Sign-In */}
        {activeTab === 'google' && (
          <div className="space-y-4">
            <button
              type="button"
              disabled={isLoading || isSubmitting}
              onClick={handleGoogleRedirect}
              className="w-full py-4 px-6 rounded-2xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-bold text-sm border border-gray-300 dark:border-gray-700 shadow-md transition-all flex items-center justify-center gap-3 group"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="pt-2 text-center text-xs text-gray-500">
              Sign in securely via Google OAuth 2.0. If you encounter any configuration or redirect error on localhost, please switch to the <strong>Super Admin</strong> tab above.
            </div>
          </div>
        )}

        <div className="pt-2 text-center text-[11px] text-gray-400">
          By signing in, you agree to Love Talk's <Link href="/privacy-policy" className="underline hover:text-brand-500">Privacy Policy</Link> and <Link href="/terms-of-service" className="underline hover:text-brand-500">Terms of Service</Link>.
        </div>
      </div>

      <div className="text-center text-xs text-gray-500">
        Don't have an account? <Link href="/register" className="font-bold text-brand-600 hover:underline">Register here</Link>
      </div>

      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        onSuccess={() => setGoogleModalOpen(false)}
      />
    </div>
  );
}
