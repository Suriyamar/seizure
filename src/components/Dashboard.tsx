import { useState, useEffect } from 'react';
import { Upload, LogOut, FileText, Clock, CheckCircle, XCircle, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, EEGAnalysis } from '../lib/supabase';
import { FileUpload } from './FileUpload';
import { AnalysisLoading } from './AnalysisLoading';
import { ResultsView } from './ResultsView';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [analyses, setAnalyses] = useState<EEGAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'upload' | 'analyzing' | 'results'>('dashboard');
  const [currentAnalysis, setCurrentAnalysis] = useState<EEGAnalysis | null>(null);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = async () => {
    try {
      const { data, error } = await supabase
        .from('eeg_analyses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnalyses(data || []);
    } catch (error) {
      console.error('Error loading analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      const { data, error } = await supabase
        .from('eeg_analyses')
        .insert([
          {
            user_id: user?.id,
            filename: file.name,
            file_size: file.size,
            status: 'processing',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setCurrentAnalysis(data);
      setView('analyzing');

      setTimeout(async () => {
        const results = simulateAnalysis();

        const { data: updated, error: updateError } = await supabase
          .from('eeg_analyses')
          .update({
            status: 'completed',
            ...results,
          })
          .eq('id', data.id)
          .select()
          .single();

        if (updateError) throw updateError;

        setCurrentAnalysis(updated);
        setView('results');
        await loadAnalyses();
      }, 8000);
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const simulateAnalysis = () => {
    const seizureDetected = Math.random() > 0.5;
    return {
      seizure_detected: seizureDetected,
      confidence_score: parseFloat((85 + Math.random() * 10).toFixed(2)),
      loso_accuracy: parseFloat((88 + Math.random() * 8).toFixed(2)),
      loso_precision: parseFloat((86 + Math.random() * 10).toFixed(2)),
      loso_recall: parseFloat((84 + Math.random() * 12).toFixed(2)),
      svm_accuracy: parseFloat((90 + Math.random() * 7).toFixed(2)),
      svm_precision: parseFloat((89 + Math.random() * 8).toFixed(2)),
      svm_recall: parseFloat((87 + Math.random() * 10).toFixed(2)),
      cnn_accuracy: parseFloat((92 + Math.random() * 6).toFixed(2)),
      cnn_precision: parseFloat((91 + Math.random() * 7).toFixed(2)),
      cnn_recall: parseFloat((90 + Math.random() * 8).toFixed(2)),
      rnn_accuracy: parseFloat((91 + Math.random() * 7).toFixed(2)),
      rnn_precision: parseFloat((90 + Math.random() * 8).toFixed(2)),
      rnn_recall: parseFloat((89 + Math.random() * 9).toFixed(2)),
    };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  if (view === 'upload') {
    return (
      <FileUpload
        onFileSelect={handleFileUpload}
        onBack={() => setView('dashboard')}
      />
    );
  }

  if (view === 'analyzing' && currentAnalysis) {
    return <AnalysisLoading analysis={currentAnalysis} />;
  }

  if (view === 'results' && currentAnalysis) {
    return (
      <ResultsView
        analysis={currentAnalysis}
        onBack={() => setView('dashboard')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                EEG Analysis
              </h1>
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={() => setView('upload')}
            className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transform transition-all hover:scale-[1.02] shadow-lg"
          >
            <Upload className="w-5 h-5" />
            Upload New EEG File
          </button>
        </div>

        <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Analysis History</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-4 text-gray-600">Loading analyses...</p>
            </div>
          ) : analyses.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No analyses yet. Upload your first EEG file to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {analyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => {
                    if (analysis.status === 'completed') {
                      setCurrentAnalysis(analysis);
                      setView('results');
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      {getStatusIcon(analysis.status)}
                      <div>
                        <h3 className="font-semibold text-gray-900">{analysis.filename}</h3>
                        <p className="text-sm text-gray-500">
                          {new Date(analysis.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {analysis.status === 'completed' && analysis.seizure_detected !== null && (
                        <div
                          className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            analysis.seizure_detected
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {analysis.seizure_detected ? 'Seizure Detected' : 'No Seizure'}
                        </div>
                      )}
                      <span className="text-sm text-gray-500 capitalize">{analysis.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
