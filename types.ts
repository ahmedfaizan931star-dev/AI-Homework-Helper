export interface Subject {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export type ResponseMode = 'quick' | 'deep';
export type AspectRatio = '1:1' | '16:9' | '9:16';

export interface HistoryItem {
  id: string;
  question: string; // The prompt for text or image
  answer: string; // The markdown text OR the base64 data URL for the image
  subject: Subject;
  timestamp: number;
  isImage: boolean;
  mode?: ResponseMode;
  aspectRatio?: AspectRatio;
}
