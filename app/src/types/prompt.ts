export type AIPlatform = 
  | 'chatgpt'
  | 'claude'
  | 'gemini'
  | 'copilot'
  | 'perplexity'
  | 'midjourney'
  | 'dalle'
  | 'stable-diffusion'
  | 'other';

export interface Prompt {
  id: string;
  title: string;
  content: string;
  tags: string[];
  aiPlatform: AIPlatform;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  // rating information (5‑star scale)
  ratingCount?: number;   // number of ratings received
  ratingSum?: number;     // sum of star values, used to compute average
  ratingAvg?: number;     // average rating, derived
  userRating?: number;    // rating given by the current user (1‑5)
}

export interface PromptFormData {
  title: string;
  content: string;
  tags: string[];
  aiPlatform: AIPlatform;
}

export const AI_PLATFORMS: { value: AIPlatform; label: string; color: string }[] = [
  { value: 'chatgpt', label: 'ChatGPT', color: '#10a37f' },
  { value: 'claude', label: 'Claude', color: '#cc785c' },
  { value: 'gemini', label: 'Gemini', color: '#4285f4' },
  { value: 'copilot', label: 'Copilot', color: '#00a4ef' },
  { value: 'perplexity', label: 'Perplexity', color: '#1db954' },
  { value: 'midjourney', label: 'Midjourney', color: '#1a1a2e' },
  { value: 'dalle', label: 'DALL-E', color: '#ff6b6b' },
  { value: 'stable-diffusion', label: 'Stable Diffusion', color: '#ff9f43' },
  { value: 'other', label: 'Other', color: '#6c757d' },
];
