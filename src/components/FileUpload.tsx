import { useState, useRef } from 'react';
import { Upload, File, ArrowLeft, X } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onBack: () => void;
}

export function FileUpload({ onFileSelect, onBack }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.edf')) {
        setSelectedFile(file);
      } else {
        alert('Please upload a .edf file');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.edf')) {
        setSelectedFile(file);
      } else {
        alert('Please upload a .edf file');
      }
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Upload EEG File
            </h1>
            <p className="text-gray-600">
              Upload your .edf file for comprehensive seizure detection analysis
            </p>
          </div>

          <div
            className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
              dragActive
                ? 'border-blue-500 bg-blue-50 scale-[1.02]'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".edf"
              onChange={handleChange}
              className="hidden"
            />

            {selectedFile ? (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-50 rounded-lg">
                  <File className="w-6 h-6 text-blue-600" />
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="ml-4 p-1 hover:bg-blue-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full">
                  <Upload className="w-10 h-10 text-gray-400" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900 mb-1">
                    Drop your .edf file here
                  </p>
                  <p className="text-gray-500">or</p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 transform transition-all hover:scale-[1.02] shadow-lg"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>

          {selectedFile && (
            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 transform transition-all hover:scale-[1.02] shadow-lg"
            >
              Start Analysis
            </button>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Analysis Methods</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• LOSO (Leave-One-Subject-Out) Cross-Validation</li>
              <li>• SVM (Support Vector Machine) Classification</li>
              <li>• CNN (Convolutional Neural Network) Analysis</li>
              <li>• RNN (Recurrent Neural Network) Processing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
