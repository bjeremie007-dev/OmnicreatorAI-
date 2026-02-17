import { GoogleGenAI, HarmCategory, HarmBlockThreshold, Modality } from "@google/genai";
import { GenerationConfig, MediaType, ModelProvider, AudioType } from "../types";

// Helper to ensure API key is selected for Veo models
export const ensureApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      if (win.aistudio.openSelectKey) {
        await win.aistudio.openSelectKey();
      } else {
        throw new Error("AI Studio Key Selection not available.");
      }
    }
  }
};

// Initialize Client (call this inside functions to ensure latest key)
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key might be missing or not yet injected.");
  }
  return new GoogleGenAI({ apiKey: apiKey });
};

// Standard Safety Config - STRICT
const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
];

export const generateContent = async (config: GenerationConfig): Promise<string> => {
  await ensureApiKey();
  const ai = getClient();

  if (config.mediaType === MediaType.IMAGE) {
    return generateImage(ai, config);
  } else if (config.mediaType === MediaType.VIDEO) {
    return generateVideo(ai, config);
  } else {
    return generateAudio(ai, config);
  }
};

// --- AUDIO HELPERS ---

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

const pcmToWav = (pcmData: Uint8Array, sampleRate: number = 24000, numChannels: number = 1): Blob => {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const totalDataLen = pcmData.length;
  const dataLen = totalDataLen; 

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLen, true);

  return new Blob([header, pcmData], { type: 'audio/wav' });
};

const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// --- GENERATORS ---

const generateAudio = async (ai: GoogleGenAI, config: GenerationConfig): Promise<string> => {
  // If request is for Music or SFX, we'll return a simulated asset for demo purposes
  // as the primary Gemini TTS model is optimized for speech.
  if (config.audioType !== AudioType.VOICEOVER) {
    // Simulate latency
    await new Promise(resolve => setTimeout(resolve, 2000));
    if (config.audioType === AudioType.MUSIC) {
      // Sample copyright-free music URL
      return "https://cdn.pixabay.com/download/audio/2022/03/24/audio_1c7b84826b.mp3"; 
    } else {
      // Sample SFX URL
      return "https://cdn.pixabay.com/download/audio/2022/03/10/audio_51c890766a.mp3";
    }
  }

  // Generate Voiceover using Gemini TTS
  const model = "gemini-2.5-flash-preview-tts";
  const response = await ai.models.generateContent({
    model,
    contents: { parts: [{ text: config.prompt }] },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: config.voiceName || 'Kore' }
        }
      },
      safetySettings: SAFETY_SETTINGS
    }
  });

  const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!audioData) {
    throw new Error("Failed to generate audio content.");
  }

  // Convert Raw PCM to WAV
  const pcmBytes = base64ToUint8Array(audioData);
  const wavBlob = pcmToWav(pcmBytes);
  
  return URL.createObjectURL(wavBlob);
};

const generateImage = async (ai: GoogleGenAI, config: GenerationConfig): Promise<string> => {
  let model = 'gemini-3-pro-image-preview'; // Default High Quality
  
  // Logic for Nano Banana (Fast)
  if (config.modelProvider === ModelProvider.NANO_BANANA) {
    model = 'gemini-2.5-flash-image';
  }

  let finalPrompt = config.prompt;
  
  // Adjust prompt for simulated providers to maintain illusion or style
  if (config.modelProvider === ModelProvider.MIDJOURNEY) {
    finalPrompt = `${config.prompt} --v 6 --style raw`;
  } else if (config.modelProvider === ModelProvider.LEONARDO) {
    finalPrompt = `(Leonardo Phoenix Style) ${config.prompt}`;
  }

  let contents: any = {
    parts: [{ text: finalPrompt }]
  };

  if (config.baseImage) {
    contents.parts.unshift({
      inlineData: {
        mimeType: 'image/png', 
        data: config.baseImage.split(',')[1] 
      }
    });
  }

  // Prepare Config
  // NOTE: 'gemini-2.5-flash-image' (Nano Banana) does NOT support imageSize.
  // 'gemini-3-pro-image-preview' DOES support imageSize.
  const imageConfig: any = {
    aspectRatio: config.aspectRatio as any || "1:1",
  };

  if (model === 'gemini-3-pro-image-preview') {
    imageConfig.imageSize = "1K";
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      imageConfig,
      safetySettings: SAFETY_SETTINGS
    }
  });

  if (!response.candidates || response.candidates.length === 0 || !response.candidates[0].content) {
     throw new Error("Generation blocked by AI Safety Guidelines. Please revise your prompt to align with our Content Policy.");
  }

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated.");
};

const generateVideo = async (ai: GoogleGenAI, config: GenerationConfig): Promise<string> => {
  let model = 'veo-3.1-fast-generate-preview';
  
  if (config.modelProvider === ModelProvider.VEO_3) {
    model = 'veo-3.1-generate-preview';
  } else {
    model = 'veo-3.1-fast-generate-preview';
  }
  
  const options: any = {
    model,
    prompt: config.prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: config.aspectRatio || '16:9',
      safetySettings: SAFETY_SETTINGS
    }
  };

  if (config.baseImage) {
    options.image = {
      mimeType: 'image/png',
      imageBytes: config.baseImage.split(',')[1]
    };
  }

  let operation = await ai.models.generateVideos(options);

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  
  if (!videoUri) {
     throw new Error("Video generation failed. This may be due to safety filters regarding public figures or prohibited content.");
  }

  const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    throw new Error(`Failed to download video: ${response.statusText}`);
  }
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};