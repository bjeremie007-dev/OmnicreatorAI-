import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CreateForm from './components/CreateForm';
import PublishModal from './components/PublishModal';
import PricingModal from './components/PricingModal';
import LoginScreen from './components/LoginScreen';
import AdminSettings from './components/AdminSettings';
import { GenerationConfig, GeneratedMedia, MediaType, SocialPlatform, PlanTier, SUBSCRIPTION_PLANS, UserProfile, AdminPaymentConfig, ModelProvider, AudioType } from './types';
import { generateContent } from './services/geminiService';
import { applyWatermarkToImage } from './services/mediaProcessor';
import { validatePrompt } from './services/safetyService';
import { Play, Download, Share2, Trash2, Calendar, Film, Link2, Check, ExternalLink, RefreshCw, ShieldAlert, AlertCircle, Lock, History, Music } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<UserProfile | null>(null);

  // Default to 'gallery' to show works immediately as requested
  const [activeTab, setActiveTab] = useState('gallery');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Initialize with sample data so the user can see "works done"
  const [gallery, setGallery] = useState<GeneratedMedia[]>([
    {
      id: 'demo-1',
      type: MediaType.VIDEO,
      url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 
      prompt: 'Cinematic drone shot of a futuristic city at sunset with neon lights',
      createdAt: Date.now() - 86400000,
      aspectRatio: '16:9',
      modelProvider: ModelProvider.VEO_3,
      watermark: 'OmniCreator AI'
    },
    {
      id: 'demo-2',
      type: MediaType.IMAGE,
      url: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop',
      prompt: 'A cyberpunk street food vendor in Tokyo, highly detailed, 8k, neon atmosphere',
      createdAt: Date.now() - 172800000,
      aspectRatio: '1:1',
      modelProvider: ModelProvider.MIDJOURNEY
    },
    {
      id: 'demo-audio-1',
      type: MediaType.AUDIO,
      url: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_1c7b84826b.mp3',
      prompt: 'Cinematic orchestral background music, epic buildup',
      createdAt: Date.now() - 200000000,
      aspectRatio: '',
      modelProvider: ModelProvider.GEMINI_AUDIO,
      audioType: AudioType.MUSIC
    },
    {
      id: 'demo-3',
      type: MediaType.VIDEO,
      url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      prompt: 'Slow motion molten lava flow, macro shot, 4k texture detail',
      createdAt: Date.now() - 250000000,
      aspectRatio: '16:9',
      modelProvider: ModelProvider.SORA_2
    },
     {
      id: 'demo-4',
      type: MediaType.IMAGE,
      url: 'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?q=80&w=1000&auto=format&fit=crop',
      prompt: 'Portrait of a warrior princess in golden armor, photorealistic, cinematic lighting',
      createdAt: Date.now() - 300000000,
      aspectRatio: '9:16',
      modelProvider: ModelProvider.LEONARDO
    }
  ]);

  const [publishMedia, setPublishMedia] = useState<GeneratedMedia | null>(null);
  const [currentGeneration, setCurrentGeneration] = useState<GeneratedMedia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [safetyViolation, setSafetyViolation] = useState<boolean>(false);

  // Subscription State
  const [userPlan, setUserPlan] = useState<PlanTier>(PlanTier.FREE);
  const [usageCount, setUsageCount] = useState(4); // Start with some usage
  const [showPricing, setShowPricing] = useState(false);

  // Founder / Admin Payment Config State
  const [adminConfig, setAdminConfig] = useState<AdminPaymentConfig>({
    paypalEmail: 'jeremybetu2@gmail.com',
    stripePublicKey: '',
    bankAccountName: 'Jeremy Betu',
    bankIBAN: '',
    isEnabled: true
  });

  // Automation / Connection State
  const [connectedAccounts, setConnectedAccounts] = useState<Record<SocialPlatform, boolean>>({
    [SocialPlatform.YOUTUBE_SHORTS]: false,
    [SocialPlatform.TIKTOK]: false,
    [SocialPlatform.INSTAGRAM]: false,
    [SocialPlatform.FACEBOOK]: false,
  });
  const [isConnecting, setIsConnecting] = useState<string | null>(null);

  const handleLogin = (provider: 'google' | 'apple' | 'admin') => {
    // Determine user profile based on login method
    let newUser: UserProfile;

    if (provider === 'admin') {
      newUser = {
        name: 'Omni Founder',
        email: 'admin@omnicreator.ai',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=King&backgroundColor=b6e3f4',
        provider: 'google'
      };
      setUserPlan(PlanTier.ENTERPRISE);
    } else {
      // Logic for standard providers
      // SIMULATION: If Google is clicked, we assume it's the specific user 'jeremybetu2@gmail.com' for this demo
      const email = provider === 'google' ? 'jeremybetu2@gmail.com' : 'alex@icloud.com';
      const name = provider === 'google' ? 'Jeremy Betu' : 'Alex Studio';
      
      newUser = {
        name: name,
        email: email,
        avatar: provider === 'google' 
          ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jeremy' 
          : 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
        provider: provider
      };

      // AUTOMATIC UPGRADE FOR SPECIFIC EMAIL
      if (email === 'jeremybetu2@gmail.com') {
        setUserPlan(PlanTier.ENTERPRISE); // Grants unlimited access
      } else {
        setUserPlan(PlanTier.FREE); // Standard limits for everyone else
      }
    }

    setUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    setGallery([]);
    setCurrentGeneration(null);
    setUsageCount(0); // Reset for demo purposes, usually strictly stored in DB
    setUserPlan(PlanTier.FREE);
  };

  const handleToggleConnection = (platform: SocialPlatform) => {
    if (connectedAccounts[platform]) {
      // Disconnect immediately
      setConnectedAccounts(prev => ({ ...prev, [platform]: false }));
    } else {
      // Simulate OAuth Connection Delay
      setIsConnecting(platform);
      setTimeout(() => {
        setConnectedAccounts(prev => ({ ...prev, [platform]: true }));
        setIsConnecting(null);
      }, 1500);
    }
  };

  const handleGenerate = async (config: GenerationConfig) => {
    setError(null);
    setSafetyViolation(false);
    setCurrentGeneration(null);

    // 1. Check Subscription Limit
    const planLimit = SUBSCRIPTION_PLANS[userPlan].limit;
    if (usageCount >= planLimit) {
      if (userPlan === PlanTier.FREE) {
        setError("You have used your 2 free generations. Please upgrade to continue.");
      } else {
        setError("You have reached your monthly generation limit. Please upgrade to continue creating.");
      }
      setShowPricing(true);
      return;
    }

    // 2. Safety Check (Client Side Policy)
    const validation = validatePrompt(config.prompt);
    if (!validation.isValid) {
      setSafetyViolation(true);
      setError(validation.message || "Prompt violates content policy.");
      return;
    }

    setIsGenerating(true);

    try {
      let url = await generateContent(config);
      
      // Apply Watermark if enabled and is Image (Force watermark on Free plan if not already set)
      // Admin/Enterprise users never get forced watermarks
      // Note: Watermark not applied to audio here, handled differently or just skipped for audio
      const isFree = userPlan === PlanTier.FREE;
      const shouldWatermark = config.watermark || isFree;
      const watermarkText = config.watermark || "OmniCreator Free";

      if (config.mediaType === MediaType.IMAGE && shouldWatermark) {
         try {
           url = await applyWatermarkToImage(url, watermarkText);
         } catch (wmError) {
           console.error("Watermark application failed", wmError);
         }
      }

      const newMedia: GeneratedMedia = {
        id: Date.now().toString(),
        type: config.mediaType,
        url: url,
        prompt: config.prompt,
        createdAt: Date.now(),
        aspectRatio: config.aspectRatio,
        modelProvider: config.modelProvider,
        watermark: shouldWatermark ? watermarkText : undefined,
        audioType: config.audioType
      };

      setGallery(prev => [newMedia, ...prev]);
      setCurrentGeneration(newMedia);
      
      // Increment Usage
      setUsageCount(prev => prev + 1);
      
      // Switch back to create tab to see result if we were elsewhere
      setActiveTab('create');

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate content");
      // If the error message mentions "Safety", trigger the violation UI
      if (err.message && (err.message.includes("Safety") || err.message.includes("policy"))) {
        setSafetyViolation(true);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteMedia = (id: string) => {
    setGallery(prev => prev.filter(item => item.id !== id));
    if (currentGeneration?.id === id) {
      setCurrentGeneration(null);
    }
  };

  const handleUpgrade = (newPlan: PlanTier) => {
    setUserPlan(newPlan);
  };

  // Check if current user is the "Founder" (Jeremy)
  const isFounder = user?.email === 'jeremybetu2@gmail.com' || user?.email === 'admin@omnicreator.ai';

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userPlan={userPlan}
        usageCount={usageCount}
        onOpenPricing={() => setShowPricing(true)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="ml-64 flex-1 flex h-screen overflow-hidden">
        
        {/* Left Side: Create Form - Only visible in Create Mode */}
        {activeTab === 'create' && (
          <div className="w-[450px] border-r border-slate-800 bg-slate-900/50 backdrop-blur">
            <CreateForm 
              isGenerating={isGenerating} 
              onGenerate={handleGenerate} 
              userPlan={userPlan}
              onUpgradeRequest={() => setShowPricing(true)}
            />
          </div>
        )}

        {/* Right Side: Preview / Gallery / Settings */}
        <div className="flex-1 flex flex-col relative bg-gradient-to-br from-slate-900 to-slate-950">
          
          {/* Header */}
          <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/80 backdrop-blur z-10">
            <h2 className="text-lg font-semibold text-slate-200">
              {activeTab === 'create' ? 'Preview' : activeTab === 'gallery' ? 'My Creations' : 'Automation Center'}
            </h2>
            <div className="flex items-center space-x-4">
               {/* Subscription Badge */}
               <div className="text-right mr-2 hidden md:block">
                 <p className="text-xs font-bold text-white">{SUBSCRIPTION_PLANS[userPlan].name}</p>
                 <p className="text-[10px] text-slate-400">
                    {usageCount} / {SUBSCRIPTION_PLANS[userPlan].limit === Infinity ? '∞' : SUBSCRIPTION_PLANS[userPlan].limit} Credits
                 </p>
               </div>
               <div className={`w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center text-xs font-bold cursor-pointer hover:scale-105 transition-transform
                  ${userPlan === PlanTier.ENTERPRISE ? 'bg-yellow-500 text-black' : 
                    userPlan === PlanTier.PRO ? 'bg-purple-600 text-white' : 
                    userPlan === PlanTier.BASIC ? 'bg-blue-600 text-white' : 
                    'bg-slate-700 text-slate-300'}`}
                  onClick={() => setShowPricing(true)}
                  >
                  {userPlan.charAt(0)}
               </div>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-8">
            
            {activeTab === 'create' && (
               <div className="h-full flex flex-col items-center justify-center">
                 {error && (
                   <div className={`border px-6 py-6 rounded-xl mb-8 max-w-lg text-center shadow-lg animate-in zoom-in-95 ${
                     safetyViolation 
                       ? "bg-red-500/10 border-red-500 text-red-100" 
                       : error.includes("limit") || error.includes("free")
                         ? "bg-blue-900/40 border-blue-500/50 text-blue-100"
                         : "bg-orange-500/10 border-orange-500/30 text-orange-200"
                   }`}>
                     <div className="flex justify-center mb-3">
                       {safetyViolation ? <ShieldAlert size={32} className="text-red-500" /> : 
                        error.includes("limit") || error.includes("free") ? <Lock size={32} className="text-blue-400" /> :
                        <AlertCircle size={32} />}
                     </div>
                     <p className="font-bold text-lg mb-2">
                       {safetyViolation ? "Policy Violation Detected" : (error.includes("limit") || error.includes("free")) ? "Upgrade Required" : "Generation Error"}
                     </p>
                     <p className="text-sm opacity-90">{error}</p>
                     
                     {safetyViolation && (
                        <div className="mt-4 text-xs bg-red-950/50 p-3 rounded text-left border border-red-900/50">
                          <p className="font-semibold mb-1">We strictly prohibit:</p>
                          <ul className="list-disc pl-4 space-y-1">
                             <li>Injurious or hateful language</li>
                             <li>Sexually explicit content</li>
                             <li>Blasphemous or offensive religious material</li>
                             <li>Realistic violence or gore</li>
                          </ul>
                        </div>
                     )}

                     {(error.includes("limit") || error.includes("free")) && (
                        <button 
                          onClick={() => setShowPricing(true)}
                          className="mt-4 px-6 py-3 bg-blue-500 hover:bg-blue-400 text-white rounded-lg font-bold text-sm transition-colors shadow-lg animate-pulse"
                        >
                          Unlock Full Access
                        </button>
                     )}
                   </div>
                 )}

                 {isGenerating ? (
                   <div className="text-center animate-pulse">
                     <div className="w-64 h-64 rounded-2xl bg-slate-800 mb-6 flex items-center justify-center relative overflow-hidden">
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 animate-[shimmer_2s_infinite]"></div>
                       {/* Icon animation based on type would be nice, defaulting to generic loader */}
                       <div className="flex items-center justify-center space-x-4">
                          <Film className="text-slate-700 animate-bounce" size={48} />
                          <Music className="text-slate-700 animate-bounce delay-100" size={48} />
                       </div>
                     </div>
                     <h3 className="text-xl font-bold text-white mb-2">Dreaming up your vision...</h3>
                     <p className="text-slate-400">Processing via Multi-Model Engine. This may take a moment.</p>
                   </div>
                 ) : currentGeneration ? (
                   <div className="w-full max-w-2xl animate-in zoom-in fade-in duration-500">
                      <div className="bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
                        <div className={`w-full bg-black relative flex items-center justify-center ${currentGeneration.aspectRatio === '9:16' ? 'aspect-[9/16] max-h-[600px]' : currentGeneration.type === MediaType.AUDIO ? 'h-64' : 'aspect-video'}`}>
                           {currentGeneration.type === MediaType.VIDEO ? (
                             <>
                               <video src={currentGeneration.url} controls autoPlay loop className="w-full h-full object-contain" />
                               {currentGeneration.watermark && (
                                 <div className="absolute bottom-4 right-4 pointer-events-none z-10 opacity-80">
                                   <p className="text-white font-bold drop-shadow-md text-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                                     {currentGeneration.watermark}
                                   </p>
                                 </div>
                               )}
                             </>
                           ) : currentGeneration.type === MediaType.AUDIO ? (
                             <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-purple-900/20">
                                <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-6 shadow-xl border border-slate-700 relative overflow-hidden">
                                  <div className="absolute inset-0 bg-blue-500/20 animate-pulse rounded-full"></div>
                                  <Music size={48} className="text-blue-400 relative z-10" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">{currentGeneration.audioType || 'Audio Track'}</h3>
                                <audio src={currentGeneration.url} controls className="w-full max-w-md" autoPlay />
                             </div>
                           ) : (
                             <img src={currentGeneration.url} alt="Generated" className="w-full h-full object-contain" />
                           )}
                           
                           <div className="absolute top-4 left-4 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold border border-white/10 z-20">
                              {currentGeneration.modelProvider}
                           </div>
                        </div>
                        <div className="p-6">
                           <p className="text-slate-300 text-sm mb-6 line-clamp-2 italic">"{currentGeneration.prompt}"</p>
                           <div className="flex space-x-4">
                              <button 
                                onClick={() => setPublishMedia(currentGeneration)}
                                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
                              >
                                <Share2 size={18} />
                                <span>Publish / Share</span>
                              </button>
                              <a 
                                href={currentGeneration.url} 
                                download={`omni-creation-${currentGeneration.id}.${currentGeneration.type === MediaType.VIDEO ? 'mp4' : currentGeneration.type === MediaType.AUDIO ? 'wav' : 'png'}`}
                                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
                              >
                                <Download size={18} />
                                <span>Download</span>
                              </a>
                           </div>
                        </div>
                      </div>
                   </div>
                 ) : (
                   <div className="text-center text-slate-500">
                     <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Film size={32} />
                     </div>
                     <p>Select a model and start creating.</p>
                   </div>
                 )}
               </div>
            )}

            {activeTab === 'gallery' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {gallery.length === 0 ? (
                  <div className="col-span-full text-center py-20 text-slate-500">
                    <History size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No creations yet.</p>
                  </div>
                ) : (
                  gallery.map((item) => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden group hover:border-slate-600 transition-all">
                      <div className="aspect-square bg-black relative flex items-center justify-center bg-slate-900">
                         {item.type === MediaType.VIDEO ? (
                           <>
                             <video src={item.url} className="w-full h-full object-cover" />
                             {item.watermark && (
                               <div className="absolute bottom-2 right-2 text-[8px] text-white/50 bg-black/50 px-1 rounded pointer-events-none">
                                 WM
                               </div>
                             )}
                           </>
                         ) : item.type === MediaType.AUDIO ? (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900/30">
                              <Music size={48} className="text-blue-500 mb-2 opacity-80" />
                              <div className="w-3/4 h-1 bg-slate-700 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-1/2 opacity-50"></div>
                              </div>
                            </div>
                         ) : (
                           <img src={item.url} alt="Thumbnail" className="w-full h-full object-cover" />
                         )}
                         
                         {item.type !== MediaType.AUDIO && (
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                              <button onClick={() => setCurrentGeneration(item)} className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur">
                                <Play size={20} fill="currentColor" />
                              </button>
                           </div>
                         )}
                         
                         {item.type === MediaType.AUDIO && (
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button onClick={() => setCurrentGeneration(item)} className="p-3 bg-blue-600 rounded-full text-white shadow-lg hover:scale-110 transition-transform">
                                <Play size={24} fill="currentColor" />
                              </button>
                           </div>
                         )}

                         <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-xs text-white">
                           {item.type}
                         </div>
                         <div className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600/80 backdrop-blur rounded text-[10px] text-white">
                           {item.modelProvider}
                         </div>
                      </div>
                      <div className="p-4">
                        <p className="text-xs text-slate-500 mb-2 flex items-center">
                          <Calendar size={12} className="mr-1" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-slate-300 truncate mb-4">{item.prompt}</p>
                        <div className="flex justify-between items-center border-t border-slate-800 pt-3">
                           <button onClick={() => setPublishMedia(item)} className="text-blue-400 hover:text-blue-300 text-xs font-medium flex items-center">
                             <Share2 size={12} className="mr-1" /> Share
                           </button>
                           <button onClick={() => deleteMedia(item.id)} className="text-slate-500 hover:text-red-400 text-xs">
                             <Trash2 size={14} />
                           </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
            
            {activeTab === 'settings' && (
              <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Settings & Integrations</h3>
                    <p className="text-slate-400">Manage connections and account preferences.</p>
                  </div>
                  <button 
                    onClick={() => setShowPricing(true)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-bold text-sm shadow-lg hover:shadow-xl transition-all"
                  >
                    Manage Subscription
                  </button>
                </div>

                {/* --- ADMIN PAYMENT CONFIGURATION (Only for Jeremy) --- */}
                {isFounder && (
                  <div className="animate-in slide-in-from-top-4 duration-500">
                    <AdminSettings config={adminConfig} onSave={setAdminConfig} />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Account Connections */}
                  <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
                     <h4 className="font-semibold text-lg mb-6 flex items-center">
                       <Link2 className="mr-2" size={20} /> Social Connections
                     </h4>
                     
                     <div className="space-y-4">
                       {Object.values(SocialPlatform).map((platform) => {
                         const isConnected = connectedAccounts[platform];
                         const loading = isConnecting === platform;

                         return (
                           <div key={platform} className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800/50">
                             <div className="flex items-center space-x-3">
                               <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold
                                 ${platform.includes('YouTube') ? 'bg-red-600' : 
                                   platform.includes('TikTok') ? 'bg-black border border-slate-700' :
                                   platform.includes('Instagram') ? 'bg-gradient-to-tr from-purple-500 to-orange-500' :
                                   'bg-blue-600'
                                 }`}>
                                 {platform.charAt(0)}
                               </div>
                               <div>
                                 <p className="font-medium text-slate-200">{platform}</p>
                                 <p className="text-xs text-slate-500">
                                   {isConnected ? 'Auto-publish enabled' : 'Not connected'}
                                 </p>
                               </div>
                             </div>
                             
                             <button
                               onClick={() => handleToggleConnection(platform)}
                               disabled={loading}
                               className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
                                 isConnected 
                                   ? 'bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30' 
                                   : 'bg-slate-800 text-slate-300 hover:bg-white hover:text-black'
                               }`}
                             >
                               {loading ? (
                                 <RefreshCw className="animate-spin" size={14} />
                               ) : isConnected ? (
                                 <>
                                   <Check size={14} />
                                   <span>Connected</span>
                                 </>
                               ) : (
                                 <span>Connect</span>
                               )}
                             </button>
                           </div>
                         );
                       })}
                     </div>
                  </div>

                  {/* API & System Settings */}
                  <div className="space-y-6">
                    <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
                      <h4 className="font-semibold text-lg mb-4">AI Engine Configuration</h4>
                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/50 mb-4">
                        <div className="flex justify-between items-start mb-2">
                           <div>
                             <p className="font-medium text-slate-200">Google Gemini & Veo</p>
                             <p className="text-xs text-slate-500">Core generation engine</p>
                           </div>
                           <span className="bg-green-500/20 text-green-500 text-[10px] px-2 py-1 rounded-full uppercase font-bold">Active</span>
                        </div>
                        <p className="text-xs text-slate-400 mb-3">
                          API key is managed via Google AI Studio.
                        </p>
                        <button 
                           onClick={() => (window as any).aistudio && (window as any).aistudio.openSelectKey()}
                           className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-md text-xs border border-slate-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <span>Update API Key</span>
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
                       <h4 className="font-semibold text-lg mb-4">Download Preferences</h4>
                       <div className="flex items-center justify-between p-3">
                         <span className="text-sm text-slate-300">Auto-download after generation</span>
                         <div className="w-10 h-6 bg-slate-700 rounded-full relative cursor-pointer">
                           <div className="w-4 h-4 bg-white rounded-full absolute top-1 left-1"></div>
                         </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Modals */}
      {publishMedia && (
        <PublishModal 
          media={publishMedia} 
          onClose={() => setPublishMedia(null)} 
          connectedAccounts={connectedAccounts}
          onConnect={handleToggleConnection}
        />
      )}

      {showPricing && (
        <PricingModal 
          currentPlan={userPlan}
          onUpgrade={handleUpgrade}
          onClose={() => setShowPricing(false)}
          adminConfig={adminConfig} // Pass admin payment config here
        />
      )}
    </div>
  );
};

export default App;