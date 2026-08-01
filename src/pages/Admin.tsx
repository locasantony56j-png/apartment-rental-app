import React, { useEffect, useState } from 'react';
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
  Trash2,
  Calendar,
  TrendingUp,
  X,
  FileText,
  CreditCard,
  Edit2,
  ExternalLink,
  Home,
  Copy,
  RefreshCw,
  Send,
  MessageSquare,
  User,
  Link as LinkIcon
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc, addDoc, serverTimestamp, where, setDoc, getDoc } from 'firebase/firestore';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

const getSqFt = (bedBath: string) => {
  switch (bedBath) {
    case '1 Bed 1 Bath': return '900 Sq Ft';
    case '2 Bed 1 Bath': return '1130 Sq Ft';
    case '3 Bed 2 Bath': return '1,650 Sq Ft';
    case '4 Bed 3 Bath': return '1950 Sq Ft';
    default: return '900 Sq Ft';
  }
};

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Leads');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [lastLeadsCount, setLastLeadsCount] = useState(0);
  const [hasNewLeads, setHasNewLeads] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [chatUsers, setChatUsers] = useState<any[]>([]);
  const [loginAttempts, setLoginAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [settings, setSettings] = useState({
    emailAlerts: true,
    browserNotifications: true,
    weeklyReport: false,
    appLink: window.location.origin
  });

  // Load app link from firestore if exists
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

  const saveSettings = async () => {
    try {
      await setDoc(doc(db, 'settings', 'general'), settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  };

  const [isAddingAffiliate, setIsAddingAffiliate] = useState(false);
  const [newAffiliate, setNewAffiliate] = useState({ name: '', email: '', password: '', affiliateLink: '' });
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ firstName: '', lastName: '', email: '', role: 'Admin' });
  const [admins, setAdmins] = useState([
    { id: '1', firstName: 'System', lastName: 'Admin', email: 'apartment.comofficial@gmail.com', role: 'Owner' }
  ]);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Math.random().toString(36).substr(2, 9);
    setAdmins(prev => [...prev, { id, ...newAdmin }]);
    setIsAddingAdmin(false);
    setNewAdmin({ firstName: '', lastName: '', email: '', role: 'Admin' });
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
      } else if (user.email !== 'locasantony56j@gmail.com' && user.email !== 'apartment.comofficial@gmail.com') {
        localStorage.setItem('isAdmin', 'false');
        navigate('/my-applications');
      } else {
        localStorage.setItem('isAdmin', 'true');
      }
    });

    const qLeads = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const unsubscribeLeads = onSnapshot(qLeads, (snapshot) => {
      const leadsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date()
        };
      });
      
      setLeads(prev => {
        if (prev.length > 0 && leadsData.length > prev.length) {
          setHasNewLeads(true);
        }
        return leadsData;
      });
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leads');
      setLoading(false);
    });

    const qAffiliates = query(collection(db, 'users'), where('role', '==', 'affiliate'));
    const unsubscribeAffiliates = onSnapshot(qAffiliates, (snapshot) => {
      const affiliateData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAffiliates(affiliateData);
    });

    const qAllMessages = query(collection(db, 'messages'), orderBy('timestamp', 'desc'));
    const unsubscribeChatUsers = onSnapshot(qAllMessages, (snapshot) => {
      const usersMap = new Map();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const otherId = data.senderId === 'admin' ? data.receiverId : data.senderId;
        
        if (otherId && otherId !== 'admin' && !usersMap.has(otherId)) {
          usersMap.set(otherId, {
            id: otherId,
            name: data.userName || 'Visitor',
            lastMessage: data.text,
            timestamp: data.timestamp?.toDate?.() || null
          });
        }
      });
      setChatUsers(Array.from(usersMap.values()));
    });

    const qLoginAttempts = query(collection(db, 'loginAttempts'), orderBy('timestamp', 'desc'));
    const unsubscribeLoginAttempts = onSnapshot(qLoginAttempts, (snapshot) => {
      const attempts = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate?.() || new Date()
        };
      });
      setLoginAttempts(attempts);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeLeads();
      unsubscribeAffiliates();
      unsubscribeLoginAttempts();
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('isAdmin');
      navigate('/admin/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await deleteDoc(doc(db, 'leads', id));
        if (selectedLead?.id === id) setSelectedLead(null);
      } catch (error) {
        console.error("Error deleting lead:", error);
      }
    }
  };

  const [isEditingLead, setIsEditingLead] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [isEditingAffiliate, setIsEditingAffiliate] = useState(false);
  const [editingAffiliate, setEditingAffiliate] = useState<any>(null);

  const handleEditLead = (e: React.MouseEvent, lead: any) => {
    e.stopPropagation();
    setEditingLead({ ...lead });
    setIsEditingLead(true);
  };

  const saveEditedLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const leadRef = doc(db, 'leads', editingLead.id);
      await setDoc(leadRef, {
        ...editingLead,
        updatedAt: serverTimestamp()
      }, { merge: true });
      setIsEditingLead(false);
      setEditingLead(null);
      alert('Lead updated successfully!');
    } catch (error) {
      console.error("Error updating lead:", error);
    }
  };

  const handleEditAffiliate = (affiliate: any) => {
    setEditingAffiliate({ ...affiliate });
    setIsEditingAffiliate(true);
  };

  const saveEditedAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Call backend to update Auth and Firestore
      const response = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingAffiliate.name,
          email: editingAffiliate.email,
          password: editingAffiliate.password,
          role: 'affiliate'
        })
      });

      if (!response.ok) throw new Error('Failed to update user');

      setIsEditingAffiliate(false);
      setEditingAffiliate(null);
      alert('User updated successfully!');
    } catch (error) {
      console.error("Error updating user:", error);
      alert('Error updating user. Please try again.');
    }
  };

  const [rejectionReason, setRejectionReason] = useState('');

  const handleUpdateStatus = async (leadId: string, status: string) => {
    try {
      const leadRef = doc(db, 'leads', leadId);
      await setDoc(leadRef, { 
        status, 
        adminReason: rejectionReason,
        updatedAt: serverTimestamp() 
      }, { merge: true });
      setSelectedLead(prev => prev?.id === leadId ? { ...prev, status, adminReason: rejectionReason } : prev);
      setRejectionReason('');
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const [selectedChatAffiliate, setSelectedChatAffiliate] = useState<any>(null);
  const [adminMessage, setAdminMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  const [adminAttachment, setAdminAttachment] = useState<string | null>(null);

  const handleSendMessage = async () => {
    if ((!adminMessage.trim() && !adminAttachment) || !selectedChatAffiliate) return;
    try {
      await addDoc(collection(db, 'messages'), {
        senderId: 'admin',
        receiverId: selectedChatAffiliate.id,
        text: adminMessage,
        attachment: adminAttachment,
        timestamp: serverTimestamp(),
        read: false
      });
      setAdminMessage('');
      setAdminAttachment(null);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleAdminAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdminAttachment(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!selectedChatAffiliate) return;
    const q = query(
      collection(db, 'messages'),
      where('senderId', 'in', [selectedChatAffiliate.id, 'admin']),
      where('receiverId', 'in', [selectedChatAffiliate.id, 'admin']),
      orderBy('timestamp', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [selectedChatAffiliate]);

  const handleAddAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const response = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newAffiliate,
          referralCode,
          role: 'affiliate'
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to create user');
      }

      setIsAddingAffiliate(false);
      setNewAffiliate({ name: '', email: '', password: '', affiliateLink: '' });
      alert('Affiliate user added successfully in both Auth and Firestore.');
    } catch (error: any) {
      console.error("Error adding affiliate:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleDeleteAffiliate = async (id: string, email: string) => {
    if (window.confirm(`Are you sure you want to delete ${email}?`)) {
      try {
        const response = await fetch('/api/admin/delete-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'Failed to delete user');
        }
        
        alert('User deleted successfully.');
      } catch (error: any) {
        console.error("Error deleting affiliate:", error);
        alert(`Error: ${error.message}`);
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedLeadIds.length} selected leads?`)) {
      try {
        await Promise.all(selectedLeadIds.map(id => deleteDoc(doc(db, 'leads', id))));
        setSelectedLeadIds([]);
      } catch (error) {
        console.error("Error in bulk delete:", error);
      }
    }
  };

  const toggleLeadSelection = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedLeadIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredLeads = leads.filter(lead => {
    const search = searchTerm.toLowerCase();
    const fullName = `${lead.firstName || ''} ${lead.lastName || ''}`.toLowerCase();
    const email = (lead.email || '').toLowerCase();
    const city = (lead.desiredCity || '').toLowerCase();
    const phone = (lead.phone || '').toLowerCase();
    
    const matchesSearch = fullName.includes(search) || 
           email.includes(search) || 
           city.includes(search) ||
           phone.includes(search);

    if (!matchesSearch) return false;

    if (sourceFilter !== 'ALL') {
      if (sourceFilter === 'DIRECT' && lead.referralCode) return false;
      if (sourceFilter !== 'DIRECT' && lead.referralCode !== sourceFilter) return false;
    }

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

  const allFilteredSelected = filteredLeads.length > 0 && filteredLeads.every(l => selectedLeadIds.includes(l.id));

  const toggleAllSelection = () => {
    const filteredIds = filteredLeads.map(l => l.id);
    if (allFilteredSelected) {
      setSelectedLeadIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedLeadIds(prev => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const getStats = () => {
    const today = new Date(new Date().setHours(0,0,0,0));
    return [
      { label: 'Total Leads', value: leads.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
      { label: 'Today', value: leads.filter(l => l.createdAt >= today).length, icon: Calendar, color: 'text-green-500', bg: 'bg-green-50' },
      { label: 'Users/Affiliates', value: affiliates.length, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50' },
      { label: 'Conversion', value: '12%', icon: TrendingUp, color: 'text-[#7ED321]', bg: 'bg-[#f2fbe9]' }
    ];
  };

  const tabs = ['Leads', 'Users', 'Messages', 'Live Chat', 'Settings'];

  return (
    <div className="min-h-screen bg-[#f8faf7] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 px-4 sm:px-8 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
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
              <span className="text-2xl sm:text-3xl font-black tracking-tighter text-[#0F2038] group-hover:text-[#7ED321] transition-colors leading-none">
                Rental Application
              </span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4 sm:gap-6">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-[#7ED321] transition-colors">
              <ExternalLink className="w-4 h-4" /> <span className="hidden xs:inline">Public View</span>
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="max-w-[1600px] mx-auto mt-4 overflow-x-auto no-scrollbar">
          <div className="flex gap-4 sm:gap-8 border-b border-slate-50 min-w-max">
            {tabs.map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-3 text-sm font-bold transition-all ${
                  activeTab === tab ? 'text-[#7ED321] border-b-2 border-[#7ED321]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-4 sm:p-8 space-y-8">
        
        {activeTab === 'Leads' ? (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {getStats().map((stat, i) => (
                <div key={i} className="bg-white p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-left gap-4">
                  <div>
                    <p className="text-[10px] sm:text-sm font-bold text-slate-400 mb-1 sm:mb-4 uppercase tracking-widest">{stat.label}</p>
                    <h3 className="text-xl sm:text-4xl font-black text-slate-900">{stat.value}</h3>
                  </div>
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.bg} ${stat.color} rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0`}>
                    <stat.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                </div>
              ))}
            </div>

            {/* Date Filter Bar */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 p-1.5 bg-white border border-slate-100 rounded-full w-fit shadow-sm overflow-x-auto no-scrollbar max-w-full">
                {['ALL', 'TODAY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setDateFilter(filter)}
                    className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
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

            {/* Filters */}
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
              <div className="flex-1 flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    type="text" 
                    placeholder="Search name, email, phone, city..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:border-[#7ED321] outline-none transition-all font-medium text-sm sm:text-base"
                  />
                </div>
                {hasNewLeads && (
                  <button 
                    onClick={() => setHasNewLeads(false)}
                    className="flex items-center gap-2 px-4 py-3 bg-[#7ED321] text-white rounded-2xl font-bold shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all text-xs animate-pulse whitespace-nowrap"
                  >
                    <RefreshCw className="w-4 h-4 animate-spin-slow" /> New Lead Arrived
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-3">
                <select className="px-3 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 outline-none text-xs sm:text-sm">
                  <option>All time</option>
                  <option>Today</option>
                </select>
                <select 
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="px-3 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 outline-none text-xs sm:text-sm"
                >
                  <option value="ALL">All Sources (All Users)</option>
                  <option value="DIRECT">Direct Submission</option>
                  {affiliates.map(a => <option key={a.id} value={a.referralCode}>Ref: {a.name}</option>)}
                </select>
                {selectedLeadIds.length > 0 && (
                  <button 
                    onClick={handleBulkDelete}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 border border-red-100 rounded-2xl font-bold hover:bg-red-100 text-xs sm:text-sm transition-all animate-in fade-in slide-in-from-right-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete ({selectedLeadIds.length})
                  </button>
                )}
                <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 text-xs sm:text-sm">
                  <Download className="w-4 h-4" /> CSV
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#fcfdfc] border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5 text-left">
                        <input 
                          type="checkbox" 
                          checked={allFilteredSelected}
                          onChange={toggleAllSelection}
                          className="w-5 h-5 rounded-lg border-slate-200 text-[#7ED321] focus:ring-[#7ED321]"
                        />
                      </th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Name</th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">City</th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Date</th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">User</th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Monthly Budget</th>
                      <th className="px-8 py-5 text-right text-sm font-black text-slate-400 uppercase tracking-widest">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {loading ? (
                      <tr>
                        <td colSpan={8} className="px-8 py-20 text-center text-slate-400 font-bold">Loading leads...</td>
                      </tr>
                    ) : filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-8 py-20 text-center text-slate-400 font-bold">No leads found.</td>
                      </tr>
                    ) : filteredLeads.map((lead) => (
                      <tr 
                        key={lead.id} 
                        onClick={() => setSelectedLead(lead)}
                        className={`hover:bg-[#f8faf7] transition-colors cursor-pointer ${selectedLeadIds.includes(lead.id) ? 'bg-[#f8faf7]' : ''}`}
                      >
                        <td className="px-8 py-6" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            checked={selectedLeadIds.includes(lead.id)}
                            onChange={(e) => toggleLeadSelection(e as any, lead.id)}
                            className="w-5 h-5 rounded-lg border-slate-200 text-[#7ED321] focus:ring-[#7ED321]"
                          />
                        </td>
                        <td className="px-8 py-6">
                          <p className="text-sm font-black text-slate-900 whitespace-nowrap">{lead.firstName} {lead.lastName}</p>
                          <p className="text-xs text-slate-400 font-medium">{lead.email}</p>
                        </td>
                        <td className="px-8 py-6 text-sm text-slate-600 font-bold whitespace-nowrap">
                          {lead.desiredCity}, {lead.desiredState}
                        </td>
                        <td className="px-8 py-6 text-sm text-slate-500 font-medium whitespace-nowrap">
                          {lead.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-8 py-6">
                          {lead.referralCode ? (
                            <div className="flex flex-col">
                              <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-[10px] font-black uppercase tracking-widest w-fit">
                                {affiliates.find(a => a.referralCode === lead.referralCode)?.name || lead.referralCode}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-300 text-[10px] font-black uppercase tracking-widest">Direct</span>
                          )}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <select 
                              value={lead.status || 'Pending'}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleUpdateStatus(lead.id, e.target.value);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-none outline-none cursor-pointer ${
                                lead.status === 'Approved' ? 'bg-[#f2fbe9] text-[#7ED321]' :
                                lead.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                                'bg-orange-50 text-orange-600'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Approved">Approved</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-black text-slate-900">{lead.budget}</td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={(e) => handleEditLead(e, lead)}
                              className="p-3 bg-slate-50 text-slate-300 hover:text-[#7ED321] hover:bg-[#f2fbe9] rounded-2xl transition-all"
                              title="Edit Lead"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => handleDelete(e, lead.id)}
                              className="p-3 bg-slate-50 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : activeTab === 'Users' ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-black text-slate-900">User Management</h2>
                <p className="text-slate-500 font-medium">Add and manage affiliate users who generate leads.</p>
              </div>
              <button 
                onClick={() => setIsAddingAffiliate(true)}
                className="px-6 py-3 bg-[#7ED321] text-white rounded-2xl font-black shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all flex items-center gap-2"
              >
                <Users className="w-5 h-5" /> Add User
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {affiliates.map(affiliate => {
                const leadCount = leads.filter(l => l.referralCode === affiliate.referralCode).length;
                return (
                  <div key={affiliate.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 group hover:border-[#7ED321]/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-[#f2fbe9] rounded-2xl flex items-center justify-center font-black text-[#7ED321] text-xl">
                        {affiliate.name[0]}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900">{affiliate.name}</h3>
                        <p className="text-sm text-slate-400">{affiliate.email}</p>
                      </div>
                      <div className="ml-auto flex gap-1">
                        <button 
                          onClick={() => handleEditAffiliate(affiliate)}
                          className="p-2 text-slate-300 hover:text-[#7ED321] hover:bg-[#f2fbe9] rounded-xl transition-all"
                          title="Edit User"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => {
                            const link = `${settings.appLink}/?ref=${affiliate.referralCode}`;
                            navigator.clipboard.writeText(link);
                            alert('Affiliate link copied!');
                          }}
                          className="p-2 text-slate-300 hover:text-[#7ED321] hover:bg-[#f2fbe9] rounded-xl transition-all"
                          title="Copy Affiliate Link"
                        >
                          <Copy className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => {
                            const link = `${settings.appLink}/dashboard`;
                            navigator.clipboard.writeText(link);
                            alert('User Panel link copied!');
                          }}
                          className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                          title="Copy User Panel Link"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteAffiliate(affiliate.id, affiliate.email)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          title="Delete Account"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email</p>
                          <p className="text-xs font-bold text-slate-600 truncate">{affiliate.email}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Password</p>
                          <p className="text-xs font-bold text-slate-600 truncate">{affiliate.password}</p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Affiliate Link</p>
                        <code className="text-xs text-[#7ED321] font-bold truncate block">
                          {settings.appLink}/apply?ref={affiliate.referralCode}
                        </code>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">User Panel (Dashboard)</p>
                        <code className="text-xs text-blue-500 font-bold truncate block">
                          {settings.appLink}/dashboard
                        </code>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-[#f2fbe9]/50 rounded-2xl border border-[#7ED321]/10 text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Leads</p>
                          <p className="text-2xl font-black text-[#7ED321]">{leadCount}</p>
                        </div>
                        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/10 text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Link Clicks</p>
                          <p className="text-2xl font-black text-blue-500">{affiliate.clicks || 0}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Affiliate Modal */}
            <AnimatePresence>
              {isAddingAffiliate && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsAddingAffiliate(false)}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[70]"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl z-[80] p-10"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-2xl font-black text-slate-900">Add Affiliate User</h3>
                      <button onClick={() => setIsAddingAffiliate(false)} className="text-slate-400 hover:text-slate-900">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    <form onSubmit={handleAddAffiliate} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Full Name</label>
                        <input required type="text" value={newAffiliate.name} onChange={e => setNewAffiliate(p => ({ ...p, name: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321]" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Email</label>
                        <input required type="email" value={newAffiliate.email} onChange={e => setNewAffiliate(p => ({ ...p, email: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321]" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Password</label>
                        <input required type="text" value={newAffiliate.password} onChange={e => setNewAffiliate(p => ({ ...p, password: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321]" />
                      </div>
                      <button type="submit" className="w-full py-4 bg-[#7ED321] text-white rounded-2xl font-black shadow-xl shadow-[#7ED321]/20">Create User Account</button>
                    </form>
                  </motion.div>
                </>
              )}

              {isEditingAffiliate && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsEditingAffiliate(false)}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[70]"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl z-[80] p-10"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-2xl font-black text-slate-900">Edit User</h3>
                      <button onClick={() => setIsEditingAffiliate(false)} className="text-slate-400 hover:text-slate-900">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    <form onSubmit={saveEditedAffiliate} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Full Name</label>
                        <input required type="text" value={editingAffiliate.name} onChange={e => setEditingAffiliate(p => ({ ...p, name: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321]" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Email (Read-only)</label>
                        <input readOnly type="email" value={editingAffiliate.email} className="w-full px-5 py-3.5 bg-slate-100 border border-slate-100 rounded-2xl outline-none text-slate-500 cursor-not-allowed" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">Password</label>
                        <input required type="text" value={editingAffiliate.password} onChange={e => setEditingAffiliate(p => ({ ...p, password: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321]" />
                      </div>
                      <button type="submit" className="w-full py-4 bg-[#7ED321] text-white rounded-2xl font-black shadow-xl shadow-[#7ED321]/20">Save Changes</button>
                    </form>
                  </motion.div>
                </>
              )}

              {isEditingLead && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsEditingLead(false)}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[70]"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl z-[80] p-10 max-h-[90vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-2xl font-black text-slate-900">Edit Lead</h3>
                      <button onClick={() => setIsEditingLead(false)} className="text-slate-400 hover:text-slate-900">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    <form onSubmit={saveEditedLead} className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">First Name</label>
                          <input required type="text" value={editingLead.firstName} onChange={e => setEditingLead(p => ({ ...p, firstName: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Last Name</label>
                          <input required type="text" value={editingLead.lastName} onChange={e => setEditingLead(p => ({ ...p, lastName: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Email</label>
                          <input required type="email" value={editingLead.email} onChange={e => setEditingLead(p => ({ ...p, email: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Phone</label>
                          <input required type="tel" value={editingLead.phone} onChange={e => setEditingLead(p => ({ ...p, phone: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">City</label>
                          <input required type="text" value={editingLead.desiredCity} onChange={e => setEditingLead(p => ({ ...p, desiredCity: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">State</label>
                          <input required type="text" value={editingLead.desiredState} onChange={e => setEditingLead(p => ({ ...p, desiredState: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Budget</label>
                          <input required type="text" value={editingLead.budget} onChange={e => setEditingLead(p => ({ ...p, budget: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                        <div>
                          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Property Type</label>
                          <input required type="text" value={editingLead.propertyType} onChange={e => setEditingLead(p => ({ ...p, propertyType: e.target.value }))} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold" />
                        </div>
                      </div>
                      <button type="submit" className="w-full py-4 bg-[#7ED321] text-white rounded-2xl font-black shadow-xl shadow-[#7ED321]/20">Save Lead Changes</button>
                    </form>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        ) : activeTab === 'Messages' || activeTab === 'Live Chat' ? (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-black text-slate-900">{activeTab === 'Messages' ? 'User Chat' : 'Live Customer Support'}</h2>
              <p className="text-slate-500 font-medium">
                {activeTab === 'Messages' 
                  ? 'Communicate with your affiliate partners and users.' 
                  : 'Manage real-time support requests from website visitors.'}
              </p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden h-[700px] flex">
              <div className="w-80 border-r border-slate-50 bg-[#fcfdfc] p-6 space-y-4 overflow-y-auto">
                <h3 className="text-lg font-black text-slate-900 mb-6">Chats</h3>
                  <div className="space-y-2">
                    {chatUsers.filter(u => {
                      const isAffiliate = affiliates.some(a => a.id === u.id);
                      return activeTab === 'Messages' ? isAffiliate : !isAffiliate;
                    }).length === 0 ? (
                      <div className="py-10 text-center text-slate-400 font-medium italic">No active {activeTab === 'Messages' ? 'user' : 'visitor'} chats found.</div>
                    ) : chatUsers.filter(u => {
                      const isAffiliate = affiliates.some(a => a.id === u.id);
                      return activeTab === 'Messages' ? isAffiliate : !isAffiliate;
                    }).map(chatUser => {
                      const affiliate = affiliates.find(a => a.id === chatUser.id);
                      return (
                        <div 
                          key={chatUser.id} 
                          onClick={() => setSelectedChatAffiliate({ ...chatUser, name: affiliate?.name || chatUser.name })}
                          className={`p-4 rounded-2xl border cursor-pointer transition-all group ${
                            selectedChatAffiliate?.id === chatUser.id ? 'bg-[#f2fbe9] border-[#7ED321]/30' : 'bg-white border-slate-100 hover:border-[#7ED321]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border ${
                              selectedChatAffiliate?.id === chatUser.id ? 'bg-white text-[#7ED321] border-white' : 'bg-slate-50 text-[#7ED321] border-slate-100'
                            }`}>
                              {(affiliate?.name || chatUser.name)[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`font-black truncate ${selectedChatAffiliate?.id === chatUser.id ? 'text-[#7ED321]' : 'text-slate-900'}`}>
                                {affiliate?.name || chatUser.name}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate font-bold uppercase tracking-widest">
                                {affiliate ? 'Affiliate' : 'Visitor'}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
              </div>
            <div className="flex-1 flex flex-col">
              {selectedChatAffiliate ? (
                <>
                  <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#f2fbe9] flex items-center justify-center font-black text-[#7ED321]">
                        {selectedChatAffiliate.name[0]}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900">{selectedChatAffiliate.name}</h3>
                        <p className="text-xs text-[#7ED321] font-bold uppercase tracking-widest">Chatting with Affiliate</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 p-8 bg-[#fcfdfc] overflow-y-auto space-y-4">
                    {messages
                      .filter(m => (m.senderId === selectedChatAffiliate.id && m.receiverId === 'admin') || (m.senderId === 'admin' && m.receiverId === selectedChatAffiliate.id))
                      .sort((a, b) => (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0))
                      .map(msg => (
                        <div key={msg.id} className={`flex ${msg.senderId === 'admin' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`p-4 rounded-2xl max-w-[70%] shadow-sm ${
                            msg.senderId === 'admin' ? 'bg-[#7ED321] text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                          }`}>
                            <p className="text-sm font-medium">{msg.text}</p>
                            {msg.attachment && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-black/5">
                                <img src={msg.attachment} className="max-w-full h-auto" />
                              </div>
                            )}
                            <p className={`text-[10px] mt-2 font-bold ${msg.senderId === 'admin' ? 'text-white/60' : 'text-slate-300'}`}>
                              {msg.timestamp?.toDate?.() ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                  <div className="p-6 bg-white border-t border-slate-50">
                    {adminAttachment && (
                      <div className="mb-4 relative w-20 h-20 rounded-xl overflow-hidden border-2 border-[#7ED321]">
                        <img src={adminAttachment} className="w-full h-full object-cover" />
                        <button onClick={() => setAdminAttachment(null)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage();
                      }}
                      className="flex gap-4"
                    >
                      <label className="flex items-center justify-center w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors shrink-0">
                        <input type="file" accept="image/*" onChange={handleAdminAttachment} className="hidden" />
                        <LinkIcon className="w-6 h-6 text-slate-400" />
                      </label>
                      <div className="relative flex-grow">
                        <input 
                          type="text" 
                          value={adminMessage}
                          onChange={e => setAdminMessage(e.target.value)}
                          placeholder="Type your message..." 
                          className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] transition-all font-medium"
                        />
                        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#7ED321] text-white px-6 py-2.5 rounded-xl font-black hover:bg-[#6fba1d] transition-all flex items-center gap-2 text-xs uppercase tracking-widest shadow-lg shadow-[#7ED321]/20">
                          <Send className="w-4 h-4" /> Send
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <MessageSquare className="w-10 h-10 text-slate-200" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">Select a user to chat</h3>
                  <p className="text-slate-500 font-medium">Click on any affiliate from the left sidebar to start a conversation.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        ) : activeTab === 'Settings' ? (
          <div className="max-w-4xl space-y-8">
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm space-y-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black text-slate-900">Application Settings</h2>
                  <p className="text-slate-500 font-medium">Configure global settings and app information.</p>
                </div>
                <button 
                  onClick={saveSettings}
                  className="px-8 py-3 bg-[#7ED321] text-white rounded-2xl font-black shadow-lg shadow-[#7ED321]/20 hover:scale-105 transition-all flex items-center gap-2"
                >
                  Save Changes
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-slate-800">General Configuration</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Main App URL (For Affiliate Links)</label>
                      <input 
                        type="url" 
                        value={settings.appLink}
                        onChange={e => setSettings(p => ({ ...p, appLink: e.target.value }))}
                        placeholder="https://your-app.run.app"
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-bold text-slate-600"
                      />
                      <p className="mt-2 text-[10px] text-slate-400 font-bold ml-4">This URL will be used to generate referral links and dashboard links.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-lg font-black text-slate-800">Admin Account</h3>
                  <div className="space-y-4">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Logged in as</p>
                      <p className="font-black text-slate-700">{auth.currentUser?.email}</p>
                    </div>
                    <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                      <p className="text-sm font-medium text-blue-700">Platform Version: 2.5.0-stable</p>
                      <p className="text-xs text-blue-500 mt-1">All systems operational and secure.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Admin Login Logs</h2>
              <p className="text-slate-500 font-medium">Recent administrative access attempts.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-slate-100">
                    <th className="pb-4 text-xs font-black uppercase tracking-widest text-slate-400">Timestamp</th>
                    <th className="pb-4 text-xs font-black uppercase tracking-widest text-slate-400">Email</th>
                    <th className="pb-4 text-xs font-black uppercase tracking-widest text-slate-400">Status</th>
                    <th className="pb-4 text-xs font-black uppercase tracking-widest text-slate-400">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loginAttempts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-20 text-center text-slate-400 font-medium italic">
                        No failed login attempts recorded yet.
                      </td>
                    </tr>
                  ) : loginAttempts.map(attempt => (
                    <tr key={attempt.id}>
                      <td className="py-4 text-sm font-bold text-slate-600">{attempt.timestamp.toLocaleString()}</td>
                      <td className="py-4 text-sm font-black text-slate-900">{attempt.email}</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${attempt.status === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                          {attempt.status}
                        </span>
                      </td>
                      <td className="py-4 text-sm font-medium text-slate-400">{attempt.ip || 'Unknown'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[50]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 h-screen w-full max-w-2xl bg-white shadow-2xl z-[60] overflow-y-auto"
            >
              <div className="p-10 space-y-12">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black text-slate-900">{selectedLead.firstName} {selectedLead.lastName}</h2>
                  <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 px-5 py-2.5 border border-[#7ED321] text-[#7ED321] font-black rounded-xl hover:bg-[#7ED321] hover:text-white transition-all">
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                    <button onClick={() => setSelectedLead(null)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                      <X className="w-8 h-8" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-12 bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Client Name</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-black text-slate-800">{selectedLead.firstName} {selectedLead.lastName}</p>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(`${selectedLead.firstName} ${selectedLead.lastName}`);
                          alert('Name copied!');
                        }}
                        className="p-1.5 text-slate-400 hover:text-[#7ED321] transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Phone Number</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-black text-slate-800">{selectedLead.phone}</p>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(selectedLead.phone);
                          alert('Phone copied!');
                        }}
                        className="p-1.5 text-slate-400 hover:text-[#7ED321] transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Email Address</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-black text-slate-800">{selectedLead.email}</p>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(selectedLead.email);
                          alert('Email copied!');
                        }}
                        className="p-1.5 text-slate-400 hover:text-[#7ED321] transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Owner Name</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-black text-slate-800">
                        {affiliates.find(a => a.referralCode === selectedLead.referralCode)?.name || 'Direct'}
                      </p>
                      <button 
                        onClick={() => {
                          const name = affiliates.find(a => a.referralCode === selectedLead.referralCode)?.name || 'Direct';
                          navigator.clipboard.writeText(name);
                          alert('Owner name copied!');
                        }}
                        className="p-1.5 text-slate-400 hover:text-[#7ED321] transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {selectedLead.screenshot && (
                  <div className="space-y-4">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Lead Screenshot</p>
                    <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-lg">
                      <img src={selectedLead.screenshot} alt="Lead Screenshot" className="w-full h-auto" />
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest ml-4">Internal Admin Note / Reason (Visible to user)</p>
                  <textarea 
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for approval or rejection..."
                    className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] transition-all font-bold min-h-[100px] text-sm"
                  />
                </div>

                <div className="space-y-6">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Change Status</p>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={() => handleUpdateStatus(selectedLead.id, 'Pending')}
                      className={`flex-1 py-5 rounded-2xl font-black transition-all ${
                        (!selectedLead.status || selectedLead.status === 'Pending') ? 'bg-orange-500 text-white shadow-xl shadow-orange-200' : 'bg-slate-50 text-slate-400 hover:bg-orange-50 hover:text-orange-600'
                      }`}
                    >
                      Set Pending
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(selectedLead.id, 'Approved')}
                      className={`flex-1 py-5 rounded-2xl font-black transition-all ${
                        selectedLead.status === 'Approved' ? 'bg-[#7ED321] text-white shadow-xl shadow-green-200' : 'bg-slate-50 text-slate-400 hover:bg-green-50 hover:text-[#7ED321]'
                      }`}
                    >
                      Approve Lead
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(selectedLead.id, 'Rejected')}
                      className={`flex-1 py-5 rounded-2xl font-black transition-all ${
                        selectedLead.status === 'Rejected' ? 'bg-red-500 text-white shadow-xl shadow-red-200' : 'bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-600'
                      }`}
                    >
                      Reject Lead
                    </button>
                  </div>
                </div>

                <div className="space-y-8 pt-12 border-t border-slate-100">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-l-4 border-[#7ED321] pl-3">Property Summary</h3>
                  <div className="bg-slate-900 rounded-[2rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6">
                      <button 
                        onClick={() => {
                          const summary = `${selectedLead.bedBath || '1 Bed 1 Bath'} ${selectedLead.propertyType}\n${selectedLead.budget || '$568'}/month\nProperty for rent\n${selectedLead.desiredCity || '352 Townsite Promenade, Camarillo'}\n${getSqFt(selectedLead.bedBath || '1 Bed 1 Bath')}\nDog and Cat Friendly`;
                          navigator.clipboard.writeText(summary);
                          alert('Summary copied!');
                        }}
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all"
                      >
                        <Copy className="w-5 h-5 text-white" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <p className="text-2xl font-black">{selectedLead.bedBath || '1 Bed 1 Bath'} {selectedLead.propertyType}</p>
                      <p className="text-4xl font-black text-[#7ED321]">{selectedLead.budget || '$568'}/month</p>
                      <p className="text-xl font-bold text-slate-400 uppercase tracking-widest">Property for rent</p>
                      <p className="text-xl font-medium text-slate-300">{selectedLead.desiredCity || '352 Townsite Promenade, Camarillo'}</p>
                      <p className="text-xl font-bold text-white">{getSqFt(selectedLead.bedBath || '1 Bed 1 Bath')}</p>
                      <p className="text-lg font-medium text-slate-400 flex items-center gap-2">
                        <span className="text-[#7ED321]">🐾</span> Dog and Cat Friendly
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-l-4 border-[#7ED321] pl-3">Residency Status</h3>
                  <div className="space-y-4">
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Current Address</p>
                      <p className="text-xl font-black text-slate-800 leading-relaxed">
                        {selectedLead.currentAddress || `${selectedLead.streetAddress}, ${selectedLead.city}, ${selectedLead.state} ${selectedLead.zipCode}`}
                      </p>
                    </div>
                    <div className="bg-[#f2fbe9] p-6 rounded-2xl border border-[#7ED321]/10 shadow-sm">
                      <p className="text-xs font-bold text-[#7ED321] uppercase tracking-widest mb-1">Targeting Location: {selectedLead.desiredAddress || 'Anywhere'}</p>
                      <p className="text-2xl font-black text-slate-900 leading-relaxed">
                        {selectedLead.desiredCity}, {selectedLead.desiredState} {selectedLead.desiredZip}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-l-4 border-[#7ED321] pl-3">Employment & Financial Profile</h3>
                  <div className="grid grid-cols-2 gap-8 bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Current Occupation</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.occupation || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Annual Gross Income</p>
                      <p className="text-xl font-black text-[#7ED321]">{selectedLead.annualIncome ? `$${Number(selectedLead.annualIncome).toLocaleString()}` : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Estimated Credit Score</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.creditScore || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Target Move-in Date</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.moveInDate || 'Flexible'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Monthly Budget</p>
                      <p className="text-xl font-black text-[#7ED321]">{selectedLead.budget || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Desired Lease</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.leaseDuration || '12 months'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-8 pt-12 border-t border-slate-100">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-l-4 border-[#7ED321] pl-3">Property Specifications</h3>
                  <div className="grid grid-cols-2 gap-8 bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Property Type</p>
                      <p className="text-lg font-black text-slate-800 capitalize">{selectedLead.propertyType}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Layout Preferences</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.bedrooms}BR / {selectedLead.bathrooms}BA</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Furnishing Level</p>
                      <p className="text-lg font-black text-slate-800">{selectedLead.furnished}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {selectedLead.pets && <span className="px-3 py-1.5 bg-blue-50 text-blue-500 rounded-xl text-xs font-black uppercase tracking-wider">🐾 Pets Allowed</span>}
                      {selectedLead.parking && <span className="px-3 py-1.5 bg-amber-50 text-amber-500 rounded-xl text-xs font-black uppercase tracking-wider">🚗 Parking Needed</span>}
                    </div>
                  </div>
                </div>

                <div className="space-y-8 pt-12 border-t border-slate-100">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-l-4 border-red-400 pl-3">Security & Compliance</h3>
                  <div className="grid grid-cols-2 gap-8 bg-red-50/20 p-8 rounded-3xl border border-red-50">
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Eviction History</p>
                      <p className={`text-lg font-black uppercase tracking-widest ${selectedLead.evictionHistory === 'yes' ? 'text-red-500' : 'text-[#7ED321]'}`}>
                        {selectedLead.evictionHistory === 'yes' ? 'Record Found' : 'Clear'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-400 mb-1">Criminal History</p>
                      <p className={`text-lg font-black uppercase tracking-widest ${selectedLead.criminalHistory === 'yes' ? 'text-red-500' : 'text-[#7ED321]'}`}>
                        {selectedLead.criminalHistory === 'yes' ? 'Record Found' : 'Clear'}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedLead.additionalInfo && (
                  <div className="space-y-4 pt-12 border-t border-slate-100">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Additional Info</h3>
                    <p className="text-slate-600 font-medium leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      {selectedLead.additionalInfo}
                    </p>
                  </div>
                )}

                <div className="space-y-4 pt-12 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Application Status</h3>
                  <div className="flex flex-col gap-4">
                    {selectedLead.screenshot && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Application Documentation</label>
                        <div className="rounded-2xl overflow-hidden border border-slate-100">
                          <img 
                            src={selectedLead.screenshot} 
                            alt="Application Documentation" 
                            className="w-full h-auto cursor-zoom-in"
                            onClick={() => window.open(selectedLead.screenshot, '_blank')}
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-4">
                      <div className={`inline-flex px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest ${
                        selectedLead.status === 'Approved' ? 'bg-green-50 text-green-600' :
                        selectedLead.status === 'Rejected' ? 'bg-red-50 text-red-600' :
                        'bg-orange-50 text-orange-600'
                      }`}>
                        {selectedLead.status || 'Pending'}
                      </div>
                      <button 
                        onClick={() => setSelectedLead(null)}
                        className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all flex-1"
                      >
                        Close Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
