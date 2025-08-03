'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
import { 
  Target, 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Zap,
  Brain,
  Rocket,
  Shield,
  ArrowRight,
  Copy,
  RefreshCw,
  Eye,
  BarChart3,
  Sparkles,
  DollarSign,
  MapPin,
  Clock,
  Users,
  FileText,
  Star,
  Award,
  Briefcase
} from 'lucide-react'
import Button from '../ui/Button'
import { aiResumeServices } from '@/lib/ai-services'
import { authManager } from '@/lib/auth'
import { performanceMonitor } from '@/lib/performance'

// Simple toast replacement for notifications
const showNotification = (message, type = 'info') => {
  console.log(`[${type.toUpperCase()}]`, message)
  // In production, you could integrate with a proper toast library
}

export default function JobAnalysis({ resumeData, onAnalysisComplete }) {
  const [jobDescription, setJobDescription] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [location, setLocation] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysisHistory, setAnalysisHistory] = useState([])
  const [matchScore, setMatchScore] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  const [aiInsights, setAiInsights] = useState(null)
  const textareaRef = useRef(null)

  // Enhanced validation with AI readiness check
  const isJobDescriptionValid = useMemo(() => {
    const minLength = 100
    const hasKeywords = /\b(experience|skills?|responsibilit|qualifications?|requirements?)\b/i.test(jobDescription)
    return jobDescription.length >= minLength && hasKeywords
  }, [jobDescription])

  const validationMessage = useMemo(() => {
    if (jobDescription.length === 0) return 'Please paste the job description'
    if (jobDescription.length < 100) return `Need ${100 - jobDescription.length} more characters for AI analysis`
    if (!/\b(experience|skills?|responsibilit|qualifications?|requirements?)\b/i.test(jobDescription)) {
      return 'Job description should include requirements, skills, or responsibilities'
    }
    return 'Ready for AI-powered analysis!'
  }, [jobDescription])

  // Calculate match score between job and resume
  const calculateEnhancedMatchScore = useCallback((analysisData, resumeData) => {
    if (!analysisData || !resumeData) return 0
    
    try {
      let score = 0
      let totalWeight = 0

      // Skills matching (40% weight)
      if (analysisData.requiredSkills && resumeData.skills) {
        const requiredSkills = analysisData.requiredSkills.map(s => s.toLowerCase())
        const candidateSkills = Array.isArray(resumeData.skills) 
          ? resumeData.skills.map(s => typeof s === 'string' ? s : s.name || '').filter(Boolean)
          : Object.values(resumeData.skills).flat().map(s => s.toLowerCase())
        
        const matchingSkills = requiredSkills.filter(skill => 
          candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill))
        )
        
        score += (matchingSkills.length / requiredSkills.length) * 40
        totalWeight += 40
      }

      // Experience matching (30% weight)
      if (analysisData.experienceLevel && resumeData.experience) {
        const years = resumeData.experience.length || 0
        const requiredYears = extractYearsFromText(analysisData.experienceLevel)
        
        if (requiredYears > 0) {
          score += Math.min(years / requiredYears, 1) * 30
          totalWeight += 30
        }
      }

      // Education matching (20% weight)
      if (analysisData.educationRequirements && resumeData.education) {
        const hasRelevantEducation = resumeData.education.some(edu => 
          analysisData.educationRequirements.some(req => 
            edu.degree?.toLowerCase().includes(req.toLowerCase())
          )
        )
        
        score += hasRelevantEducation ? 20 : 10
        totalWeight += 20
      }

      // Industry/domain matching (10% weight)
      if (analysisData.industry && resumeData.summary) {
        const industryMatch = resumeData.summary.toLowerCase().includes(
          analysisData.industry.toLowerCase()
        )
        score += industryMatch ? 10 : 0
        totalWeight += 10
      }

      return totalWeight > 0 ? Math.round(score / totalWeight * 100) : 0
    } catch (error) {
      console.error('Match score calculation error:', error)
      return 0
    }
  }, [])

  const extractYearsFromText = (text) => {
    if (!text) return 0
    const match = text.match(/(\d+)[\s-]*(?:year|yr)/i)
    return match ? parseInt(match[1]) : 0
  }

  // Production-ready AI analysis with sophisticated processing
  const analyzeJob = useCallback(async () => {
    if (!isJobDescriptionValid) {
      showNotification('Please provide a complete job description for accurate AI analysis', 'error')
      return
    }

    // Check premium access
    if (!authManager.canAccessFeature('job_analysis')) {
      showNotification('🚀 Job Analysis is a premium feature. Upgrade to access AI-powered job matching!', 'error')
      return
    }

    setIsAnalyzing(true)
    setCurrentStep('Initializing AI analysis...')
    
    try {
      // Start performance monitoring if available
      if (performanceMonitor?.startMeasurement) {
        performanceMonitor.startMeasurement('ai-job-analysis')
      }
      
      setCurrentStep('🤖 AI is analyzing job requirements...')
      
      // Prepare candidate profile from resume data
      const candidateProfile = resumeData ? {
        experience: resumeData.experience || [],
        skills: resumeData.skills || {},
        education: resumeData.education || [],
        summary: resumeData.summary || '',
        projects: resumeData.projects || []
      } : null

      // Use sophisticated AI analysis service if available
      let analysisResult
      if (aiResumeServices?.analyzeJobDescription) {
        analysisResult = await aiResumeServices.analyzeJobDescription(
          jobDescription,
          candidateProfile,
          {
            includeMarketInsights: true,
            includeSalaryAnalysis: true,
            includeCompetitorAnalysis: true,
            includeApplicationStrategy: true,
            companyName,
            jobTitle,
            location
          }
        )
      } else {
        // Fallback analysis
        analysisResult = await fallbackAnalysis()
      }

      if (!analysisResult.success) {
        throw new Error('AI analysis failed. Please try again.')
      }

      setCurrentStep('📊 Processing market intelligence...')

      // Enhanced analysis with additional context
      const enhancedAnalysis = {
        ...analysisResult.analysis,
        analysisId: `job_analysis_${Date.now()}`,
        timestamp: new Date().toISOString(),
        jobMetadata: {
          title: jobTitle || 'Extracted from description',
          company: companyName || 'Not specified',
          location: location || 'Not specified',
          description: jobDescription,
          wordCount: jobDescription.split(' ').length
        },
        candidateProfile: candidateProfile ? 'Available' : 'Not provided',
        aiMetadata: {
          model: analysisResult.model || 'fallback',
          source: analysisResult.source || 'local',
          confidence: analysisResult.source === 'ai' ? 'High' : 'Medium',
          processingTime: performanceMonitor?.endMeasurement ? 
            performanceMonitor.endMeasurement('ai-job-analysis') : 'N/A'
        }
      }

      // Calculate comprehensive match score
      const calculatedMatchScore = calculateEnhancedMatchScore(enhancedAnalysis, candidateProfile)

      setAnalysis(enhancedAnalysis)
      setMatchScore(calculatedMatchScore)
      setShowAnalysis(true)
      setCurrentStep('✅ Analysis complete!')
      
      // Update history
      setAnalysisHistory(prev => [...prev.slice(-4), enhancedAnalysis])
      
      showNotification(`Analysis complete! Match score: ${calculatedMatchScore}%`, 'success')
      
      // Enhanced callback with more data
      if (onAnalysisComplete) {
        onAnalysisComplete(enhancedAnalysis, analysisResult.suggestions || [], calculatedMatchScore)
      }

    } catch (error) {
      console.error('Job Analysis Error:', error)
      const errorMessage = error.message || 'Analysis failed. Please try again.'
      showNotification(errorMessage, 'error')
    } finally {
      setIsAnalyzing(false)
      setCurrentStep('')
    }
  }, [jobDescription, resumeData, isJobDescriptionValid, onAnalysisComplete, companyName, jobTitle, location, calculateEnhancedMatchScore])

  // Fallback analysis when AI service is not available
  const fallbackAnalysis = async () => {
    // Simple text analysis as fallback
    const words = jobDescription.toLowerCase().split(/\s+/)
    const skillKeywords = ['javascript', 'python', 'react', 'node', 'sql', 'aws', 'docker', 'git']
    const foundSkills = skillKeywords.filter(skill => words.includes(skill))
    
    return {
      success: true,
      analysis: {
        requiredSkills: foundSkills,
        experienceLevel: 'Mid-level',
        educationRequirements: ['Bachelor\'s degree'],
        industry: 'Technology',
        summary: 'Basic analysis completed using text parsing',
        recommendations: [
          'Review the job requirements carefully',
          'Highlight relevant experience in your resume',
          'Customize your application for this role'
        ]
      },
      source: 'fallback'
    }
  }

  // Copy analysis to clipboard
  const copyAnalysis = useCallback(() => {
    if (!analysis) return
    
    const analysisText = `
Job Analysis Summary
Company: ${companyName || 'Not specified'}
Position: ${jobTitle || 'Not specified'}
Match Score: ${matchScore}%

Key Requirements:
${analysis.requiredSkills?.map(skill => `• ${skill}`).join('\n') || 'Not available'}

Recommendations:
${analysis.recommendations?.map(rec => `• ${rec}`).join('\n') || 'Not available'}
    `.trim()
    
    navigator.clipboard.writeText(analysisText).then(() => {
      showNotification('Analysis copied to clipboard!', 'success')
    }).catch(() => {
      showNotification('Failed to copy to clipboard', 'error')
    })
  }, [analysis, companyName, jobTitle, matchScore])

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Target className="w-8 h-8 text-primary-500 mr-3" />
          <h2 className="text-3xl font-bold text-neutral-900">AI Job Analysis</h2>
        </div>
        <p className="text-neutral-600">
          Get AI-powered insights about job requirements and your compatibility
        </p>
      </div>

      {/* Input Section */}
      <div className="space-y-6 mb-8">
        {/* Job Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Job Title"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <input
            type="text"
            placeholder="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Job Description */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Job Description *
          </label>
          <textarea
            ref={textareaRef}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the complete job description here..."
            rows={8}
            className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className={`text-sm ${
              isJobDescriptionValid ? 'text-green-600' : 'text-neutral-500'
            }`}>
              {validationMessage}
            </span>
            <span className="text-xs text-neutral-400">
              {jobDescription.length} characters
            </span>
          </div>
        </div>

        {/* Analyze Button */}
        <div className="flex justify-center">
          <Button
            onClick={analyzeJob}
            disabled={!isJobDescriptionValid || isAnalyzing}
            className="flex items-center px-8 py-3 text-lg"
            variant="primary"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-2" />
                Analyze with AI
              </>
            )}
          </Button>
        </div>

        {/* Current Step */}
        {currentStep && (
          <div className="text-center">
            <p className="text-sm text-primary-600 font-medium">{currentStep}</p>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {showAnalysis && analysis && (
        <div className="space-y-6">
          {/* Match Score */}
          <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-lg p-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">
                {matchScore}%
              </div>
              <p className="text-neutral-700 font-medium">Match Score</p>
              <div className="mt-4 bg-white rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-1000"
                  style={{ width: `${matchScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Key Requirements */}
          {analysis.requiredSkills && (
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center">
                <Star className="w-5 h-5 text-amber-500 mr-2" />
                Key Requirements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.requiredSkills.map((skill, index) => (
                  <div key={index} className="flex items-center p-3 bg-neutral-50 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span className="text-neutral-700">{skill}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && (
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 text-yellow-500 mr-2" />
                Recommendations
              </h3>
              <div className="space-y-3">
                {analysis.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start p-3 bg-blue-50 rounded-lg">
                    <ArrowRight className="w-4 h-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-neutral-700">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-center space-x-4">
            <Button
              onClick={copyAnalysis}
              variant="outline"
              className="flex items-center"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Analysis
            </Button>
            <Button
              onClick={() => setShowAnalysis(false)}
              variant="ghost"
            >
              Hide Analysis
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}