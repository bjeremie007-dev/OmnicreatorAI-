export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO'
}

export enum AudioType {
  VOICEOVER = 'Voiceover',
  MUSIC = 'Music',
  SOUND_EFFECT = 'Sound Effect'
}

export enum ModelProvider {
  // Video Models
  VEO_3 = 'Veo 3',
  SORA_2 = 'Sora 2',
  KLING_AI = 'Kling AI',
  HIGHLIGHTS = 'Highlights',
  HEYGEN = 'HeyGen',
  HAILUO = 'Hailuo',
  FLOW = 'Flow',
  
  // Image Models
  GEMINI = 'Gemini Pro', // Previously just Gemini
  NANO_BANANA = 'Nano Banana', // New Addition
  LEONARDO = 'Leonardo',
  MIDJOURNEY = 'Midjourney',

  // Audio Models
  GEMINI_AUDIO = 'Gemini Audio'
}

export interface GeneratedMedia {
  id: string;
  type: MediaType;
  url: string;
  prompt: string;
  createdAt: number;
  aspectRatio?: string;
  modelProvider: ModelProvider;
  watermark?: string;
  audioType?: AudioType;
}

export enum SocialPlatform {
  YOUTUBE_SHORTS = 'YouTube Shorts',
  TIKTOK = 'TikTok',
  INSTAGRAM = 'Instagram',
  FACEBOOK = 'Facebook'
}

export interface GenerationConfig {
  prompt: string;
  mediaType: MediaType;
  aspectRatio: string;
  duration?: number;
  baseImage?: string;
  modelProvider: ModelProvider;
  watermark?: string;
  // Audio specifics
  audioType?: AudioType;
  voiceName?: string;
}

// --- Auth Types ---

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  provider: 'google' | 'apple';
}

// --- Admin / Financial Types ---

export interface AdminPaymentConfig {
  paypalEmail: string;
  stripePublicKey: string;
  bankAccountName: string;
  bankIBAN: string;
  isEnabled: boolean;
}

// --- Subscription Types ---

export enum PlanTier {
  FREE = 'Free',
  BASIC = 'Basic',
  PRO = 'Pro',
  ENTERPRISE = 'Enterprise'
}

export interface PlanDetails {
  id: PlanTier;
  name: string;
  limit: number; // Monthly video/image limit
  priceUSD: number;
  priceEUR: number;
  features: string[];
}

export const SUBSCRIPTION_PLANS: Record<PlanTier, PlanDetails> = {
  [PlanTier.FREE]: {
    id: PlanTier.FREE,
    name: 'Free Trial',
    limit: 2,
    priceUSD: 0,
    priceEUR: 0,
    features: ['2 Free Generations', 'Standard Speed', 'Watermarked']
  },
  [PlanTier.BASIC]: {
    id: PlanTier.BASIC,
    name: 'Creator Basic',
    limit: 150,
    priceUSD: 9.99,
    priceEUR: 9.49,
    features: ['150 Generations/mo', 'High Priority', 'No Watermark Required', '720p Video']
  },
  [PlanTier.PRO]: {
    id: PlanTier.PRO,
    name: 'Creator Pro',
    limit: 350,
    priceUSD: 19.99,
    priceEUR: 18.99,
    features: ['350 Generations/mo', 'Turbo Speed', 'Commercial License', '1080p Video']
  },
  [PlanTier.ENTERPRISE]: {
    id: PlanTier.ENTERPRISE,
    name: 'Agency / Enterprise',
    limit: Infinity,
    priceUSD: 49.99,
    priceEUR: 47.49,
    features: ['Unlimited Generations', 'Dedicated Support', 'API Access', '4K Video']
  }
};