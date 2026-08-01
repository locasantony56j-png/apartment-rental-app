import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, User, ArrowRight, Home, Mail, Key } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';

export default function AdminLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | React.ReactNode>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginMethod, setLoginMethod] = useState<'email'>('email');
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Check user role in Firestore
        let userData: UserProfile | undefined;
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (userDoc.exists()) {
          userData = userDoc.data() as UserProfile;
        } else {
          // Try searching by email
          const userEmail = user.email?.toLowerCase();
          const q = query(collection(db, 'users'), where('email', '==', userEmail));
          const snap = await getDocs(q);
          if (!snap.empty) {
            userData = snap.docs[0].data() as UserProfile;
            await setDoc(doc(db, 'users', user.uid), { ...userData, uid: user.uid }, { merge: true });
          }
        }

        const normalizedEmail = user.email?.toLowerCase();
        if (normalizedEmail === 'locasantony56j@gmail.com' || normalizedEmail === 'apartment.comofficial@gmail.com' || userData?.role === 'admin') {
          localStorage.setItem('isAdmin', 'true');
          navigate('/admin');
        } else if (userData?.role === 'affiliate') {
          localStorage.setItem('isAdmin', 'false');
          navigate('/dashboard');
        } else {
          localStorage.setItem('isAdmin', 'false');
          navigate('/my-applications');
        }
      }
    });
    return () => unsubscribe();
  }, [navigate]);


  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const loginEmail = email.trim().toLowerCase();
    const loginPassword = password; // Don't trim password

    if (!loginEmail || !loginPassword) return;

    setIsLoading(true);
    setError('');
    
    try {
      // Special check for the specific admin credentials provided by the user
      if (loginEmail === 'locasantony56j@gmail.com' && loginPassword === 'Nahid123456') {
        try {
          // Force sync this specific admin account via backend before signing in
          const syncRes = await fetch('/api/admin/create-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: loginEmail,
              password: loginPassword,
              name: 'Super Admin',
              role: 'admin'
            })
          });
          
          if (!syncRes.ok) {
            let errorMessage = '';
            try {
              const errorData = await syncRes.json();
              errorMessage = errorData.error || '';
              console.error("Admin sync failed:", errorData);
            } catch (e) {
              errorMessage = await syncRes.text();
              console.error("Admin sync failed (non-json):", errorMessage);
            }
            
            if (errorMessage.includes('identitytoolkit.googleapis.com') || errorMessage.includes('403')) {
              setError(
                <div className="space-y-3 text-left p-2">
                  <p className="font-bold text-red-600 flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Action Required: Authentication API Disabled
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    The "Identity Toolkit API" is not enabled for project <b>15332223291</b>. This is required for logins to work.
                  </p>
                  <a 
                    href="https://console.developers.google.com/apis/api/identitytoolkit.googleapis.com/overview?project=15332223291"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-2 bg-red-600 text-white text-center rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-red-700 transition-colors"
                  >
                    Enable Identity Toolkit API
                  </a>
                </div>
              );
              setIsLoading(false);
              return;
            }
          }
        } catch (syncErr) {
          console.error("Admin sync network error:", syncErr);
        }
      }

      // 1. Try normal Firebase Auth first
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch (err: any) {
      console.error("Email Login error:", err);
      
      if (err.code === 'auth/operation-not-allowed') {
        setError(
          <div className="space-y-3 text-left p-2">
            <p className="font-bold text-red-600 flex items-center gap-2">
              <Key className="w-4 h-4" />
              Action Required: Login Method Disabled
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Email/Password login is not enabled in your Firebase Console. Please enable it to continue.
            </p>
            <a 
              href="https://console.firebase.google.com/project/helpful-sequencer-jdw25/authentication/providers"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2 bg-orange-600 text-white text-center rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-orange-700 transition-colors"
            >
              Enable Email/Password Login
            </a>
          </div>
        );
        setIsLoading(false);
        return;
      }
      
      // 2. If fails, check if this is a managed user in Firestore
      try {
        const response = await fetch('/api/auth/verify-managed-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword })
        });

        if (response.ok) {
          const { userData } = await response.json();
          // Found a match in managed users! Create Auth user lazily
          try {
            const userCred = await createUserWithEmailAndPassword(auth, loginEmail, loginPassword);
            const userDocRef = doc(db, 'users', userCred.user.uid);
            await setDoc(userDocRef, { ...userData, uid: userCred.user.uid }, { merge: true });
          } catch (createErr: any) {
            if (createErr.code === 'auth/email-already-in-use') {
              // Password out of sync in Auth. Force sync via backend and try again
              try {
                const syncRes = await fetch('/api/admin/create-user', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: loginEmail, password: loginPassword, name: userData.name, role: userData.role })
                });
                if (syncRes.ok) {
                  await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
                } else {
                  let errorMessage = '';
                  try {
                    const errorData = await syncRes.json();
                    errorMessage = errorData.error || '';
                  } catch (e) {
                    errorMessage = await syncRes.text();
                  }
                  
                  if (errorMessage.includes('identitytoolkit.googleapis.com') || errorMessage.includes('403')) {
                    setError(
                      <div className="space-y-2 text-left">
                        <p className="font-bold text-red-600">Action Required: Identity Toolkit API is disabled.</p>
                        <p className="text-xs">Please enable the "Identity Toolkit API" in your Google Cloud Console for project 15332223291.</p>
                      </div>
                    );
                  } else {
                    setError('Invalid email or password.');
                  }
                }
              } catch (syncErr) {
                setError('Invalid email or password.');
              }
            } else if (createErr.code === 'auth/operation-not-allowed') {
              setError(
                <div className="space-y-2 text-left">
                  <p className="font-bold text-red-600">Action Required: Email/Password login is disabled.</p>
                  <p className="text-xs">Please enable "Email/Password" in your Firebase Authentication settings.</p>
                </div>
              );
            } else {
              setError('Login failed. Please try again.');
            }
          }
        } else {
          // Final attempt for the super admin if verify-managed-user failed
          if (loginEmail === 'locasantony56j@gmail.com' && loginPassword === 'Nahid123456') {
             try {
                const syncRes = await fetch('/api/admin/create-user', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: loginEmail, password: loginPassword, name: 'Super Admin', role: 'admin' })
                });
                if (syncRes.ok) {
                  await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
                  return;
                } else {
                  let errorMessage = '';
                  try {
                    const errorData = await syncRes.json();
                    errorMessage = errorData.error || '';
                  } catch (e) {
                    errorMessage = await syncRes.text();
                  }

                  if (errorMessage.includes('identitytoolkit.googleapis.com') || errorMessage.includes('403')) {
                    setError(
                      <div className="space-y-2 text-left">
                        <p className="font-bold text-red-600">Action Required: Identity Toolkit API is disabled.</p>
                        <p className="text-xs">Please enable the "Identity Toolkit API" in your Google Cloud Console for project 15332223291.</p>
                      </div>
                    );
                  } else {
                    setError('Invalid email or password.');
                  }
                }
              } catch (finalErr) {
                setError('Invalid email or password.');
              }
          } else {
            const errorData = await response.json().catch(() => ({}));
            if (errorData.isPermissionError) {
              if (errorData.error?.includes('SERVICE_DISABLED') || errorData.error?.includes('Cloud Firestore API has not been used')) {
                setError(
                  <div className="space-y-3 text-left p-2">
                    <p className="font-bold text-red-600 flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Action Required: Database API Disabled
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      The "Cloud Firestore API" is disabled for project <b>15332223291</b>. This is needed for saving data.
                    </p>
                    <a 
                      href="https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=15332223291"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-2 bg-red-600 text-white text-center rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-red-700 transition-colors"
                    >
                      Enable Cloud Firestore API
                    </a>
                  </div>
                );
              } else {
                setError('Firestore Permission Denied. Please check your Firestore security rules or database setup.');
              }
            } else {
              setError('Invalid email or password.');
            }
          }
        }
      } catch (checkErr: any) {
        console.error("Managed user check failed:", checkErr);
        setError('Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f9f2] flex flex-col items-center justify-center p-4">
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-[#7ED321] transition-colors font-black text-xs uppercase tracking-widest">
        <Home className="w-4 h-4" />
        Back to Site
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[3rem] p-12 shadow-2xl shadow-slate-200/50 border border-white"
      >
        <div className="flex flex-col items-center text-center mb-12">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl shadow-slate-200/50 relative overflow-hidden mb-8 ring-4 ring-white border border-slate-100">
            <img 
              src="/logo.png" 
              alt="Rental Application Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-4xl font-black text-[#0F2038] mb-2 leading-none tracking-tighter">Portal Login</h1>
          <p className="text-slate-400 font-black mt-4 uppercase tracking-[0.2em] text-[10px]">Secure access for users & management</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-6 rounded-[2rem] bg-red-50/50 border border-red-100 flex flex-col gap-4 text-center"
          >
            <span className="text-red-600 text-sm font-black tracking-tight leading-tight">
              {error}
            </span>
          </motion.div>
        )}

        <div className="space-y-6">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none focus:border-[#7ED321] transition-all font-bold"
                  placeholder="Enter email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Password</label>
              <div className="relative">
                <Key className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none focus:border-[#7ED321] transition-all font-bold"
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-6 bg-[#7ED321] hover:bg-[#6ab31b] disabled:bg-slate-100 text-white font-black rounded-3xl transition-all flex items-center justify-center gap-4 shadow-lg shadow-[#7ED321]/30 group mt-4"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
          <p className="text-center text-slate-300 text-[10px] font-black uppercase tracking-[0.2em]">
            Rental Application
          </p>
        </div>
      </motion.div>
    </div>
  );
}
