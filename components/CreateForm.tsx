import React, { useRef, useState, useEffect } from 'react';
import { Image as ImageIcon, Video, Upload, Wand2, Loader2, PlayCircle, Clock, Sparkles, Cpu, Stamp, ShieldCheck, Lightbulb, User, Flame, Lock, Music } from 'lucide-react';
import { GenerationConfig, MediaType, ModelProvider, PlanTier, AudioType } from '../types';

interface CreateFormProps {
  isGenerating: boolean;
  onGenerate: (config: GenerationConfig) => void;
  userPlan?: PlanTier;
  onUpgradeRequest?: () => void;
}

const VIDEO_MODELS = [
  ModelProvider.VEO_3,
  ModelProvider.SORA_2,
  ModelProvider.KLING_AI,
  ModelProvider.HIGHLIGHTS,
  ModelProvider.HEYGEN,
  ModelProvider.HAILUO,
  ModelProvider.FLOW,
];

const IMAGE_MODELS = [
  ModelProvider.GEMINI,
  ModelProvider.NANO_BANANA,
  ModelProvider.MIDJOURNEY,
  ModelProvider.LEONARDO,
];

// Simulated Database of 200+ Viral Niches
const VIRAL_NICHES = [
  // --- TIER 1: FREE / BASIC (20 items) ---
  { id: 1, title: "Motivational Quotes", category: "Inspiration", prompt: "Cinematic text overlay of a powerful stoic quote over a dark moody gym workout background, heavy contrast." },
  { id: 2, title: "Oddly Satisfying", category: "Visuals", prompt: "Macro shot of kinetic sand being sliced perfectly, slow motion, high saturation, 4k resolution." },
  { id: 3, title: "Cute Pets", category: "Animals", prompt: "A fluffy golden retriever puppy trying to climb a small step, wholesome lighting, cute music vibe." },
  { id: 4, title: "Life Hacks", category: "DIY", prompt: "Fast-paced demonstration of a clever organization hack using household items, bright lighting." },
  { id: 5, title: "Nature Relax", category: "Nature", prompt: "Drone shot flying over a misty pine forest at sunrise, peaceful and calm atmosphere." },
  { id: 6, title: "Street Food", category: "Food", prompt: "Close up of sizzling street food being prepared in Tokyo, steam rising, vibrant night colors." },
  { id: 7, title: "Tech Gadgets", category: "Tech", prompt: "Futuristic reveal of a transparent smartphone concept, neon lighting, clean studio background." },
  { id: 8, title: "Fitness Tips", category: "Health", prompt: "Perfect form demonstration of a deadlift, anatomical overlay graphics showing muscle engagement." },
  { id: 9, title: "Travel Bucket List", category: "Travel", prompt: "Montage of Santorini, Greece at sunset, white buildings, blue domes, sparkling sea." },
  { id: 10, title: "Daily Facts", category: "Education", prompt: "Did you know? Text appearing over a continuously looping 3D animation of a human brain." },
  { id: 11, title: "ASMR Cooking", category: "Food", prompt: "Silent video focusing on the chopping sounds of fresh vegetables, high quality audio visualization." },
  { id: 12, title: "Gaming Moments", category: "Gaming", prompt: "Highlight reel style clip of a high-octane racing game drift, motion blur, intense speed." },
  { id: 13, title: "Space Facts", category: "Science", prompt: "Zoom out from Earth to the Milky Way, text overlay comparing size of stars." },
  { id: 14, title: "DIY Crafts", category: "Art", prompt: "Time-lapse of painting a galaxy on a denim jacket, acrylics, artistic vibe." },
  { id: 15, title: "Luxury Cars", category: "Auto", prompt: "Cinematic panning shot of a matte black sports car in a tunnel with LED lights reflecting." },
  { id: 16, title: "Funny Fails", category: "Humor", prompt: "A cat miscalculating a jump in slow motion, comedic timing." },
  { id: 17, title: "Meditation Loops", category: "Wellness", prompt: "Infinite loop of water rippling in a zen garden, soft focus." },
  { id: 18, title: "Makeup Transformation", category: "Beauty", prompt: "Before and after transition of a fantasy makeup look, glitter, glamorous lighting." },
  { id: 19, title: "Sneaker Heads", category: "Fashion", prompt: "Rotating 360 view of a rare limited edition sneaker, floating in mid-air." },
  { id: 20, title: "Coffee Art", category: "Lifestyle", prompt: "Barista pouring a complex swan design latte art, top down view, warm cozy coffee shop." },
  
  // --- TIER 2: PRO (+60 items, Total 80) ---
  { id: 21, title: "Crypto News", category: "Finance", prompt: "Holographic chart of Bitcoin price action rising, green candles, futuristic trading UI." },
  { id: 22, title: "AI Tools", category: "Tech", prompt: "Screen recording style showing a new AI tool generating images instantly, fast pace." },
  { id: 23, title: "History Anomalies", category: "History", prompt: "Ken Burns effect on old mysterious photographs from the 1800s, creepy ambient overlay." },
  { id: 24, title: "Psychology Tricks", category: "Education", prompt: "Person speaking to camera explaining a psychological hack to win arguments, text captions." },
  { id: 25, title: "True Crime", category: "Mystery", prompt: "Dark rainy street at night, red police lights reflecting on wet pavement, noir style." },
  { id: 26, title: "Luxury Real Estate", category: "Business", prompt: "Walking tour of a $50M mansion entrance, marble floors, massive chandelier." },
  { id: 27, title: "Stoic Philosophy", category: "Wisdom", prompt: "Marble statue of Marcus Aurelius with rain falling, deep inspirational text about resilience." },
  { id: 28, title: "Micro-Biology", category: "Science", prompt: "Microscope view of colorful bacteria moving, scientific overlay UI." },
  { id: 29, title: "Woodworking", category: "Craft", prompt: "Satisfying close up of chiseling wood shavings, slow motion, bright workshop lighting." }
];

const CreateForm: React.FC<CreateFormProps> = ({ isGenerating, onGenerate, userPlan, onUpgradeRequest }) => {
  const [prompt, setPrompt] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>(MediaType.VIDEO);
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [modelProvider, setModelProvider] = useState<ModelProvider>(ModelProvider.VEO_3);
  const [baseImage, setBaseImage] = useState<string | undefined>(undefined);
  
  // Audio specific states
  const [audioType, setAudioType] = useState<AudioType>(AudioType.VOICEOVER);
  const [voiceName, setVoiceName] = useState<string>('Kore');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Automatically switch model provider when media type changes
  useEffect(() => {
    if (mediaType === MediaType.VIDEO) {
      if (!VIDEO_MODELS.includes(modelProvider)) {
        setModelProvider(ModelProvider.VEO_3);
      }
    } else if (mediaType === MediaType.IMAGE) {
      if (!IMAGE_MODELS.includes(modelProvider)) {
        // Default to Nano Banana for speed if user switches to Image
        setModelProvider(ModelProvider.NANO_BANANA);
      }
    } else if (mediaType === MediaType.AUDIO) {
      setModelProvider(ModelProvider.GEMINI_AUDIO);
    }
  }, [mediaType, modelProvider]);

  const handleGenerate = () => {
    if (!prompt) return;
    onGenerate({
      prompt,
      mediaType,
      aspectRatio,
      modelProvider: mediaType === MediaType.AUDIO ? ModelProvider.GEMINI_AUDIO : modelProvider,
      baseImage,
      audioType: mediaType === MediaType.AUDIO ? audioType : undefined,
      voiceName: mediaType === MediaType.AUDIO && audioType === AudioType.VOICEOVER ? voiceName : undefined
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBaseImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectNiche = (nichePrompt: string) => {
    setPrompt(nichePrompt);
  };

  const availableModels = mediaType === MediaType.VIDEO ? VIDEO_MODELS : IMAGE_MODELS;

  return (
    <div className="flex flex-col h-full overflow-y-auto p-6 text-slate-100">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
          <Wand2 className="text-blue-500" size={24} />
          <span>Studio</span>
        </h2>
        <p className="text-slate-400 text-sm">Create viral content with AI.</p>
      </div>

      <div className="space-y-6">
        {/* Media Type Selection */}
        <div className="flex bg-slate-800 p-1 rounded-lg">
          <button
            onClick={() => setMediaType(MediaType.VIDEO)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              mediaType === MediaType.VIDEO ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Video size={16} /> Video
          </button>
          <button
            onClick={() => setMediaType(MediaType.IMAGE)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              mediaType === MediaType.IMAGE ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon size={16} /> Image
          </button>
          <button
            onClick={() => setMediaType(MediaType.AUDIO)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              mediaType === MediaType.AUDIO ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Music size={16} /> Audio
          </button>
        </div>

        {/* Audio Type Selection (Only for Audio) */}
        {mediaType === MediaType.AUDIO && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Audio Type</label>
            <div className="flex gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-700">
              {Object.values(AudioType).map((type) => (
                <button
                  key={type}
                  onClick={() => setAudioType(type)}
                  className={`flex-1 py-2 px-2 rounded-md text-xs font-medium transition-all ${
                    audioType === type ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Voice Selection (Only for Voiceover) */}
        {mediaType === MediaType.AUDIO && audioType === AudioType.VOICEOVER && (
           <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Voice Model</label>
            <select
              value={voiceName}
              onChange={(e) => setVoiceName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="Kore">Kore (Female, Calm)</option>
              <option value="Puck">Puck (Male, Energetic)</option>
              <option value="Charon">Charon (Male, Deep)</option>
              <option value="Fenrir">Fenrir (Male, Intense)</option>
              <option value="Zephyr">Zephyr (Female, Soft)</option>
            </select>
          </div>
        )}

        {/* Prompt Input */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {mediaType === MediaType.AUDIO ? 'Script / Description' : 'Prompt'}
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              mediaType === MediaType.AUDIO 
                ? "Enter the text to be spoken, or describe the sound..." 
                : "Describe what you want to create..."
            }
            className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none placeholder-slate-500"
          />
        </div>

        {/* Aspect Ratio (Hidden for Audio) */}
        {mediaType !== MediaType.AUDIO && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-3">
              {['9:16', '16:9', '1:1'].map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                    aspectRatio === ratio
                      ? 'border-blue-500 bg-blue-500/10 text-white'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Model Provider (Hidden for Audio) */}
        {mediaType !== MediaType.AUDIO && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Model</label>
            <select
              value={modelProvider}
              onChange={(e) => setModelProvider(e.target.value as ModelProvider)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {availableModels.map((provider) => (
                 <option key={provider} value={provider}>
                   {provider}
                   {provider === ModelProvider.NANO_BANANA ? ' (Fast)' : ''}
                   {provider === ModelProvider.GEMINI ? ' (Pro)' : ''}
                 </option>
              ))}
            </select>
          </div>
        )}

         {/* Image Upload (Hidden for Audio) */}
         {mediaType !== MediaType.AUDIO && (
           <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Reference Image (Optional)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500/50 hover:bg-slate-800/50 transition-all"
              >
                {baseImage ? (
                  <div className="relative w-full h-32">
                     <img src={baseImage} alt="Reference" className="w-full h-full object-cover rounded-lg" />
                     <button 
                       onClick={(e) => { e.stopPropagation(); setBaseImage(undefined); }}
                       className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                     >
                       <ImageIcon size={12} />
                     </button>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Upload className="mx-auto text-slate-500 mb-2" size={24} />
                    <p className="text-xs text-slate-400">Click to upload reference</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                />
              </div>
           </div>
         )}

         {/* Viral Niches (Only for Video/Image) */}
         {mediaType !== MediaType.AUDIO && (
           <div>
              <div className="flex items-center justify-between mb-2">
                 <label className="block text-sm font-medium text-slate-300">Viral Templates</label>
                 <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold">Trending</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {VIRAL_NICHES.map((niche) => (
                  <button
                    key={niche.id}
                    onClick={() => selectNiche(niche.prompt)}
                    className="w-full text-left p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 hover:bg-slate-800 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-slate-200">{niche.title}</span>
                      <span className="text-[10px] text-slate-500 uppercase">{niche.category}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 group-hover:text-slate-300">
                      {niche.prompt}
                    </p>
                  </button>
                ))}
              </div>
           </div>
         )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt}
          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all shadow-lg ${
            isGenerating || !prompt
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-900/20'
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Sparkles size={20} />
              <span>Generate Content</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default CreateForm;