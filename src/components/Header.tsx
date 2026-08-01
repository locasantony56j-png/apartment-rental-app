import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function Header() {
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const path = pathname.toLowerCase();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);
  
  if (path.startsWith('/admin') || path === '/apply' || path === '/my-applications') return null;

  const isAdmin = user && user.email === 'locasantony56j@gmail.com';

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Apply Now', href: '/apply' },
    { 
      name: isAdmin ? 'Dashboard' : (user ? 'My Apps' : 'Sign in'), 
      href: isAdmin ? '/admin' : (user ? '/my-applications' : '/admin/login') 
    },
  ];

  const Logo = () => (
    <div className="flex items-center gap-3 group">
      <div className="w-10 sm:w-12 h-10 sm:h-12 bg-white rounded-full flex items-center justify-center shadow-lg shadow-slate-200/50 relative overflow-hidden ring-2 ring-white border border-slate-100">
        <img 
          src="/logo.png" 
          alt="Rental Application Logo" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://www.google.com/favicon.ico';
          }}
        />
      </div>
      <div className="flex flex-col -gap-1">
        <span className="text-2xl sm:text-3xl font-black tracking-tighter text-[#0F2038] group-hover:text-[#7ED321] transition-colors leading-none">
          Rental Application
        </span>
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.href} 
              className="text-sm font-bold text-slate-600 hover:text-[#7ED321] transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 text-slate-600 hover:text-[#7ED321] transition-colors"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col p-4 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="text-lg font-bold text-slate-600 hover:text-[#7ED321] px-4 py-2 rounded-xl hover:bg-slate-50 transition-all"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
