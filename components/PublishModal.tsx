import React, { useState } from 'react';
import { X, Youtube, Instagram, Facebook, Video as TikTokIcon, CheckCircle, Loader2, Link2, Download, AlertCircle } from 'lucide-react';
import { GeneratedMedia, SocialPlatform, MediaType } from '../types';

interface PublishModalProps {
  media: GeneratedMedia;
  onClose: () => void;
  connectedAccounts: Record<SocialPlatform, boolean>;
  onConnect: (platform: SocialPlatform) => void;
}

const PublishModal: React.FC<PublishModalProps> = ({ media, onClose, connectedAccounts, onConnect }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform | null>(null);
  const [status, setStatus] = useState<'idle' | 'publishing' | 'success'>('idle');

  const handlePublish = () => {
    if (!selectedPlatform) return;
    setStatus('publishing');
    
    // Simulate API call delay
    setTimeout(() => {
      setStatus('success');
    }, 2500);
  };

  const platforms = [
    { id: SocialPlatform.YOUTUBE_SHORTS, label: 'Shorts', icon: <Youtube size={24} />, color: 'bg-red-600' },
    { id: SocialPlatform.TIKTOK, label: 'TikTok', icon: <TikTokIcon size={24} />, color: 'bg-black border border-slate-700' },
    { id: SocialPlatform.INSTAGRAM, label: 'Instagram', icon: <Instagram size={24} />, color: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500' },
    { id: SocialPlatform.FACEBOOK, label: 'Facebook', icon: <Facebook size={24} />, color: 'bg-blue-600' },
  ];

  const isSelectedConnected = selectedPlatform ? connectedAccounts[selectedPlatform] : false;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-white">Share Content</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {status === 'success' ? (
             <div className="flex flex-col items-center py-8 text-center animate-in fade-in zoom-in duration-300">
               <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                 <CheckCircle size={32} />
               </div>
               <h4 className="text-xl font-bold text-white mb-2">Published Successfully!</h4>
               <p className="text-slate-400 mb-6">
                 Your {media.type === 'VIDEO' ? 'video' : 'image'} is now live on {selectedPlatform}.
               </p>
               <div className="flex w-full space-x-3">
                 <button 
                   onClick={() => setStatus('idle')}
                   className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors"
                 >
                   Share Elsewhere
                 </button>
                 <button 
                   onClick={onClose}
                   className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
                 >
                   Done
                 </button>
               </div>
             </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-6">
              {/* Left Col: Preview */}
              <div className="w-full md:w-1/3 flex flex-col">
                <div className="aspect-[9/16] bg-black rounded-lg overflow-hidden border border-slate-700 relative mb-4">
                  {media.type === MediaType.IMAGE ? (
                    <img src={media.url} alt="Preview" className="w-full h-full object-contain" />
                  ) : (
                    <video src={media.url} className="w-full h-full object-cover" autoPlay muted loop />
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur px-2 py-0.5 rounded text-[10px] text-white">
                    {media.aspectRatio}
                  </div>
                </div>
                
                {/* Download Option */}
                <a 
                   href={media.url} 
                   download={`omni-${media.id}.${media.type === MediaType.VIDEO ? 'mp4' : 'png'}`}
                   className="flex items-center justify-center space-x-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm rounded-lg transition-colors border border-slate-700"
                >
                   <Download size={14} />
                   <span>Download File</span>
                </a>
              </div>

              {/* Right Col: Publish Actions */}
              <div className="w-full md:w-2/3 flex flex-col">
                <p className="text-sm text-slate-400 mb-3 font-medium uppercase tracking-wider">Choose Platform</p>
                
                <div className="grid grid-cols-1 gap-3 mb-6">
                  {platforms.map((p) => {
                    const isConnected = connectedAccounts[p.id];
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPlatform(p.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                          selectedPlatform === p.id
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-800 bg-slate-800/50 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${p.color}`}>
                            {p.icon}
                          </div>
                          <span className={`text-sm font-medium ${selectedPlatform === p.id ? 'text-white' : 'text-slate-300'}`}>
                            {p.label}
                          </span>
                        </div>
                        {isConnected ? (
                          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                        ) : (
                          <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-1 rounded">Not Linked</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-auto">
                  {selectedPlatform && !isSelectedConnected ? (
                     <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-3">
                       <div className="flex items-start space-x-3">
                          <AlertCircle className="text-yellow-500 shrink-0 mt-0.5" size={16} />
                          <div>
                            <p className="text-sm text-yellow-200 font-medium mb-1">Account not connected</p>
                            <p className="text-xs text-yellow-500/80 mb-3">
                              You need to link your {selectedPlatform} account before you can auto-publish.
                            </p>
                            <button 
                               onClick={() => onConnect(selectedPlatform!)}
                               className="text-xs bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-200 px-3 py-1.5 rounded font-bold transition-colors"
                            >
                               Link {selectedPlatform}
                            </button>
                          </div>
                       </div>
                     </div>
                  ) : null}

                  <button
                    disabled={!selectedPlatform || (selectedPlatform && !isSelectedConnected) || status === 'publishing'}
                    onClick={handlePublish}
                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all ${
                      !selectedPlatform || !isSelectedConnected
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
                    }`}
                  >
                    {status === 'publishing' ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        <span>Publishing to {selectedPlatform}...</span>
                      </>
                    ) : (
                      <span>Post Now</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublishModal;