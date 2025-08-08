import React, { useState } from 'react'
import { Sparkles, Download, Eye, Copy, RefreshCw, Loader2 } from 'lucide-react'
import Button from '../../ui/Button'

export default function EnhancementStep({
  enhancedResume,
  selectedTemplate,
  setSelectedTemplate,
  showPreview,
  setShowPreview,
  isProcessing,
  latexCode,
  isLatexReady,
  onEnhance,
  onGenerateResume,
  onDownloadPDF,
  onCopyLatex,
  onDownloadLatex,
  onStartOver,
  resumeTemplates = {}
}) {
  const [previewMode, setPreviewMode] = useState('latex') // 'latex' | 'enhanced'
  const templateOptions = [
    { value: 'modern', label: 'Modern Professional' },
    { value: 'classic', label: 'Classic Professional' },
    { value: 'creative', label: 'Creative Modern' },
    { value: 'academic', label: 'Academic Research' }
  ]

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h3 className="text-3xl font-bold text-white font-cyber neon-text-blue">
          AI-Enhanced Resume
        </h3>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto font-tech">
          Your resume has been enhanced with AI-powered improvements for better job matching.
        </p>
      </div>

      {!enhancedResume && (
        <div className="flex justify-center">
          <Button
            onClick={onEnhance}
            disabled={isProcessing}
            className="bg-gradient-to-r from-cyber-purple to-cyber-blue hover:from-cyber-purple/80 hover:to-cyber-blue/80 text-white px-8 py-3 rounded-lg font-tech font-semibold transition-all duration-200 flex items-center space-x-2 shadow-neon disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Enhancing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>✨ Enhance Resume</span>
              </>
            )}
          </Button>
        </div>
      )}

      {enhancedResume && (
        <div className="space-y-6">
          {/* Template Selection */}
          <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-6">
            <h4 className="text-xl font-bold text-white font-cyber mb-4">Choose Template</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {templateOptions.map((template) => (
                <button
                  key={template.value}
                  onClick={() => setSelectedTemplate(template.value)}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    selectedTemplate === template.value
                      ? 'border-cyber-blue bg-cyber-blue/20 text-cyber-blue'
                      : 'border-gray-600 bg-dark-700 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="text-sm font-semibold">{template.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Enhanced Content Preview */}
          <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-white font-cyber">Enhanced Content</h4>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowPreview(showPreview === 'visual' ? false : 'visual')}
                  className="px-4 py-2 bg-dark-700 border border-gray-600 text-gray-300 rounded-lg hover:bg-dark-600 transition-all duration-200 flex items-center space-x-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {showPreview === 'visual' && enhancedResume && (
              <div className="bg-dark-700 border border-gray-600 rounded-lg p-6 max-h-96 overflow-y-auto">
                <div className="prose prose-invert max-w-none">
                  {/* Basic content display */}
                  <div className="space-y-4">
                    {enhancedResume.personalInfo && (
                      <div>
                        <h3 className="text-white font-bold">{enhancedResume.personalInfo.name || 'Name'}</h3>
                        <p className="text-gray-300">{enhancedResume.personalInfo.email || 'email@example.com'}</p>
                      </div>
                    )}
                    
                    {enhancedResume.summary && (
                      <div>
                        <h4 className="text-cyber-blue font-semibold">Professional Summary</h4>
                        <p className="text-gray-300 text-sm">{enhancedResume.summary}</p>
                      </div>
                    )}

                    {enhancedResume.experience && enhancedResume.experience.length > 0 && (
                      <div>
                        <h4 className="text-cyber-blue font-semibold">Experience</h4>
                        {enhancedResume.experience.slice(0, 2).map((exp, idx) => (
                          <div key={idx} className="mb-3">
                            <div className="text-white font-medium">{exp.title || 'Job Title'}</div>
                            <div className="text-gray-400 text-sm">{exp.company || 'Company'}</div>
                            {exp.description && (
                              <p className="text-gray-300 text-sm mt-1">{exp.description.substring(0, 150)}...</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {enhancedResume.skills && enhancedResume.skills.length > 0 && (
                      <div>
                        <h4 className="text-cyber-blue font-semibold">Skills</h4>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {enhancedResume.skills.slice(0, 8).map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-cyber-blue/20 text-cyber-blue rounded text-sm">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Source & Data Preview */}
          <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-white font-cyber">Source & Data Preview</h4>
              <div className="inline-flex bg-dark-900 border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setPreviewMode('latex')}
                  className={`px-3 py-1 text-sm ${previewMode === 'latex' ? 'bg-dark-700 text-white' : 'text-gray-300 hover:text-white'}`}
                >
                  LaTeX Source
                </button>
                <button
                  onClick={() => setPreviewMode('enhanced')}
                  className={`px-3 py-1 text-sm ${previewMode === 'enhanced' ? 'bg-dark-700 text-white' : 'text-gray-300 hover:text-white'}`}
                >
                  Enhanced Data
                </button>
              </div>
            </div>

            {previewMode === 'latex' ? (
              <div className="relative">
                <pre className="bg-black text-green-400 p-4 rounded-lg text-sm overflow-x-auto max-h-96 border border-gray-700 shadow-inner font-mono leading-relaxed">
{isLatexReady ? latexCode : '/* Generate to view LaTeX source */'}
                </pre>
                <div className="flex gap-3 mt-4">
                  <Button onClick={onCopyLatex} variant="outline" size="sm" disabled={!isLatexReady} className="flex-1">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Code
                  </Button>
                  <Button onClick={onDownloadLatex} variant="outline" size="sm" disabled={!isLatexReady} className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Download .tex
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <pre className="bg-dark-900 text-gray-200 p-4 rounded-lg text-sm overflow-x-auto max-h-96 border border-gray-700 shadow-inner font-mono leading-relaxed">
{JSON.stringify(enhancedResume || {}, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              onClick={onGenerateResume}
              disabled={isProcessing}
              className="bg-gradient-to-r from-cyber-purple to-cyber-blue hover:from-cyber-purple/80 hover:to-cyber-blue/80 text-white px-6 py-3 rounded-lg font-tech font-semibold transition-all duration-200 flex items-center space-x-2 shadow-neon disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate LaTeX</span>
                </>
              )}
            </Button>

            <Button
              onClick={onDownloadPDF}
              disabled={isProcessing || !isLatexReady}
              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-tech font-semibold transition-all duration-200 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </Button>

            <button
              onClick={onCopyLatex}
              disabled={isProcessing || !isLatexReady}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{isProcessing ? 'Copying...' : (isLatexReady ? 'Copy LaTeX Code' : 'Generate first')}</span>
            </button>

            <button
              onClick={onStartOver}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-700 transition-colors px-4 py-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Start Over</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}