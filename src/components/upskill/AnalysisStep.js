import React from 'react'
import { Brain, Target, BarChart3, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import Button from '../../ui/Button'

export default function AnalysisStep({ 
  jobDescription,
  setJobDescription,
  aiAnalysis,
  isProcessing,
  onAnalyze,
  onNext
}) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h3 className="text-3xl font-bold text-white font-cyber neon-text-blue">
          Job Analysis & Matching
        </h3>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto font-tech">
          Paste the job description to get AI-powered analysis and recommendations.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3 font-tech">
            Job Description (Optional but Recommended)
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full h-40 px-4 py-3 border border-gray-600 rounded-lg bg-dark-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyber-blue focus:border-transparent resize-none font-tech"
            placeholder="Paste the job description here for better analysis and targeting..."
            disabled={isProcessing}
          />
        </div>

        <div className="flex justify-center">
          <Button
            onClick={onAnalyze}
            disabled={isProcessing}
            className="bg-gradient-to-r from-cyber-purple to-cyber-blue hover:from-cyber-purple/80 hover:to-cyber-blue/80 text-white px-8 py-3 rounded-lg font-tech font-semibold transition-all duration-200 flex items-center space-x-2 shadow-neon disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                <span>🧠 Analyze with AI</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {aiAnalysis && (
        <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h4 className="text-xl font-bold text-white font-cyber">AI Analysis Complete</h4>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* ATS Score */}
            <div className="bg-dark-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-cyber-blue" />
                <span className="font-semibold text-white font-tech">ATS Score</span>
              </div>
              <div className="text-2xl font-bold text-cyber-blue">
                {aiAnalysis.atsScore || 0}/100
              </div>
              <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
                <div 
                  className="bg-gradient-to-r from-cyber-purple to-cyber-blue h-2 rounded-full"
                  style={{ width: `${aiAnalysis.atsScore || 0}%` }}
                ></div>
              </div>
            </div>

            {/* Overall Score */}
            <div className="bg-dark-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center space-x-2 mb-2">
                <BarChart3 className="w-5 h-5 text-cyber-purple" />
                <span className="font-semibold text-white font-tech">Overall Score</span>
              </div>
              <div className="text-2xl font-bold text-cyber-purple">
                {aiAnalysis.overallScore || 0}/100
              </div>
              <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
                <div 
                  className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full"
                  style={{ width: `${aiAnalysis.overallScore || 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Strengths & Gaps */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-semibold text-green-400 flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Strengths</span>
              </h5>
              <ul className="space-y-1">
                {(aiAnalysis.strengths || []).slice(0, 3).map((strength, idx) => (
                  <li key={idx} className="text-gray-300 text-sm font-tech">• {strength}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="font-semibold text-orange-400 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4" />
                <span>Areas to Improve</span>
              </h5>
              <ul className="space-y-1">
                {(aiAnalysis.skillGaps || []).slice(0, 3).map((gap, idx) => (
                  <li key={idx} className="text-gray-300 text-sm font-tech">• {gap}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Keywords */}
          {aiAnalysis.keywordMatch && aiAnalysis.keywordMatch.length > 0 && (
            <div className="space-y-3">
              <h5 className="font-semibold text-cyber-blue">Matched Keywords</h5>
              <div className="flex flex-wrap gap-2">
                {aiAnalysis.keywordMatch.slice(0, 6).map((keyword, idx) => (
                  <span key={idx} className="px-3 py-1 bg-cyber-blue/20 text-cyber-blue rounded-full text-sm font-tech border border-cyber-blue/30">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Button
              onClick={onNext}
              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-tech font-semibold transition-all duration-200"
            >
              Continue to Enhancement →
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}