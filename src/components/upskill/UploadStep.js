import React from 'react'
import { Upload, FileText, Loader2 } from 'lucide-react'

export default function UploadStep({ 
  uploadedResume, 
  isProcessing, 
  onFileUpload, 
  fileInputRef 
}) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h3 className="text-3xl font-bold text-white font-cyber neon-text-blue">
          Upload Your Current Resume
        </h3>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto font-tech">
          Upload your resume in PDF, DOC, or TXT format. Our AI will analyze and enhance it for better job matching.
        </p>
      </div>

      <div
        className={`border-2 border-dashed rounded-2xl p-16 transition-all duration-300 text-center ${
          isProcessing
            ? 'border-blue-400 bg-blue-50/5'
            : uploadedResume
            ? 'border-green-400 bg-green-50/5'
            : 'border-gray-400 bg-gray-50/5 hover:border-blue-400 hover:bg-blue-50/5 cursor-pointer'
        }`}
        onClick={() => !isProcessing && !uploadedResume && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={onFileUpload}
          className="hidden"
        />

        <div className="flex flex-col items-center space-y-6">
          <div className={`p-6 rounded-full transition-all duration-300 ${
            isProcessing
              ? 'bg-blue-100'
              : uploadedResume
              ? 'bg-green-100'
              : 'bg-gray-100 group-hover:bg-blue-100'
          }`}>
            {isProcessing ? (
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            ) : (
              <Upload className="w-12 h-12 text-blue-600" />
            )}
          </div>

          <div className="space-y-3">
            <p className="text-xl font-semibold text-gray-800">
              {isProcessing ? 'Processing your resume...' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Supports PDF, DOC, DOCX, and TXT files up to 10MB
            </p>
          </div>
        </div>
      </div>

      {uploadedResume && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 max-w-md mx-auto">
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 p-3 rounded-full">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-green-800">{uploadedResume.name}</h4>
              <div className="flex items-center space-x-4 text-sm text-green-600 mt-1">
                <span>{(uploadedResume.size / 1024 / 1024).toFixed(1)} MB</span>
                <span>•</span>
                <span>{uploadedResume.type || 'Unknown type'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}