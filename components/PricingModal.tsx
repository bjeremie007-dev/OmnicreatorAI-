import React, { useState } from 'react';
import { X, Check, CreditCard, DollarSign, Euro, ShieldCheck, Zap, Star, Crown, Building2 } from 'lucide-react';
import { PlanTier, SUBSCRIPTION_PLANS, AdminPaymentConfig } from '../types';

interface PricingModalProps {
  currentPlan: PlanTier;
  onUpgrade: (plan: PlanTier) => void;
  onClose: () => void;
  adminConfig?: AdminPaymentConfig;
}

const PricingModal: React.FC<PricingModalProps> = ({ currentPlan, onUpgrade, onClose, adminConfig }) => {
  const [currency, setCurrency] = useState<'USD' | 'EUR'>('USD');
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'PAYPAL'>('CARD');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = () => {
    if (!selectedPlan) return;
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      onUpgrade(selectedPlan);
      setIsProcessing(false);
      onClose();
    }, 2000);
  };

  const renderPrice = (plan: typeof SUBSCRIPTION_PLANS[PlanTier.BASIC]) => {
    return currency === 'USD' ? `$${plan.priceUSD}` : `€${plan.priceEUR}`;
  };

  // If a plan is selected, show checkout form
  if (selectedPlan) {
    const plan = SUBSCRIPTION_PLANS[selectedPlan];
    const isPaypalEnabled = adminConfig?.isEnabled && adminConfig.paypalEmail;
    
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95">
          <div className="flex border-b border-slate-800">
            {/* Sidebar Summary */}
            <div className="w-1/3 bg-slate-950 p-6 border-r border-slate-800">
               <h3 className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-2">Order Summary</h3>
               <div className="mb-4">
                 <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                 <p className="text-2xl font-bold text-blue-400 mt-1">{renderPrice(plan)}<span className="text-sm text-slate-500 font-normal">/mo</span></p>
               </div>
               <ul className="space-y-2 text-sm text-slate-300">
                 {plan.features.map((f, i) => (
                   <li key={i} className="flex items-start gap-2">
                     <Check size={14} className="text-green-500 mt-0.5" />
                     <span className="text-xs">{f}</span>
                   </li>
                 ))}
               </ul>
               <button onClick={() => setSelectedPlan(null)} className="mt-8 text-xs text-slate-500 hover:text-white underline">
                 Change Plan
               </button>
            </div>

            {/* Payment Form */}
            <div className="w-2/3 p-8 relative">
              <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                <X size={20} />
              </button>
              
              <h3 className="text-lg font-bold text-white mb-6">Payment Method</h3>

              {/* Founder Connection Notice */}
              {adminConfig?.isEnabled && (
                 <div className="mb-6 bg-slate-800/50 p-3 rounded-lg border border-slate-700 flex items-start space-x-3">
                   <div className="bg-green-500/10 p-1.5 rounded text-green-500">
                     <Building2 size={16} />
                   </div>
                   <div>
                     <p className="text-xs text-slate-300">
                       Processing secure payment to merchant:
                       <br/>
                       <span className="font-bold text-white">{adminConfig.bankAccountName || adminConfig.paypalEmail || 'OmniCreator AI'}</span>
                     </p>
                   </div>
                 </div>
              )}
              
              <div className="flex gap-4 mb-6">
                 <button 
                   onClick={() => setPaymentMethod('CARD')}
                   className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center gap-2 transition-all ${paymentMethod === 'CARD' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-slate-700 bg-slate-800 text-slate-400'}`}
                 >
                   <CreditCard size={18} /> Card
                 </button>
                 <button 
                   onClick={() => setPaymentMethod('PAYPAL')}
                   className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center gap-2 transition-all ${paymentMethod === 'PAYPAL' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-slate-700 bg-slate-800 text-slate-400'}`}
                 >
                   <span className="font-bold italic">PayPal</span>
                 </button>
              </div>

              {paymentMethod === 'CARD' ? (
                <div className="space-y-4">
                   <div>
                     <label className="block text-xs font-medium text-slate-400 mb-1">Card Number</label>
                     <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="block text-xs font-medium text-slate-400 mb-1">Expiry</label>
                       <input type="text" placeholder="MM/YY" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none" />
                     </div>
                     <div>
                       <label className="block text-xs font-medium text-slate-400 mb-1">CVC</label>
                       <input type="text" placeholder="123" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none" />
                     </div>
                   </div>
                </div>
              ) : (
                <div className="bg-slate-950 border border-slate-700 rounded-lg p-6 text-center flex flex-col items-center justify-center h-40">
                  {adminConfig?.isEnabled && adminConfig.paypalEmail ? (
                    <>
                      <p className="text-sm text-slate-300 mb-2">Pay securely to:</p>
                      <p className="text-md font-bold text-white mb-4">{adminConfig.paypalEmail}</p>
                      <span className="text-xs text-slate-500">Redirecting to PayPal secure checkout...</span>
                    </>
                  ) : (
                    <p className="text-sm text-slate-300">You will be redirected to PayPal to complete your purchase securely.</p>
                  )}
                </div>
              )}

              <div className="mt-8">
                <button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing to Merchant...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      Pay {renderPrice(plan)}
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-slate-500 mt-3">
                  Secured by 256-bit SSL encryption. Cancel anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Plan Selection View
  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-6xl relative animate-in fade-in slide-in-from-bottom-4 duration-300">
        <button onClick={onClose} className="absolute top-0 right-0 p-2 text-slate-400 hover:text-white z-10">
          <X size={24} />
        </button>

        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Unlock Your Creative Potential</h2>
          <p className="text-slate-400">Choose a plan that fits your production needs.</p>
          
          <div className="inline-flex items-center bg-slate-800 rounded-full p-1 mt-6 border border-slate-700">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'USD' ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              USD ($)
            </button>
            <button
              onClick={() => setCurrency('EUR')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'EUR' ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              EUR (€)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Basic Plan */}
          <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-6 hover:border-blue-500/50 transition-all flex flex-col">
             <div className="mb-4">
               <span className="bg-blue-500/10 text-blue-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Starter</span>
               <h3 className="text-xl font-bold text-white mt-2">{SUBSCRIPTION_PLANS[PlanTier.BASIC].name}</h3>
               <div className="mt-2 flex items-baseline">
                  <span className="text-3xl font-bold text-white">{renderPrice(SUBSCRIPTION_PLANS[PlanTier.BASIC])}</span>
                  <span className="text-sm text-slate-500 ml-1">/mo</span>
               </div>
               <p className="text-xs text-slate-400 mt-2">Perfect for hobbyists and beginners.</p>
             </div>
             
             <div className="space-y-3 mb-8 flex-1">
               <div className="flex items-center gap-2 text-sm text-slate-200 font-semibold bg-slate-800/50 p-2 rounded">
                  <Zap size={16} className="text-yellow-500" />
                  150 Videos / Month
               </div>
               {SUBSCRIPTION_PLANS[PlanTier.BASIC].features.slice(1).map((feature, i) => (
                 <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                   <Check size={16} className="text-blue-500 mt-0.5 shrink-0" />
                   {feature}
                 </div>
               ))}
             </div>

             <button
               onClick={() => setSelectedPlan(PlanTier.BASIC)}
               disabled={currentPlan === PlanTier.BASIC}
               className={`w-full py-3 rounded-lg font-bold transition-all ${
                 currentPlan === PlanTier.BASIC 
                   ? 'bg-slate-800 text-slate-500 cursor-default' 
                   : 'bg-white text-black hover:bg-slate-200'
               }`}
             >
               {currentPlan === PlanTier.BASIC ? 'Current Plan' : 'Choose Basic'}
             </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-gradient-to-b from-slate-800 to-slate-900 border border-blue-500 rounded-2xl p-6 transform md:-translate-y-4 shadow-xl shadow-blue-900/20 flex flex-col relative">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
               Most Popular
             </div>
             <div className="mb-4">
               <span className="bg-purple-500/10 text-purple-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Pro</span>
               <h3 className="text-xl font-bold text-white mt-2">{SUBSCRIPTION_PLANS[PlanTier.PRO].name}</h3>
               <div className="mt-2 flex items-baseline">
                  <span className="text-3xl font-bold text-white">{renderPrice(SUBSCRIPTION_PLANS[PlanTier.PRO])}</span>
                  <span className="text-sm text-slate-500 ml-1">/mo</span>
               </div>
               <p className="text-xs text-slate-400 mt-2">For serious creators and influencers.</p>
             </div>
             
             <div className="space-y-3 mb-8 flex-1">
               <div className="flex items-center gap-2 text-sm text-white font-bold bg-blue-600/20 border border-blue-500/30 p-2 rounded">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  350 Videos / Month
               </div>
               {SUBSCRIPTION_PLANS[PlanTier.PRO].features.slice(1).map((feature, i) => (
                 <div key={i} className="flex items-start gap-2 text-sm text-slate-200">
                   <Check size={16} className="text-purple-400 mt-0.5 shrink-0" />
                   {feature}
                 </div>
               ))}
             </div>

             <button
               onClick={() => setSelectedPlan(PlanTier.PRO)}
               disabled={currentPlan === PlanTier.PRO}
               className={`w-full py-3 rounded-lg font-bold transition-all ${
                 currentPlan === PlanTier.PRO
                   ? 'bg-slate-800 text-slate-500 cursor-default'
                   : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg'
               }`}
             >
               {currentPlan === PlanTier.PRO ? 'Current Plan' : 'Go Pro'}
             </button>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-6 hover:border-yellow-500/50 transition-all flex flex-col">
             <div className="mb-4">
               <span className="bg-yellow-500/10 text-yellow-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Enterprise</span>
               <h3 className="text-xl font-bold text-white mt-2">{SUBSCRIPTION_PLANS[PlanTier.ENTERPRISE].name}</h3>
               <div className="mt-2 flex items-baseline">
                  <span className="text-3xl font-bold text-white">{renderPrice(SUBSCRIPTION_PLANS[PlanTier.ENTERPRISE])}</span>
                  <span className="text-sm text-slate-500 ml-1">/mo</span>
               </div>
               <p className="text-xs text-slate-400 mt-2">Maximum power for agencies.</p>
             </div>
             
             <div className="space-y-3 mb-8 flex-1">
               <div className="flex items-center gap-2 text-sm text-yellow-100 font-semibold bg-yellow-500/10 border border-yellow-500/20 p-2 rounded">
                  <Crown size={16} className="text-yellow-500" />
                  Unlimited Videos
               </div>
               {SUBSCRIPTION_PLANS[PlanTier.ENTERPRISE].features.slice(1).map((feature, i) => (
                 <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                   <Check size={16} className="text-yellow-500 mt-0.5 shrink-0" />
                   {feature}
                 </div>
               ))}
             </div>

             <button
               onClick={() => setSelectedPlan(PlanTier.ENTERPRISE)}
               disabled={currentPlan === PlanTier.ENTERPRISE}
               className={`w-full py-3 rounded-lg font-bold transition-all ${
                 currentPlan === PlanTier.ENTERPRISE
                   ? 'bg-slate-800 text-slate-500 cursor-default'
                   : 'bg-slate-800 text-white hover:bg-white hover:text-black border border-slate-600'
               }`}
             >
               {currentPlan === PlanTier.ENTERPRISE ? 'Current Plan' : 'Get Unlimited'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingModal;