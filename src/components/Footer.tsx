import React from 'react';
import { useLocation, Link } from 'react-router-dom';

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-white border-t border-slate-100 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg shadow-slate-200/50 relative overflow-hidden ring-2 ring-white border border-slate-100">
              <img 
                src="/logo.png" 
                alt="Rental Application Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col -gap-1">
              <span className="text-2xl font-black tracking-tighter text-[#0F2038] leading-none">
                Rental Application
              </span>
            </div>
          </Link>
          
          <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest text-center md:text-left">Quick Access</h4>
              <ul className="space-y-2 text-center md:text-left">
                <li><Link to="/" className="text-slate-500 hover:text-[#7ED321] transition-colors font-medium">Find a Home</Link></li>
                <li><Link to="/apply" className="text-slate-500 hover:text-[#7ED321] transition-colors font-medium">Apply Now</Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest text-center md:text-left">Support</h4>
              <ul className="space-y-2 text-center md:text-left">
                <li><a href="#" className="text-slate-500 hover:text-[#7ED321] transition-colors font-medium">Help Center</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#7ED321] transition-colors font-medium">Terms of Service</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#7ED321] transition-colors font-medium">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-50 text-center">
          <p className="text-slate-400 text-sm font-medium">© 2026 Rental Application. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
