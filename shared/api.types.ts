export interface AskRequest {
  question: string;
  lang: 'en' | 'hinglish';
  cardIds: string[];
}
export interface AskResponse {
  text: string;
  model: string;
}
export interface ApiError {
  error: string;
}
