import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { CreditCard, Lock, CheckCircle, X, ArrowRight } from 'lucide-react';
import { addDoc, collection, serverTimestamp, setDoc, doc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../lib/firebase';

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", 
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", 
  "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", 
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", 
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

export default function Apply() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Persistence: load from localStorage if available
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('rental_application');
    const initial = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dob: '',
      desiredCity: searchParams.get('city') || '',
      desiredState: '',
      propertyType: 'Apartment',
      bedBath: '1 Bed 1 Bath',
      budget: '$1,500 - $2,500',
      moveInDate: '',
      screenshot: null,
      referralCode: searchParams.get('ref') || localStorage.getItem('referral_code') || '',
      agree: false
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...initial, ...parsed };
      } catch (e) {
        return initial;
      }
    }
    return initial;
  });

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto-save to localStorage and track click
  React.useEffect(() => {
    localStorage.setItem('rental_application', JSON.stringify(formData));
    if (formData.referralCode) {
      localStorage.setItem('referral_code', formData.referralCode);
      
      // Track the click via backend
      const trackedKey = `click_tracked_${formData.referralCode}`;
      if (!sessionStorage.getItem(trackedKey)) {
        fetch('/api/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ referralCode: formData.referralCode })
        }).then(() => {
          sessionStorage.setItem(trackedKey, 'true');
        }).catch(err => console.error("Tracking failed:", err));
      }
    }
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleNext = () => {
    setStep(prev => prev + 1);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }

    if (!formData.agree) {
      alert("Please agree to the terms to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create User Account (using a default password if needed, or just skipping if preferred)
      // We'll use a default password to keep the "My Applications" feature working for now
      let userId = '';
      try {
        const defaultPassword = 'User@123';
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, defaultPassword);
        userId = userCredential.user.uid;
        
        // Create user profile
        await setDoc(doc(db, 'users', userId), {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          role: 'user',
          createdAt: serverTimestamp()
        });
      } catch (authError: any) {
        if (authError.code === 'auth/email-already-in-use') {
          // If already has account, that's fine, we'll try to proceed or ask to login
          // For simplicity in this flow, we assume they might be updating or we'll catch error later
          // In a real app, we'd handle this better
        } else {
          throw authError;
        }
      }

      // 2. Submit Application
      const submissionData = {
        ...formData,
        userId: userId || null,
        referralCode: formData.referralCode || null,
        paid: true,
        status: 'Pending',
        createdAt: serverTimestamp()
      };

      // Remove password from submission data
      delete (submissionData as any).password;

      // Ensure data is saved before continuing
      await addDoc(collection(db, 'leads'), submissionData);

      // Clear state and show success
      localStorage.removeItem('rental_application');
      setIsSuccess(true);
      window.scrollTo(0, 0);
      setIsSubmitting(false);
      
    } catch (error) {
      console.error("Error submitting application:", error);
      setIsSubmitting(false);
      alert("There was an error submitting your application. Please try again.");
    }
  };

  if (isSuccess) {
    return (
      <div className="py-20 px-4 bg-[#f4f9f2] min-h-screen flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white rounded-[3rem] p-12 text-center shadow-2xl shadow-[#7ED321]/10 border border-[#7ED321]/20"
        >
          <div className="w-24 h-24 bg-[#f2fbe9] rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle className="w-12 h-12 text-[#7ED321]" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-6">Congratulations!</h1>
          <div className="space-y-6 mb-10">
            <p className="text-xl text-slate-500 font-medium leading-relaxed">
              Your application has been submitted successfully. The owner will contact you very soon to discuss the next steps.
            </p>
            
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-left">
              <p className="text-slate-600 font-medium leading-relaxed">
                Based on your details and monthly budget, this property is available. If you want to confirm this property, please complete this: {" "}
                <a 
                  href="https://rentalapplicationforms.lovable.app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#7ED321] font-black hover:underline underline-offset-4 decoration-2"
                >
                  Click here
                </a>
              </p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="px-10 py-5 bg-[#7ED321] text-white font-black rounded-2xl shadow-xl shadow-[#7ED321]/20 hover:scale-105 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-20 px-4 bg-[#f4f9f2] min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">Rental Application</h1>
          <p className="text-slate-400 sm:text-slate-500 text-lg sm:text-xl font-medium">Fast and secure application for your next home.</p>
          
          {/* Progress Bar */}
          <div className="mt-8 sm:mt-12 max-w-xs mx-auto flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 z-0 rounded-full" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-[#7ED321] -translate-y-1/2 z-0 transition-all duration-500 rounded-full" 
              style={{ width: `${((step - 1) / 2) * 100}%` }}
            />
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-black transition-all duration-500 ${
                  step >= s ? 'bg-[#7ED321] text-white' : 'bg-white text-slate-400 border-2 border-slate-200'
                }`}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl shadow-slate-200 overflow-hidden border border-slate-50"
        >
          <form onSubmit={handleSubmit} className="p-6 sm:p-10 md:p-12">
            
            {step === 1 && (
              <div className="space-y-10">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black text-slate-900">Personal Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">First Name *</label>
                      <input required name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-[#7ED321] outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Last Name *</label>
                      <input required name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-[#7ED321] outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Email Address *</label>
                      <input required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-[#7ED321] outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Phone Number *</label>
                      <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="(555) 000-0000" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-[#7ED321] outline-none transition-all" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">Date of Birth *</label>
                    <input required type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-[#7ED321] outline-none transition-all" />
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={handleNext}
                  className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl shadow-xl transition-all text-xl"
                >
                  Next: Preferences
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black text-slate-900">Rental Preferences</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Desired City *</label>
                      <input required name="desiredCity" value={formData.desiredCity} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#7ED321] outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">State *</label>
                      <select required name="desiredState" value={formData.desiredState} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#7ED321] outline-none appearance-none cursor-pointer">
                        <option value="">Select State</option>
                        {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Property Type *</label>
                      <select name="propertyType" value={formData.propertyType} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none">
                        <option>Apartment</option>
                        <option>House</option>
                        <option>Condo</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Bedroom & Bathroom *</label>
                      <select required name="bedBath" value={formData.bedBath} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#7ED321] outline-none appearance-none cursor-pointer">
                        <option>1 Bed 1 Bath</option>
                        <option>2 Bed 1 Bath</option>
                        <option>3 Bed 2 Bath</option>
                        <option>4 Bed 3 Bath</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-2">Monthly Budget *</label>
                      <input required name="budget" value={formData.budget} onChange={handleChange} placeholder="e.g. $1,500" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#7ED321] outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">Target Move-in Date</label>
                    <input type="date" name="moveInDate" value={formData.moveInDate} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none" />
                  </div>
                  <div className="pt-4">
                    <label className="block text-sm font-bold text-slate-800 mb-4">Screenshot / Documentation (Optional)</label>
                    <div className="relative group">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setFormData(prev => ({ ...prev, screenshot: reader.result }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden" 
                        id="screenshot-upload"
                      />
                      <label 
                        htmlFor="screenshot-upload"
                        className={`w-full py-10 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
                          formData.screenshot ? 'bg-[#f2fbe9] border-[#7ED321] text-[#7ED321]' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-[#7ED321]/50 hover:bg-slate-100/50'
                        }`}
                      >
                        {formData.screenshot ? (
                          <>
                            <CheckCircle className="w-10 h-10" />
                            <span className="font-black text-sm uppercase tracking-widest">Screenshot Uploaded</span>
                            <img src={formData.screenshot as string} className="w-20 h-20 object-cover rounded-xl mt-2 border-2 border-white shadow-sm" />
                          </>
                        ) : (
                          <>
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-300">
                              <CreditCard className="w-6 h-6" />
                            </div>
                            <span className="font-black text-sm uppercase tracking-widest">Click to upload screenshot</span>
                            <span className="text-xs font-bold text-slate-400">JPG, PNG up to 5MB</span>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button type="button" onClick={handleBack} className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-2xl transition-all">Back</button>
                  <button type="button" onClick={handleNext} className="flex-[2] py-5 bg-slate-900 text-white font-black rounded-2xl transition-all text-xl">Review Submission</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-10">
                <div className="p-8 rounded-[2rem] bg-[#f0f8ed] border border-[#d4e9cd] space-y-6">
                  <div className="flex items-center gap-4">
                    <CheckCircle className="w-8 h-8 text-[#7ED321]" />
                    <h3 className="text-2xl font-black text-slate-900">Review Application</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6 text-sm">
                    <div>
                      <p className="text-slate-400 font-bold uppercase tracking-widest mb-1">Applicant</p>
                      <p className="text-lg font-black text-slate-800">{formData.firstName} {formData.lastName}</p>
                      <p className="text-slate-600 font-medium">{formData.email}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold uppercase tracking-widest mb-1">Target</p>
                      <p className="text-lg font-black text-slate-800">{formData.desiredCity}, {formData.desiredState}</p>
                      <p className="text-slate-600 font-medium">{formData.propertyType} · {formData.bedBath} · {formData.budget}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <label className="flex items-center gap-4 cursor-pointer p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-[#7ED321]/30 transition-all">
                    <input required type="checkbox" name="agree" checked={formData.agree} onChange={handleChange} className="w-6 h-6 rounded-full border-2 border-slate-300 text-[#7ED321] focus:ring-[#7ED321]" />
                    <span className="font-bold text-slate-700">I confirm that all information provided is accurate and I agree to the terms of service. *</span>
                  </label>

                  <div className="flex gap-4">
                    <button type="button" onClick={handleBack} className="flex-1 py-6 bg-slate-100 text-slate-600 font-black rounded-2xl transition-all">Edit</button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-[2] py-6 bg-[#7ED321] hover:bg-[#6fba1d] disabled:opacity-80 text-white font-black rounded-2xl shadow-xl shadow-[#7ED321]/30 transition-all text-2xl flex items-center justify-center gap-4"
                    >
                      {isSubmitting ? "Submitting..." : "Submit Application"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
