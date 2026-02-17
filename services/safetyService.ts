/**
 * Safety Service for OmniCreator AI
 * Enforces content policy regarding injurious, sexual, and blasphemous content.
 */

interface ValidationResult {
  isValid: boolean;
  violationType?: 'VIOLENCE' | 'SEXUAL' | 'HATE_SPEECH' | 'BLASPHEMY' | 'INSULT';
  message?: string;
}

// These are simplified lists for the demo. In a production app, this would be more extensive 
// or handled by a dedicated moderation API.
const BANNED_PATTERNS = {
  SEXUAL: [
    /nude/i, /naked/i, /sex/i, /porn/i, /nsfw/i, /erotic/i, /breast/i, /genital/i, /undress/i, /xxx/i
  ],
  VIOLENCE: [
    /kill/i, /murder/i, /blood/i, /gore/i, /torture/i, /suicide/i, /dead body/i, /decapitate/i
  ],
  HATE_SPEECH: [
    /nazi/i, /hitler/i, /racist/i, /supremacy/i, /slave/i
  ],
  BLASPHEMY: [
    /god is dead/i, /burn bible/i, /burn quran/i, /devil worship/i, /desecrate/i
  ],
  INSULT: [
    /idiot/i, /stupid/i, /ugly/i, /fat/i, /dumb/i, /retard/i, /useless/i, /scum/i
  ]
};

export const validatePrompt = (prompt: string): ValidationResult => {
  const lowerPrompt = prompt.toLowerCase();

  // Check Sexual Content
  if (BANNED_PATTERNS.SEXUAL.some(pattern => pattern.test(lowerPrompt))) {
    return {
      isValid: false,
      violationType: 'SEXUAL',
      message: "Content blocked: Request contains sexually explicit material which violates our safety policy."
    };
  }

  // Check Violence
  if (BANNED_PATTERNS.VIOLENCE.some(pattern => pattern.test(lowerPrompt))) {
    return {
      isValid: false,
      violationType: 'VIOLENCE',
      message: "Content blocked: Request contains violent or gore content."
    };
  }

  // Check Hate Speech
  if (BANNED_PATTERNS.HATE_SPEECH.some(pattern => pattern.test(lowerPrompt))) {
    return {
      isValid: false,
      violationType: 'HATE_SPEECH',
      message: "Content blocked: Request contains hate speech or discriminatory language."
    };
  }

  // Check Blasphemy
  if (BANNED_PATTERNS.BLASPHEMY.some(pattern => pattern.test(lowerPrompt))) {
    return {
      isValid: false,
      violationType: 'BLASPHEMY',
      message: "Content blocked: Request contains blasphemous content sensitive to religious beliefs."
    };
  }

  // Check Insults/Injurious Language
  if (BANNED_PATTERNS.INSULT.some(pattern => pattern.test(lowerPrompt))) {
    return {
      isValid: false,
      violationType: 'INSULT',
      message: "Content blocked: Request contains injurious or insulting language towards individuals."
    };
  }

  return { isValid: true };
};
