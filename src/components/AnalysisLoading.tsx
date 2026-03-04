import { useState, useEffect } from 'react';
import { Activity, Brain, BarChart3, Network } from 'lucide-react';
import { EEGAnalysis } from '../lib/supabase';

interface AnalysisLoadingProps {
  analysis: EEGAnalysis;
}

const steps = [
  { name: 'Loading EEG Data', icon: Activity, duration: 1500 },
  { name: 'LOSO Validation', icon: BarChart3, duration: 2000 },
  { name: 'SVM Classification', icon: Brain, duration: 1500 },
  { name: 'CNN Analysis', icon: Network, duration: 2000 },
  { name: 'RNN Processing', icon: Network, duration: 1000 },
];

export function AnalysisLoading({ analysis }: AnalysisLoadingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let totalTime = 0;
    steps.forEach((step, index) => {
      setTimeout(() => {
        setCurrentStep(index + 1);
      }, totalTime);
      totalTime += step.duration;
    });

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 80);

    return () => clearInterval(progressInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4 animate-pulse">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Analyzing EEG Data
            </h1>
            <p className="text-gray-600">{analysis.filename}</p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm font-medium text-gray-700">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep - 1;
              const isCompleted = index < currentStep - 1;

              return (
                <div
                  key={step.name}
                  className={`flex items-center gap-4 p-4 rounded-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-blue-50 border-2 border-blue-500 scale-[1.02]'
                      : isCompleted
                      ? 'bg-green-50 border-2 border-green-500'
                      : 'bg-gray-50 border-2 border-gray-200'
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive
                        ? 'bg-blue-500 animate-pulse'
                        : isCompleted
                        ? 'bg-green-500'
                        : 'bg-gray-300'
                    }`}
                  >
                    {isActive ? (
                      <Icon className="w-5 h-5 text-white animate-spin" />
                    ) : isCompleted ? (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <Icon className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <span
                    className={`font-semibold ${
                      isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}
                  >
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-blue-700">
                Processing with advanced ML algorithms
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
