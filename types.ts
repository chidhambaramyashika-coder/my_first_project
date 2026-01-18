
export interface LoveNote {
  id: string;
  text: string;
  category: 'romantic' | 'friendly' | 'supportive' | 'motivation' | 'affection';
  timestamp: Date;
}

export interface AppState {
  notes: LoveNote[];
  isLoading: boolean;
  error: string | null;
}
