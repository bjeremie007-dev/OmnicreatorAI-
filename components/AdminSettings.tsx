import React, { useState, useEffect } from 'react';
import { Save, CreditCard, Lock, Building2, CheckCircle, AlertTriangle } from 'lucide-react';
import { AdminPaymentConfig } from '../types';

interface AdminSettingsProps {
  config: AdminPaymentConfig;
  onSave: (config: AdminPaymentConfig) => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ config, onSave }) => {
  const [formData, setFormData] = useState<AdminPaymentConfig>(config);
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setIsSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-yellow-500/30 p-6 shadow-xl relative overflow-hidden">
      {/* Background decoration for "Admin Mode" */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Lock size={120} />
      </div>

      <div className="flex items-center space-x-3 mb-6 border-b border-slate-800 pb-4">
        <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-500">
          <Building2 size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Founder Payment Gateway</h2>
          <p className="text-xs text-slate-400">Connect the app to your personal bank accounts.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Toggle Switch */}
        <div className="flex items-center justify-between bg-slate-950 p-4 rounded-lg border border-slate-800">
          <div>
            <label className="text-sm font-bold text-white block">Active Monetization</label>
            <p className="text-xs text-slate-500">Route all subscription payments to these accounts.</p>
          </div>
          <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
            <input 
              type="checkbox" 
              name="isEnabled" 
              id="isEnabled" 
              checked={formData.isEnabled}
              onChange={handleChange}
              className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer checked:right-0 right-6 checked:border-green-400 border-slate-300"
            />
            <label htmlFor="isEnabled" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${formData.isEnabled ? 'bg-green-400' : 'bg-slate-700'}`}></label>
          </div>
        </div>

        {/* PayPal Config */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> PayPal Connection
          </label>
          <div className="relative">
            <input
              type="email"
              name="paypalEmail"
              value={formData.paypalEmail}
              onChange={handleChange}
              placeholder="Enter your PayPal Business Email"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:ring-1 focus:ring-yellow-500 outline-none pl-10"
            />
            <CreditCard size={16} className="absolute left-3 top-3.5 text-slate-500" />
          </div>
        </div>

        {/* Stripe Config */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span> Stripe Configuration
          </label>
          <div className="relative">
            <input
              type="text"
              name="stripePublicKey"
              value={formData.stripePublicKey}
              onChange={handleChange}
              placeholder="pk_live_..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:ring-1 focus:ring-yellow-500 outline-none pl-10 font-mono"
            />
            <Lock size={16} className="absolute left-3 top-3.5 text-slate-500" />
          </div>
        </div>

        {/* Bank Transfer Config */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> Direct Bank Deposit (Wire)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="bankAccountName"
              value={formData.bankAccountName}
              onChange={handleChange}
              placeholder="Account Holder Name"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:ring-1 focus:ring-yellow-500 outline-none"
            />
            <input
              type="text"
              name="bankIBAN"
              value={formData.bankIBAN}
              onChange={handleChange}
              placeholder="IBAN / Account Number"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:ring-1 focus:ring-yellow-500 outline-none font-mono"
            />
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg flex items-start space-x-3">
           <AlertTriangle size={18} className="text-yellow-500 shrink-0 mt-0.5" />
           <p className="text-xs text-yellow-200/80">
             <strong>Security Note:</strong> These details are stored securely in your browser's local storage for this session. In a production build, these would be encrypted in the backend database.
           </p>
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
        >
          {isSaved ? <CheckCircle size={20} /> : <Save size={20} />}
          <span>{isSaved ? 'Settings Saved' : 'Save Payment Connections'}</span>
        </button>

      </form>
    </div>
  );
};

export default AdminSettings;