import { ArrowLeft, AlertTriangle, CheckCircle, TrendingUp, Activity } from 'lucide-react';
import { EEGAnalysis } from '../lib/supabase';

interface ResultsViewProps {
  analysis: EEGAnalysis;
  onBack: () => void;
}

export function ResultsView({ analysis, onBack }: ResultsViewProps) {
  const methods = [
    {
      name: 'LOSO Validation',
      description: 'Leave-One-Subject-Out Cross-Validation',
      accuracy: analysis.loso_accuracy,
      precision: analysis.loso_precision,
      recall: analysis.loso_recall,
      color: 'blue',
    },
    {
      name: 'SVM Classification',
      description: 'Support Vector Machine',
      accuracy: analysis.svm_accuracy,
      precision: analysis.svm_precision,
      recall: analysis.svm_recall,
      color: 'green',
    },
    {
      name: 'CNN Analysis',
      description: 'Convolutional Neural Network',
      accuracy: analysis.cnn_accuracy,
      precision: analysis.cnn_precision,
      recall: analysis.cnn_recall,
      color: 'purple',
    },
    {
      name: 'RNN Processing',
      description: 'Recurrent Neural Network',
      accuracy: analysis.rnn_accuracy,
      precision: analysis.rnn_precision,
      recall: analysis.rnn_recall,
      color: 'pink',
    },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600 border-blue-200',
      green: 'from-green-500 to-green-600 border-green-200',
      purple: 'from-purple-500 to-purple-600 border-purple-200',
      pink: 'from-pink-500 to-pink-600 border-pink-200',
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8">
          <div className="text-center space-y-4">
            <div
              className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
                analysis.seizure_detected ? 'bg-red-100' : 'bg-green-100'
              }`}
            >
              {analysis.seizure_detected ? (
                <AlertTriangle className="w-10 h-10 text-red-600" />
              ) : (
                <CheckCircle className="w-10 h-10 text-green-600" />
              )}
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Analysis Results</h1>
            <p className="text-gray-600">{analysis.filename}</p>

            <div
              className={`inline-flex items-center gap-3 px-8 py-4 rounded-xl text-xl font-bold ${
                analysis.seizure_detected
                  ? 'bg-red-100 text-red-700 border-2 border-red-300'
                  : 'bg-green-100 text-green-700 border-2 border-green-300'
              }`}
            >
              {analysis.seizure_detected ? 'Seizure Detected' : 'No Seizure Detected'}
            </div>

            <div className="flex items-center justify-center gap-2 text-gray-700">
              <TrendingUp className="w-5 h-5" />
              <span className="font-semibold">
                Confidence: {analysis.confidence_score}%
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Method Analysis</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {methods.map((method) => (
                <div
                  key={method.name}
                  className="border-2 rounded-xl p-6 hover:shadow-lg transition-all hover:scale-[1.02] bg-gradient-to-br from-white to-gray-50"
                  style={{ borderColor: `var(--${method.color}-200)` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{method.name}</h3>
                      <p className="text-sm text-gray-600">{method.description}</p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getColorClasses(
                        method.color
                      )}`}
                    >
                      {method.accuracy}%
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Accuracy</span>
                        <span className="font-semibold text-gray-900">{method.accuracy}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${getColorClasses(method.color)} rounded-full transition-all`}
                          style={{ width: `${method.accuracy}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Precision</span>
                        <span className="font-semibold text-gray-900">{method.precision}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${getColorClasses(method.color)} rounded-full transition-all`}
                          style={{ width: `${method.precision}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Recall</span>
                        <span className="font-semibold text-gray-900">{method.recall}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${getColorClasses(method.color)} rounded-full transition-all`}
                          style={{ width: `${method.recall}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
            <h3 className="font-bold text-gray-900 mb-3">Analysis Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">File Size:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {(analysis.file_size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div>
                <span className="text-gray-600">Analyzed:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {new Date(analysis.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
