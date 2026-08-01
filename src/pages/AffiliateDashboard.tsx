import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Filter, 
  MapPin, 
  Mail, 
  Phone,
  CheckCircle,
  Clock,
  DollarSign,
  Download,
  LogOut,
  Calendar,
  TrendingUp,
  X,
  FileText,
  MessageSquare,
  Settings,
  Link as LinkIcon,
  Copy,
  Check,
  Home,
  User,
  Send
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  doc,
  getDoc,
  getDocs
} from 'firebase/firestore';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Lead, UserProfile, Message } from '../types';

export default function AffiliateDashboard() {
  const navigate = useNavigate();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [activeTab, setActiveTab] = useState('Leads');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('ALL');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  const [settings, setSettings] = useState({
    appLink: window.location.origin
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setSettings(prev => ({ ...prev, ...snap.data() }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/general');
      }
    };
    loadSettings();
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        navigate('/admin/login');
        return;
      }

      let userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      let userData = userDoc.exists() ? userDoc.data() : null;

      if (!userData) {
        // Try searching by email for managed users
        const q = query(collection(db, 'users'), where('email', '==', firebaseUser.email));
        const snap = await getDocs(q);
        if (!snap.empty) {
          userData = snap.docs[0].data();
        }
      }

      if (!userData || userData.role !== 'affiliate') {
        // Not an affiliate
        if (firebaseUser.email !== 'locasantony56j@gmail.com' && firebaseUser.email !== 'apartment.comofficial@gmail.com') {
           navigate('/my-applications');
        } else {
           navigate('/admin');
        }
        return;
      }
      setUser({ uid: firebaseUser.uid, ...userData } as UserProfile);
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;

    const qLeads = query(
      collection(db, 'leads'), 
      where('referralCode', '==', user.referralCode || ''),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribeLeads = onSnapshot(qLeads, (snapshot) => {
      const leadsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date()
        };
      }) as Lead[];
      setLeads(leadsData);
      setLoading(false);
    });

    const qMessages = query(
      collection(db, 'messages'),
      where('senderId', 'in', [user.uid, 'admin']),
      where('receiverId', 'in', [user.uid, 'admin']),
      orderBy('timestamp', 'asc')
    );

    const unsubscribeMessages = onSnapshot(qMessages, (snapshot) => {
      const msgs = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate?.() || new Date()
        };
      }) as Message[];
      setMessages(msgs);
    });

    return () => {
      unsubscribeLeads();
      unsubscribeMessages();
    };
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const [attachment, setAttachment] = useState<string | null>(null);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !attachment) || !user) return;

    await addDoc(collection(db, 'messages'), {
      senderId: user.uid,
      receiverId: 'admin',
      userName: user.name,
      text: newMessage,
      attachment: attachment,
      timestamp: serverTimestamp(),
      read: false
    });
    setNewMessage('');
    setAttachment(null);
  };

  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredLeads = leads.filter(lead => {
    if (dateFilter === 'ALL') return true;
    const leadDate = new Date(lead.createdAt);

    if (dateFilter === 'TODAY') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      return leadDate >= startOfDay;
    }
    if (dateFilter === 'WEEKLY') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      weekAgo.setHours(0, 0, 0, 0);
      return leadDate >= weekAgo;
    }
    if (dateFilter === 'MONTHLY') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      monthAgo.setHours(0, 0, 0, 0);
      return leadDate >= monthAgo;
    }
    if (dateFilter === 'YEARLY') {
      const yearAgo = new Date();
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      yearAgo.setHours(0, 0, 0, 0);
      return leadDate >= yearAgo;
    }
    if (dateFilter === 'CUSTOM' && customRange.start && customRange.end) {
      const start = new Date(customRange.start);
      const end = new Date(customRange.end);
      end.setHours(23, 59, 59, 999);
      return leadDate >= start && leadDate <= end;
    }
    return true;
  });

  const copyLink = () => {
    if (!user?.referralCode) return;
    const fullLink = `${settings.appLink}/apply?ref=${user.referralCode}`;
    navigator.clipboard.writeText(fullLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f9f2]">
        <div className="w-12 h-12 border-4 border-[#7ED321]/30 border-t-[#7ED321] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f9f2] flex flex-col sm:flex-row">
      {/* Sidebar */}
      <aside className="w-full sm:w-72 bg-white border-r border-slate-100 flex flex-col h-auto sm:h-screen sticky top-0 z-50">
        <div className="p-8 border-b border-slate-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-[#7ED321]/10 overflow-hidden border border-slate-100">
            <img src="/logo.png" className="w-full h-full object-cover" alt="Logo" />
          </div>
          <span className="text-xl font-black text-[#0F2038] tracking-tighter leading-none">Affiliate Portal</span>
        </div>

        <nav className="p-4 flex flex-col gap-2 flex-grow overflow-y-auto">
          {[
            { id: 'Leads', icon: TrendingUp },
            { id: 'Admin Chat', icon: MessageSquare },
            { id: 'Link', icon: LinkIcon },
            { id: 'Settings', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                  ? 'bg-[#7ED321] text-white shadow-xl shadow-[#7ED321]/20' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.id}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-50">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-red-400 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-12 overflow-y-auto h-screen">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 mb-2 leading-none tracking-tight">{activeTab}</h1>
            <p className="text-slate-500 font-medium">Welcome back, {user?.name}</p>
          </div>

          {activeTab === 'Leads' && (
             <div className="flex flex-col gap-4">
               <div className="flex items-center gap-2 p-1.5 bg-white border border-slate-100 rounded-full w-fit shadow-sm overflow-x-auto no-scrollbar max-w-full">
                 {['ALL', 'TODAY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM'].map((filter) => (
                   <button
                     key={filter}
                     onClick={() => setDateFilter(filter)}
                     className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                       dateFilter === filter 
                         ? 'bg-[#00703C] text-white shadow-md shadow-green-200/50' 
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
                     className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"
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
          )}
        </header>

        {activeTab === 'Leads' && (
          <div className="space-y-6">
             {/* Stats with Clicks */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                 <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                   <TrendingUp className="w-6 h-6 text-blue-500" />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Referrals</p>
                 <p className="text-4xl font-black text-slate-900 leading-none">{leads.length}</p>
               </div>
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                 <div className="w-12 h-12 bg-[#f2fbe9] rounded-2xl flex items-center justify-center mb-6">
                   <TrendingUp className="w-6 h-6 text-[#7ED321]" />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Link Clicks</p>
                 <p className="text-4xl font-black text-slate-900 leading-none">{user?.clicks || 0}</p>
               </div>
             </div>

             <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
               <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                 <h2 className="text-xl font-black text-slate-900">Referral Leads</h2>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="bg-slate-50/50">
                       <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Name</th>
                       <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Address</th>
                       <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                       <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                     {filteredLeads.map(lead => (
                       <tr key={lead.id} onClick={() => setSelectedLead(lead)} className="hover:bg-slate-50/50 transition-colors cursor-pointer group">
                         <td className="px-8 py-6">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-[#f2fbe9] rounded-xl flex items-center justify-center text-[#7ED321] font-black group-hover:scale-110 transition-transform">
                               {(lead.firstName?.[0] || '') + (lead.lastName?.[0] || '')}
                             </div>
                             <p className="font-black text-slate-900 leading-tight">{lead.firstName} {lead.lastName}</p>
                           </div>
                         </td>
                         <td className="px-8 py-6">
                           <p className="text-sm font-black text-slate-900">{lead.desiredCity}, {lead.desiredState}</p>
                         </td>
                         <td className="px-8 py-6">
                           <p className="text-sm font-black text-slate-600">
                             {new Date(lead.createdAt).toLocaleDateString()}
                           </p>
                         </td>
                         <td className="px-8 py-6">
                           <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest ${
                             lead.status === 'Approved' ? 'bg-green-50 text-green-600' :
                             lead.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                             'bg-orange-50 text-orange-600'
                           }`}>
                             {lead.status || 'Pending'}
                           </div>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </div>
          </div>
        )}

        {activeTab === 'Admin Chat' && (
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[700px]">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#f2fbe9] rounded-2xl flex items-center justify-center text-[#7ED321]">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 leading-none">Admin Chat</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Direct line to admin</p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-8 bg-[#fcfdfc] overflow-y-auto space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center p-10">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8 text-slate-200" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900">No messages yet</h3>
                  <p className="text-slate-400 text-sm font-medium">Start a conversation with the admin team.</p>
                </div>
              )}
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                    msg.senderId === user?.uid 
                      ? 'bg-[#7ED321] text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}>
                    <p className="text-sm font-medium">{msg.text}</p>
                    {msg.attachment && (
                      <div className="mt-2 rounded-lg overflow-hidden border border-black/5">
                        <img src={msg.attachment} className="max-w-full h-auto" />
                      </div>
                    )}
                    <p className={`text-[10px] mt-2 font-bold ${msg.senderId === user?.uid ? 'text-white/60' : 'text-slate-300'}`}>
                      {msg.timestamp instanceof Date ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-8 border-t border-slate-50 bg-white">
              {attachment && (
                <div className="mb-4 relative w-20 h-20 rounded-xl overflow-hidden border-2 border-[#7ED321]">
                  <img src={attachment} className="w-full h-full object-cover" />
                  <button onClick={() => setAttachment(null)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <div className="relative flex gap-3">
                <label className="flex items-center justify-center w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors shrink-0">
                  <input type="file" accept="image/*" onChange={handleAttachment} className="hidden" />
                  <LinkIcon className="w-6 h-6 text-slate-400" />
                </label>
                <div className="relative flex-grow">
                  <input 
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="w-full pl-8 pr-24 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] transition-all font-bold"
                  />
                  <button 
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-[#7ED321] text-white font-black rounded-xl shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all uppercase text-[10px] tracking-widest flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'Link' && (
          <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-4">
             <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-sm space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-[#f2fbe9] rounded-3xl flex items-center justify-center text-[#7ED321]">
                    <LinkIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900">Affiliate Link</h2>
                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Share this link to refer potential renters</p>
                  </div>
                </div>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Your Unique Referral URL</p>
                  <div className="relative group">
                    <input 
                      type="text" 
                      readOnly
                      value={`${settings.appLink}/apply?ref=${user?.referralCode || ''}`}
                      className="w-full pl-6 pr-32 py-6 bg-white border border-slate-100 rounded-[2rem] outline-none font-black text-[#7ED321] text-sm"
                    />
                    <button 
                      onClick={() => {
                        const link = `${settings.appLink}/apply?ref=${user?.referralCode || ''}`;
                        navigator.clipboard.writeText(link);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 px-6 py-3 bg-[#7ED321] text-white font-black rounded-2xl shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all text-[10px] uppercase tracking-widest flex items-center gap-2"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy Link'}
                    </button>
                  </div>
                </div>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Your User Panel URL (Dashboard)</p>
                  <div className="relative group">
                    <input 
                      type="text" 
                      readOnly
                      value={`${settings.appLink}/dashboard`}
                      className="w-full pl-6 pr-32 py-6 bg-white border border-slate-100 rounded-[2rem] outline-none font-black text-blue-500 text-sm"
                    />
                    <button 
                      onClick={() => {
                        const link = `${settings.appLink}/dashboard`;
                        navigator.clipboard.writeText(link);
                        alert('Dashboard link copied!');
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 px-6 py-3 bg-blue-500 text-white font-black rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-105 transition-all text-[10px] uppercase tracking-widest flex items-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Link
                    </button>
                  </div>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-sm space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-400">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Profile Information</h2>
                  <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Manage your account details</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Full Name</label>
                    <p className="px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-600">{user?.name}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Referral Code</label>
                    <p className="px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-[#7ED321]">{user?.referralCode}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Email Address</label>
                  <p className="px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-600">{user?.email}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Account Password</label>
                  <p className="px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-300">••••••••••••</p>
                  <p className="text-[10px] text-slate-400 font-bold ml-4 uppercase tracking-widest">Password managed by admin</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedLead && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLead(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 h-screen w-full max-w-2xl bg-white shadow-2xl z-[110] overflow-y-auto"
            >
              <div className="p-10 space-y-10">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-slate-900">{selectedLead.firstName} {selectedLead.lastName}</h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Lead Details</p>
                  </div>
                  <button onClick={() => setSelectedLead(null)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                    <X className="w-8 h-8" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-8 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Address</p>
                    <p className="text-lg font-black text-slate-800">{selectedLead.desiredCity}, {selectedLead.desiredState}</p>
                  </div>
                </div>

                <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Application Status</p>
                  <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest ${
                    selectedLead.status === 'Approved' ? 'bg-green-50 text-green-600' :
                    selectedLead.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    {selectedLead.status === 'Approved' ? <CheckCircle className="w-5 h-5" /> : 
                     selectedLead.status === 'Rejected' ? <X className="w-5 h-5" /> : 
                     <Clock className="w-5 h-5" />}
                    {selectedLead.status || 'Pending'}
                  </div>
                  {selectedLead.adminReason && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Admin Reason / Note</p>
                      <p className="text-sm font-bold text-slate-700">{selectedLead.adminReason}</p>
                    </div>
                  )}
                  <p className="text-slate-500 text-sm font-medium">
                    {selectedLead.status === 'Approved' ? 'Your lead has been approved by the admin.' :
                     selectedLead.status === 'Rejected' ? 'This lead has been rejected.' :
                     'Waiting for admin review.'}
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
