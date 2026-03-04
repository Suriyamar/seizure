import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  email: string;
  created_at: string;
}

export interface EEGAnalysis {
  id: string;
  user_id: string;
  filename: string;
  file_size: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  seizure_detected: boolean | null;
  confidence_score: number | null;
  loso_accuracy: number | null;
  loso_precision: number | null;
  loso_recall: number | null;
  svm_accuracy: number | null;
  svm_precision: number | null;
  svm_recall: number | null;
  cnn_accuracy: number | null;
  cnn_precision: number | null;
  cnn_recall: number | null;
  rnn_accuracy: number | null;
  rnn_precision: number | null;
  rnn_recall: number | null;
  created_at: string;
  updated_at: string;
}
