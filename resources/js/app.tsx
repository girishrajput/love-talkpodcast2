import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useParams, useLocation, Navigate } from 'react-router-dom';
import '@/app/globals.css';

import { LanguageProvider } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { AudioProvider } from '@/context/AudioContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AudioPlayer } from '@/components/AudioPlayer';

// Pages
import HomePage from '@/app/page';
import EpisodesPage from '@/app/episodes/page';
import EpisodeDetailPage from '@/app/episodes/[slug]/page';
import MembershipPage from '@/app/membership/page';
import AboutPage from '@/app/about/page';
import ContactPage from '@/app/contact/page';
import AccountPage from '@/app/account/page';
import AdminPage from '@/app/admin/page';
import SuperAdminDashboard from '@/app/super-admin/page';
import SuperAdminPlans from '@/app/super-admin/plans/page';
import SuperAdminBenefits from '@/app/super-admin/benefits/page';
import SuperAdminUsers from '@/app/super-admin/users/page';
import SuperAdminSettings from '@/app/super-admin/settings/page';
import SuperAdminInquiries from '@/app/super-admin/inquiries/page';
import LoginPage from '@/app/login/page';
import RegisterPage from '@/app/register/page';
import PaymentSuccessPage from '@/app/payment/success/page';
import PaymentFailedPage from '@/app/payment/failed/page';
import PrivacyPolicyPage from '@/app/privacy-policy/page';
import TermsOfServicePage from '@/app/terms-of-service/page';
import SearchPage from '@/app/search/page';
import SitemapPage from '@/app/sitemap/page';

// App base path from the <base href> Laravel renders: '' on https://lovetalkpodcast.in,
// '/love-talkpodcast2/public' on a local XAMPP subfolder.
const detectedBase = (() => {
  try {
    return new URL(document.baseURI).pathname.replace(/\/$/, '');
  } catch {
    return '';
  }
})();

// Patch window.fetch so root-relative API calls work from a subfolder deployment
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;

  window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
    if (typeof input === 'string') {
      if (input.startsWith('/api/') || input.startsWith('/images/')) {
        input = `${detectedBase}${input}`;
      }
    }
    return originalFetch.call(this, input, init);
  };
}

// Wrapper for dynamic slug route
const EpisodeDetailWrapper: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <EpisodeDetailPage params={{ slug: slug || '' }} />;
};

// Scroll to top on route change & track Google Analytics pageview
const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('config', 'G-3EDLPBVV2L', {
        page_path: pathname + search,
      });
    }
  }, [pathname, search]);
  return null;
};

// Automatically normalize trailing slashes (e.g. /super-admin/ -> /super-admin)
const TrailingSlashRedirect: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return <Navigate to={{ pathname: pathname.replace(/\/+$/, ''), search, hash }} replace />;
  }
  return null;
};

// Main App Router & Layout
const App: React.FC = () => {
  return (
    <BrowserRouter basename={detectedBase}>
      <LanguageProvider>
        <ThemeProvider>
          <AuthProvider>
            <AudioProvider>
              <ScrollToTop />
              <TrailingSlashRedirect />
              <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-900 dark:bg-gray-950 dark:text-slate-100 transition-colors duration-200">
                <Navbar />
                <main className="flex-grow max-w-6xl mx-auto">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/episodes" element={<EpisodesPage />} />
                    <Route path="/episodes/:slug" element={<EpisodeDetailWrapper />} />
                    <Route path="/membership" element={<MembershipPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/contact/" element={<ContactPage />} />
                    <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="/super-admin" element={<SuperAdminDashboard />} />
                    <Route path="/super-admin/" element={<SuperAdminDashboard />} />
                    <Route path="/super-admin/plans" element={<SuperAdminPlans />} />
                    <Route path="/super-admin/plans/" element={<SuperAdminPlans />} />
                    <Route path="/super-admin/benefits" element={<SuperAdminBenefits />} />
                    <Route path="/super-admin/benefits/" element={<SuperAdminBenefits />} />
                    <Route path="/super-admin/users" element={<SuperAdminUsers />} />
                    <Route path="/super-admin/users/" element={<SuperAdminUsers />} />
                    <Route path="/super-admin/settings" element={<SuperAdminSettings />} />
                    <Route path="/super-admin/settings/" element={<SuperAdminSettings />} />
                    <Route path="/super-admin/inquiries" element={<SuperAdminInquiries />} />
                    <Route path="/super-admin/inquiries/" element={<SuperAdminInquiries />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/login/" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/payment/success" element={<PaymentSuccessPage />} />
                    <Route path="/payment/failed" element={<PaymentFailedPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/sitemap" element={<SitemapPage />} />
                    <Route path="*" element={<HomePage />} />
                  </Routes>
                </main>
                <Footer />
                <AudioPlayer />
              </div>
            </AudioProvider>
          </AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<App />);
}

export default App;
