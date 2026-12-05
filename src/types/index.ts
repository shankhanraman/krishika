export type Lang = 'en' | 'hinglish';
export type Mode = 'offline' | 'online';
export type View = 'home' | 'listening' | 'confirm' | 'symptoms' | 'answer' | 'fallback';
export type MascotState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'unsure' | 'offline';

export interface KBCard {
  id: string;
  crop: string;
  crop_hinglish: string;
  symptom_id: string;
  problem_en: string;
  problem_hinglish: string;
  keywords: string[];
  do_en: string;
  dont_en: string;
  answer_en: string;
  answer_hinglish: string;
  dose_text: string | null;
  chemicals: string[];
  source_name: string;
  source_url: string;
  audio: string | null;
  icon: string;
  reviewed: boolean;
}

export interface Symptom {
  id: string;
  label_en: string;
  label_hinglish: string;
  icon: string;
  crops: string[];
}
export type Synonyms = Record<string, string[]>;

export interface Query {
  text: string;
  via: 'voice' | 'text' | 'picker';
  crop?: string;
  symptomId?: string;
}
export interface Hit {
  card: KBCard;
  score: number;
}
export interface Answer {
  text: string;
  lang: Lang;
  mode: Mode;
  cards: KBCard[];
  usedLLM: boolean;
  guardPassed: boolean;
  audioUrl?: string;
}
