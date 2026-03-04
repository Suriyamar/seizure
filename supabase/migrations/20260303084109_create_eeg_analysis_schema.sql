/*
  # EEG Seizure Detection Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `created_at` (timestamptz)
    
    - `eeg_analyses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `filename` (text)
      - `file_size` (bigint)
      - `status` (text: 'pending', 'processing', 'completed', 'failed')
      - `seizure_detected` (boolean, nullable)
      - `confidence_score` (numeric, nullable)
      - `loso_accuracy` (numeric, nullable)
      - `loso_precision` (numeric, nullable)
      - `loso_recall` (numeric, nullable)
      - `svm_accuracy` (numeric, nullable)
      - `svm_precision` (numeric, nullable)
      - `svm_recall` (numeric, nullable)
      - `cnn_accuracy` (numeric, nullable)
      - `cnn_precision` (numeric, nullable)
      - `cnn_recall` (numeric, nullable)
      - `rnn_accuracy` (numeric, nullable)
      - `rnn_precision` (numeric, nullable)
      - `rnn_recall` (numeric, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create eeg_analyses table
CREATE TABLE IF NOT EXISTS eeg_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  filename text NOT NULL,
  file_size bigint NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  seizure_detected boolean,
  confidence_score numeric(5,2),
  loso_accuracy numeric(5,2),
  loso_precision numeric(5,2),
  loso_recall numeric(5,2),
  svm_accuracy numeric(5,2),
  svm_precision numeric(5,2),
  svm_recall numeric(5,2),
  cnn_accuracy numeric(5,2),
  cnn_precision numeric(5,2),
  cnn_recall numeric(5,2),
  rnn_accuracy numeric(5,2),
  rnn_precision numeric(5,2),
  rnn_recall numeric(5,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE eeg_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analyses"
  ON eeg_analyses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses"
  ON eeg_analyses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses"
  ON eeg_analyses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses"
  ON eeg_analyses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for eeg_analyses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_eeg_analyses_updated_at'
  ) THEN
    CREATE TRIGGER update_eeg_analyses_updated_at
      BEFORE UPDATE ON eeg_analyses
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;