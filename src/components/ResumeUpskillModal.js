import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { 
  Brain, Sparkles, X, Loader2
} from 'lucide-react';
import { useFeatureAccess, FEATURES } from '@/hooks/useFeatureAccess';
import { authManager } from '@/lib/auth';

// Import modular components
import UploadStep from './upskill/UploadStep';
import AnalysisStep from './upskill/AnalysisStep';
import EnhancementStep from './upskill/EnhancementStep';

// Import services
import { pdfExtractor } from '@/lib/pdf-extractor';
import { upskillService } from '@/lib/upskill-service';

// Refactored Resume Upskilling Component
// Uses modular components and services for better maintainability
// Preserves the WORKING PDF extraction (backend + ASCII fallback)

const ResumeUpskillModal = ({ isOpen, onClose, onResumeUploaded }) => {
  // Simplified state management
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [uploadedResume, setUploadedResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [extractedResumeData, setExtractedResumeData] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [enhancedResume, setEnhancedResume] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [showPreview, setShowPreview] = useState(false);
  const [latexCode, setLatexCode] = useState('');
  const [isLatexStale, setIsLatexStale] = useState(true);
  const [error, setError] = useState(null);
  
  const fileInputRef = useRef(null);
  
  // Feature access hook
  const { checkFeatureAccess, PaywallModal } = useFeatureAccess();

  // Effect to reset error when step changes
  useEffect(() => {
    setError(null);
  }, [currentStep]);

  // Set up PDF extractor progress callback
  useEffect(() => {
    pdfExtractor.setProgressCallback(setProcessingMessage);
  }, []);

  // Mark cached LaTeX as stale when inputs that affect it change
  useEffect(() => {
    // If user changes template or new enhancement arrives, require regeneration
    setLatexCode('');
    setIsLatexStale(true);
  }, [selectedTemplate, enhancedResume]);

  // Streamlined event handlers using extracted services
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
    setIsProcessing(true);
    setError(null);
      setUploadedResume(file);

      console.log('📁 Starting file upload and extraction...');
      const extractedContent = await pdfExtractor.extractFileContent(file);
      
      if (!extractedContent || extractedContent.length < 50) {
        throw new Error('Unable to extract sufficient content from file');
      }

      setExtractedResumeData(extractedContent);
      setCurrentStep(2);
      
      console.log('✅ File upload and extraction completed');
      
      if (onResumeUploaded) {
        onResumeUploaded({ content: extractedContent });
      }

    } catch (error) {
      console.error('❌ File upload failed:', error);
      setError(`Failed to process file: ${error.message}`);
      setUploadedResume(null);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleAnalysis = async () => {
    if (!extractedResumeData) {
      setError('No resume data available for analysis');
      return;
    }

    try {
    setIsProcessing(true);
    setError(null);

      console.log('🧠 Starting AI analysis...');
      const analysis = await upskillService.analyzeResume(extractedResumeData, jobDescription);
      
      setAiAnalysis(analysis);
      console.log('✅ Analysis completed');

    } catch (error) {
      console.error('❌ Analysis failed:', error);
      setError(`Analysis failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEnhancement = async () => {
    if (!extractedResumeData) {
      setError('Resume data required for enhancement');
      return;
    }

    try {
    setIsProcessing(true);
    setError(null);

      console.log('✨ Starting resume enhancement (single-call optimized when possible)...');
      const { enhancedResume: enhanced, analysis } = await upskillService.enhanceResume(
        extractedResumeData,
        aiAnalysis,
        jobDescription
      );

      // If analysis was not previously done, populate it from API combined result
      if (!aiAnalysis && analysis) {
        setAiAnalysis(analysis);
      }

      setEnhancedResume(enhanced);
      setCurrentStep(3);
      console.log('✅ Enhancement completed');

    } catch (error) {
      console.error('❌ Enhancement failed:', error);
      setError(`Enhancement failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateResume = async () => {
    if (!enhancedResume) {
      setError('Enhanced resume data required for LaTeX generation');
      return;
    }

    try {
      setIsProcessing(true);
      setError(null);

      console.log('📝 Generating LaTeX resume...');
      const code = await upskillService.generateLatex(enhancedResume, selectedTemplate, jobDescription);
      setLatexCode(code || '');
      setIsLatexStale(false);
      console.log('✅ LaTeX generated and cached in state');

    } catch (error) {
      console.error('❌ LaTeX generation failed:', error);
      setError(`LaTeX generation failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      if (!latexCode || isLatexStale) {
        setError('Please generate LaTeX first (or regenerate after changing template) before downloading.');
        return;
      }
      setIsProcessing(true);
      // For now, copy to clipboard - PDF generation would need additional service
      await navigator.clipboard.writeText(latexCode);
      alert('LaTeX code copied to clipboard. Use Overleaf or similar to generate PDF.');
    } catch (error) {
      console.error('❌ PDF download failed:', error);
      setError(`PDF generation failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyLatex = async () => {
    try {
      if (!latexCode || isLatexStale) {
        setError('Please generate LaTeX first (or regenerate after changing template) before copying.');
        return;
      }
      setIsProcessing(true);
      await navigator.clipboard.writeText(latexCode);
      alert('LaTeX code copied to clipboard!');
    } catch (error) {
      setError(`Failed to copy LaTeX: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadLatex = () => {
    try {
      if (!latexCode || isLatexStale) {
        setError('Please generate LaTeX first (or regenerate after changing template) before downloading.');
        return;
      }
      const blob = new Blob([latexCode], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'enhanced-resume.tex';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setError(`Failed to download LaTeX: ${error.message}`);
    }
  };

  const resetComponent = () => {
    setCurrentStep(1);
    setUploadedResume(null);
    setJobDescription('');
    setExtractedResumeData(null);
    setAiAnalysis(null);
    setEnhancedResume(null);
    setSelectedTemplate('modern');
    setShowPreview(false);
    setError(null);
    setIsProcessing(false);
    setProcessingMessage('');
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="bg-dark-900 border-t border-cyber-blue/30 shadow-2xl w-full h-full flex flex-col glass-morph">
          
          {/* Header */}
        <div className="bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 border-b border-cyber-blue/30 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-cyber-purple/20 p-2 rounded-lg border border-cyber-purple/30">
                <Brain className="w-6 h-6 text-cyber-purple" />
              </div>
              <div>
                  <h2 id="modal-title" className="text-xl font-bold text-white font-cyber neon-text-purple">
                    FRIDAY Resume Upskiller
                  </h2>
                <p className="text-sm text-gray-300 flex items-center space-x-1 font-tech">
                  <Sparkles className="w-3 h-3 text-cyber-blue" />
                    <span>AI-Powered Resume Enhancement</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-300 hover:text-white hover:bg-red-600/20 p-2 rounded-lg transition-all hover:scale-110"
              aria-label="Close modal"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

          {/* Progress Indicator */}
        <div className="px-6 py-3 border-b border-cyber-blue/20 bg-gradient-to-r from-dark-800/50 to-dark-700/50">
          <div className="flex items-center justify-between max-w-5xl mx-auto">
            {[
                { number: 1, label: 'Upload', desc: 'Upload Resume', icon: 'upload' },
                { number: 2, label: 'Analyze', desc: 'AI Analysis', icon: 'brain' },
                { number: 3, label: 'Enhance', desc: 'Enhancement', icon: 'sparkles' }
              ].map(({ number, label, desc }, index) => (
                <div key={number} className="flex flex-col items-center text-center relative" style={{ width: '33%' }}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                    currentStep > number 
                      ? 'bg-green-600 text-white shadow-neon' 
                      : currentStep === number 
                      ? 'bg-cyber-blue text-white shadow-neon' 
                    : 'bg-dark-700 text-gray-400 border border-gray-600'
                }`}>
                    <span className="text-sm font-bold">{number}</span>
                  </div>
                <div className="mt-1">
                  <span className={`text-xs font-semibold font-tech ${
                      currentStep >= number ? 'text-white' : 'text-gray-400'
                  }`}>
                      {label}
                  </span>
                  <p className="text-xs text-gray-500 font-tech hidden md:block">{desc}</p>
                </div>
                  {index < 2 && (
                    <div className="w-full h-0.5 bg-gray-600 absolute top-5 left-1/2 transform translate-x-1/2 hidden md:block" style={{ width: '100%', left: '50%' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/30 rounded-lg p-4 glass-morph" role="alert">
            <div className="flex items-center space-x-2">
              <span className="text-red-300 font-medium font-tech">Error</span>
            </div>
            <p className="text-red-200 text-sm mt-1 font-tech">{error}</p>
          </div>
        )}

          {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-8 glass-morph shadow-2xl max-w-md mx-4">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-cyber-blue animate-spin" />
                  <div className="absolute inset-0 blur-xl bg-cyber-blue/30 animate-pulse"></div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-white font-cyber mb-2">Processing...</h3>
                    <p className="text-gray-300 text-sm font-tech animate-pulse">{processingMessage}</p>
                </div>
              </div>
            </div>
          </div>
        )}

          {/* Main Content */}
          <div className="overflow-y-auto flex-1 p-4 md:p-6 bg-dark-900">
            {currentStep === 1 && (
              <UploadStep
                uploadedResume={uploadedResume}
                isProcessing={isProcessing}
                onFileUpload={handleFileUpload}
                fileInputRef={fileInputRef}
              />
            )}

            {currentStep === 2 && (
              <AnalysisStep
                jobDescription={jobDescription}
                setJobDescription={setJobDescription}
                aiAnalysis={aiAnalysis}
                isProcessing={isProcessing}
                onAnalyze={handleAnalysis}
                onNext={handleEnhancement}
              />
            )}

            {currentStep === 3 && (
              <EnhancementStep
                enhancedResume={enhancedResume}
                selectedTemplate={selectedTemplate}
                setSelectedTemplate={setSelectedTemplate}
                showPreview={showPreview}
                setShowPreview={setShowPreview}
                isProcessing={isProcessing}
                  latexCode={latexCode}
                  isLatexReady={!isLatexStale && Boolean(latexCode)}
                onEnhance={handleEnhancement}
                onGenerateResume={handleGenerateResume}
                onDownloadPDF={handleDownloadPDF}
                onCopyLatex={handleCopyLatex}
                  onDownloadLatex={handleDownloadLatex}
                onStartOver={resetComponent}
              />
                              )}
                            </div>
              </div>
                  </div>
                  
      {/* Feature Access Paywall */}
      <PaywallModal />
    </>
  );
};

// PropTypes for type checking
ResumeUpskillModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onResumeUploaded: PropTypes.func
};

export default ResumeUpskillModal;