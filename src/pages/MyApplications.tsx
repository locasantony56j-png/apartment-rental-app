import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Clock, CheckCircle, Home, User, LogOut, Calendar, X } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function MyApplications() {
  const [applications, setApplications] = useState<any[]>([]);
  const [dateFilter, setDateFilter] = useState('ALL');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        try {
          const q = query(
            collection(db, 'leads'),
            where('email', '==', user.email),
            orderBy('createdAt', 'desc')
          );
          const querySnapshot = await getDocs(q);
          const apps = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              ...data,
              createdAtDate: data.createdAt?.toDate?.() || new Date()
            };
          });
          setApplications(apps);
        } catch (error) {
          console.error("Error fetching applications:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        navigate('/admin/login');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('isAdmin');
    navigate('/');
  };

  const filteredApplications = applications.filter(app => {
    if (dateFilter === 'ALL') return true;

    const appDate = app.createdAtDate;
    const now = new Date();
    const today = new Date(now.setHours(0, 0, 0, 0));

    if (dateFilter === 'TODAY') {
      return appDate >= today;
    }

    if (dateFilter === 'WEEKLY') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return appDate >= weekAgo;
    }

    if (dateFilter === 'MONTHLY') {
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
      return appDate >= monthAgo;
    }

    if (dateFilter === 'YEARLY') {
      const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
      return appDate >= yearAgo;
    }

    if (dateFilter === 'CUSTOM' && customRange.start && customRange.end) {
      const start = new Date(customRange.start);
      const end = new Date(customRange.end);
      end.setHours(23, 59, 59, 999);
      return appDate >= start && appDate <= end;
    }

    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f9f2]">
        <div className="w-12 h-12 border-4 border-[#7ED321]/30 border-t-[#7ED321] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f9f2] pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 sm:w-12 h-10 sm:h-12 bg-white rounded-full flex items-center justify-center shadow-lg shadow-slate-200/50 relative overflow-hidden ring-2 ring-white border border-slate-100">
              <img 
                src="/logo.png" 
                alt="Rental Application Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col -gap-1">
              <span className="text-2xl sm:text-3xl font-black tracking-tighter text-[#0F2038] group-hover:text-[#7ED321] transition-colors leading-none">
                Rental Application
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <Link 
              to="/apply"
              className="flex items-center gap-2 px-4 py-2 bg-[#7ED321] text-white font-bold rounded-xl shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all text-xs sm:text-sm"
            >
              Apply Again
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-red-500 font-bold transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-12">
        <div className="mb-12 space-y-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 mb-2">My Applications</h1>
            <p className="text-slate-500 font-medium">Tracking your real estate journey</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 p-1.5 bg-white border border-slate-100 rounded-full w-fit shadow-sm overflow-x-auto no-scrollbar max-w-full">
              {['ALL', 'TODAY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDateFilter(filter)}
                  className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    dateFilter === filter 
                      ? 'bg-[#7ED321] text-white shadow-md shadow-[#7ED321]/20' 
                      : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <AnimatePresence>
              {dateFilter === 'CUSTOM' && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm w-fit"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-slate-400">From</span>
                    <input 
                      type="date" 
                      value={customRange.start}
                      onChange={(e) => setCustomRange(prev => ({ ...prev, start: e.target.value }))}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none focus:border-[#7ED321]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-slate-400">To</span>
                    <input 
                      type="date" 
                      value={customRange.end}
                      onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none focus:border-[#7ED321]"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-12 text-center border border-slate-100">
            <div className="w-20 h-20 bg-[#f2fbe9] rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="w-10 h-10 text-[#7ED321]" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-4">No Applications Found</h2>
            <p className="text-slate-500 font-medium mb-8">You haven't submitted any rental applications yet.</p>
            <Link 
              to="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#7ED321] text-white font-black rounded-2xl shadow-xl shadow-[#7ED321]/20 hover:scale-105 transition-all"
            >
              Start New Application
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((app) => (
              <motion.div 
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#f2fbe9] rounded-2xl flex items-center justify-center shrink-0">
                    <Home className="w-8 h-8 text-[#7ED321]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 mb-1">
                      {app.desiredCity}, {app.desiredState}
                    </h3>
                    <div className="flex items-center gap-4 text-slate-500 font-medium text-sm">
                      <span>{app.propertyType}</span>
                      <span>•</span>
                      <span>{app.budget}</span>
                    </div>
                    {app.adminReason && (
                      <p className="mt-3 text-xs font-bold text-red-500 bg-red-50 px-3 py-2 rounded-xl border border-red-100">
                        Note: {app.adminReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm ${
                    app.status === 'Approved' ? 'bg-green-50 text-green-600' :
                    app.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    {app.status === 'Approved' ? <CheckCircle className="w-4 h-4" /> : 
                     app.status === 'Rejected' ? <X className="w-4 h-4" /> : 
                     <Clock className="w-4 h-4" />}
                    {app.status || 'Pending'}
                  </div>
                  <span className="text-slate-400 text-xs font-bold">
                    Submitted on {app.createdAtDate.toLocaleDateString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
