import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AffiliateDashboard from './pages/AffiliateDashboard';
import Home from './pages/Home';
import Apply from './pages/Apply';
import Pay from './pages/Pay';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import MyApplications from './pages/MyApplications';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatBubble from './components/ChatBubble';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f9f2]">
        <div className="w-12 h-12 border-4 border-[#7ED321]/30 border-t-[#7ED321] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const ref = searchParams.get('ref');
    if (ref) {
      localStorage.setItem('referral_code', ref);
    }
  }, [location]);

  const path = location.pathname.toLowerCase();
  const isApplyPage = path === '/apply';
  const isMyAppsPage = path === '/my-applications';
  const isAdminLogin = path === '/admin/login';
  const isAdminPage = path.startsWith('/admin');
  const isDashboardPage = path === '/dashboard';
  const shouldHideNav = isApplyPage || isAdminLogin || isAdminPage || isMyAppsPage || isDashboardPage;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      {!shouldHideNav && <Header />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/pay" element={<Pay />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-applications" 
            element={
              <ProtectedRoute>
                <MyApplications />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <AffiliateDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      {!shouldHideNav && <Footer />}
      <ChatBubble />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
