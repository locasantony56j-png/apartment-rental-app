import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CreditCard, 
  CheckCircle2, 
  ShieldCheck, 
  Lock, 
  Smartphone,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type PaymentMethod = 'visa' | 'mastercard' | 'credit' | 'cashapp';

export default function Pay() {
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethod>('visa');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    saveDetails: true,
    email: '',
    phone: '',
    fullName: '',
    country: 'United States',
    address: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2500));
    setIsProcessing(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-3xl shadow-2xl shadow-[#7ED321]/10 p-10 text-center"
        >
          <div className="w-20 h-20 bg-[#f2fbe9] text-[#7ED321] rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Payment Successful!</h2>
          <p className="text-slate-600 mb-8 font-medium leading-relaxed">
            Thank you for your payment. Your application has been secured and prioritized.
          </p>
          <button
            onClick={() => navigate('/apply?paid=true')}
            className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl transition-all"
          >
            Confirm & Finalize Application
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 bg-[#f4f9f2] min-h-screen flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 overflow-hidden relative border border-slate-100"
      >
        <button onClick={() => navigate(-1)} className="absolute top-6 right-6 p-2 hover:bg-slate-50 rounded-full transition-colors z-20">
          <X className="w-6 h-6 text-slate-400" />
        </button>

        {/* Green Banner */}
        <div className="bg-[#7ED321] p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-80 mb-4">
              <ShieldCheck className="w-4 h-4" />
              Secure Checkout · 256-bit SSL
            </div>
            <h2 className="text-3xl font-black mb-4">Complete your payment</h2>
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-bold opacity-80">Amount:</span>
              <span className="text-5xl font-black">$1.00</span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-10">
          
          {/* Payment Methods */}
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-800">Payment Method *</label>
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'visa', label: 'Visa Card' },
                { id: 'mastercard', label: 'Mastercard' },
                { id: 'credit', label: 'Credit Card' },
                { id: 'cashapp', label: 'Cash App' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id as PaymentMethod)}
                  className={`flex items-center gap-3 p-5 rounded-2xl border-2 transition-all text-left ${
                    method === m.id 
                      ? 'border-[#7ED321] bg-[#f0f8ed] ring-4 ring-[#7ED321]/5' 
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    method === m.id ? 'border-[#7ED321]' : 'border-slate-300'
                  }`}>
                    {method === m.id && <div className="w-2.5 h-2.5 rounded-full bg-[#7ED321]" />}
                  </div>
                  <span className={`font-bold ${method === m.id ? 'text-[#7ED321]' : 'text-slate-600'}`}>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Info */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Card Number *</label>
              <input
                required
                type="text"
                name="cardNumber"
                value={formData.cardNumber}
                onChange={handleChange}
                placeholder="1234 5678 9012 3456"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] transition-all outline-none font-medium"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Expiry (MM/YY) *</label>
                <input
                  required
                  type="text"
                  name="expiry"
                  value={formData.expiry}
                  onChange={handleChange}
                  placeholder="MM/YY"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] transition-all outline-none font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">CVV / CVC *</label>
                <input
                  required
                  type="text"
                  name="cvv"
                  value={formData.cvv}
                  onChange={handleChange}
                  placeholder="123"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] transition-all outline-none font-medium"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              formData.saveDetails ? 'border-[#7ED321] bg-[#7ED321]' : 'border-slate-300'
            }`}>
              {formData.saveDetails && <CheckCircle2 className="w-4 h-4 text-white" />}
            </div>
            <input
              type="checkbox"
              name="saveDetails"
              className="hidden"
              checked={formData.saveDetails}
              onChange={handleChange}
            />
            <span className="font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
              Save payment details for future payments
            </span>
          </label>

          {/* Customer Info */}
          <div className="space-y-6 pt-6 border-t border-slate-50">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Customer Information</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Email Address *</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Mobile Number *</label>
                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] outline-none" />
              </div>
            </div>
          </div>

          {/* Billing Address */}
          <div className="space-y-6 pt-6 border-t border-slate-50">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Billing Address</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Full Name *</label>
                <input required name="fullName" value={formData.fullName} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] outline-none" />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">Country *</label>
                  <input required name="country" value={formData.country} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">Address Line 1 *</label>
                  <input required name="address" value={formData.address} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-[#7ED321] outline-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 space-y-6">
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-6 bg-[#7ED321] hover:bg-[#6fba1d] disabled:bg-slate-200 text-white font-black rounded-2xl shadow-2xl shadow-[#7ED321]/20 transition-all flex items-center justify-center gap-3 text-2xl"
            >
              {isProcessing ? (
                <>
                  <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-6 h-6" /> Confirm Payment · $1.00
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm font-bold">
              <Lock className="w-4 h-4" />
              Your payment information is encrypted and secure.
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
