'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { 
  Lightbulb, 
  Wand2, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  TrendingUp, 
  Target, 
  Zap,
  Eye,
  BarChart3,
  RefreshCw,
  Download,
  Share2,
  BookOpen
} from 'lucide-react'
import Button from '@/ui/Button'
import { contentOptimizer } from '@/lib/content-optimizer'
import { motion, AnimatePresence } from 'framer-motion'

export default function ContentOptimizer({ 
  resumeData, 
  jobAnalysis, 
  onOptimizationUpdate,
  showAdvancedMetrics = true,
  enableRealTimeUpdates = true 
}) {
  const [optimization, setOptimization] = useState(null)
  const [loading, setLoading] = useState(false)
  const [expandedSections, setExpandedSections] = useState({})
  const [optimizationHistory, setOptimizationHistory] = useState([])
  const [selectedTab, setSelectedTab] = useState('suggestions')
  const [aiInsights, setAiInsights] = useState(null)
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false)

  // Memoized analysis to prevent unnecessary re-calculations
  const analysisData = useMemo(() => {
    if (!optimization) return null
    
    return {
      score: optimization.score,
      totalSuggestions: optimization.suggestions?.length || 0,
      highPriority: optimization.suggestions?.filter(s => s.severity === 'high').length || 0,
      mediumPriority: optimization.suggestions?.filter(s => s.severity === 'medium').length || 0,
      lowPriority: optimization.suggestions?.filter(s => s.severity === 'low').length || 0,
      completedOptimizations: optimizationHistory.length,
      improvementTrend: calculateImprovementTrend()
    }
  }, [optimization, optimizationHistory])

  // Calculate improvement trend from history
  function calculateImprovementTrend() {
    if (optimizationHistory.length < 2) return 0
    const recent = optimizationHistory[optimizationHistory.length - 1]?.score || 0
    const previous = optimizationHistory[optimizationHistory.length - 2]?.score || 0
    return recent - previous
  }

  // Debounced optimization to prevent excessive API calls
  const debouncedOptimize = useCallback(
    debounce((data, analysis) => {
      if (enableRealTimeUpdates) {
        optimizeContent(data, analysis)
      }
    }, 1000),
    [enableRealTimeUpdates]
  )

  // Auto-optimize when resume data changes
  useEffect(() => {
    if (resumeData && Object.keys(resumeData).length > 0) {
      debouncedOptimize(resumeData, jobAnalysis)
    }
  }, [resumeData, jobAnalysis, debouncedOptimize])

  const optimizeContent = useCallback(async (data = resumeData, analysis = jobAnalysis) => {
    setLoading(true)
    try {
      const result = contentOptimizer.optimizeContent(data, analysis)
      
      // Store in history if score changed significantly
      if (!optimization || Math.abs(result.score - optimization.score) >= 5) {
        setOptimizationHistory(prev => [...prev, {
          timestamp: new Date(),
          score: result.score,
          suggestions: result.suggestions.length
        }].slice(-10)) // Keep last 10 entries
      }
      
      setOptimization(result)
      
      if (onOptimizationUpdate) {
        onOptimizationUpdate(result)
      }
    } catch (error) {
      console.error('Content optimization error:', error)
    } finally {
      setLoading(false)
    }
  }, [resumeData, jobAnalysis, optimization, onOptimizationUpdate])

  const generateAIInsights = async () => {
    if (!optimization || !resumeData) return
    
    setIsGeneratingInsights(true)
    try {
      // Simulate AI insights generation (replace with actual API call)
      const insights = await generateAdvancedInsights(resumeData, optimization, jobAnalysis)
      setAiInsights(insights)
    } catch (error) {
      console.error('AI insights generation error:', error)
    } finally {
      setIsGeneratingInsights(false)
    }
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleExportReport = () => {
    if (!optimization) return
    
    const report = {
      timestamp: new Date().toISOString(),
      score: optimization.score,
      suggestions: optimization.suggestions,
      aiInsights: aiInsights,
      history: optimizationHistory
    }
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resume-optimization-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getSeverityIcon = (severity) => {
    const icons = {
      high: <AlertTriangle className="w-4 h-4 text-red-500" />,
      medium: <Info className="w-4 h-4 text-yellow-500" />,
      low: <CheckCircle className="w-4 h-4 text-green-500" />
    }
    return icons[severity] || <Info className="w-4 h-4 text-blue-500" />
  }

  const getSeverityColor = (severity) => {
    const colors = {
      high: 'border-red-200 bg-red-50',
      medium: 'border-yellow-200 bg-yellow-50',
      low: 'border-green-200 bg-green-50'
    }
    return colors[severity] || 'border-blue-200 bg-blue-50'
  }

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600'
    if (score >= 60) return 'from-yellow-500 to-orange-500'
    if (score >= 40) return 'from-orange-500 to-red-500'
    return 'from-red-500 to-red-600'
  }

  const groupSuggestionsByType = (suggestions) => {
    return suggestions.reduce((groups, suggestion) => {
      const type = suggestion.type
      if (!groups[type]) {
        groups[type] = []
      }
      groups[type].push(suggestion)
      return groups
    }, {})
  }

  if (loading && !optimization) {
    return (
      <div className="flex items-center justify-center p-8">
        <motion.div 
          className="flex items-center gap-3 text-blue-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="font-medium">Analyzing your resume content...</span>
        </motion.div>
      </div>
    )
  }

  if (!optimization) {
    return (
      <motion.div 
        className="text-center p-8 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Lightbulb className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready to Optimize</h3>
        <p className="text-gray-600 mb-6">Content optimization will appear here as you fill out your resume.</p>
        <Button 
          onClick={() => optimizeContent()}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Start Analysis
        </Button>
      </motion.div>
    )
  }

  const suggestionGroups = groupSuggestionsByType(optimization.suggestions)
  const sectionNames = {
    summary: 'Professional Summary',
    experience: 'Work Experience',
    skills: 'Skills & Technologies',
    projects: 'Projects',
    education: 'Education',
    general: 'General Improvements'
  }

  const tabs = [
    { id: 'suggestions', label: 'Suggestions', icon: Target },
    { id: 'metrics', label: 'Metrics', icon: BarChart3 },
    { id: 'insights', label: 'AI Insights', icon: Lightbulb },
    { id: 'history', label: 'History', icon: TrendingUp }
  ]

  return (
    <div className="space-y-6">
      {/* Header with Score and Actions */}
      <motion.div 
        className="bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div 
              className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Wand2 className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Content Optimization</h3>
              <p className="text-gray-600">AI-powered resume analysis and improvement suggestions</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => optimizeContent()}
              disabled={loading}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={handleExportReport}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Score Display */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="text-center">
              <motion.div 
                className={`text-4xl font-bold bg-gradient-to-r ${getScoreGradient(optimization.score)} bg-clip-text text-transparent mb-2`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
              >
                {optimization.score}%
              </motion.div>
              <p className="text-sm font-medium text-gray-700">Overall Score</p>
              {analysisData?.improvementTrend !== 0 && (
                <div className={`flex items-center justify-center mt-1 text-xs ${
                  analysisData.improvementTrend > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className={`w-3 h-3 mr-1 ${analysisData.improvementTrend < 0 ? 'rotate-180' : ''}`} />
                  {analysisData.improvementTrend > 0 ? '+' : ''}{analysisData.improvementTrend}%
                </div>
              )}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <motion.div 
                className={`h-2 rounded-full bg-gradient-to-r ${getScoreGradient(optimization.score)}`}
                initial={{ width: 0 }}
                animate={{ width: `${optimization.score}%` }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>

          {showAdvancedMetrics && analysisData && (
            <>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600 mb-1">{analysisData.highPriority}</div>
                <p className="text-sm text-gray-600">High Priority</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600 mb-1">{analysisData.mediumPriority}</div>
                <p className="text-sm text-gray-600">Medium Priority</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 mb-1">{analysisData.lowPriority}</div>
                <p className="text-sm text-gray-600">Low Priority</p>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              selectedTab === tab.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {selectedTab === 'suggestions' && (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {/* Industry Keywords */}
            {optimization.industryKeywords && optimization.industryKeywords.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Recommended Keywords
                  </h4>
                  <span className="text-sm text-gray-500">
                    {optimization.industryKeywords.length} keywords
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {optimization.industryKeywords.slice(0, 15).map((keyword, index) => (
                    <motion.span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      {keyword}
                    </motion.span>
                  ))}
                  {optimization.industryKeywords.length > 15 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                      +{optimization.industryKeywords.length - 15} more
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Include these keywords naturally to improve ATS compatibility and recruiter appeal
                </p>
              </div>
            )}

            {/* Suggestions by Section */}
            {optimization.suggestions.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">Optimization Suggestions</h4>
                  <Button
                    onClick={() => {
                      const allTypes = Object.keys(suggestionGroups)
                      const expanded = allTypes.reduce((acc, type) => {
                        acc[type] = true
                        return acc
                      }, {})
                      setExpandedSections(expanded)
                    }}
                    variant="ghost"
                    size="sm"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Expand All
                  </Button>
                </div>
                
                {Object.entries(suggestionGroups).map(([type, suggestions]) => (
                  <motion.div 
                    key={type} 
                    className="border border-gray-200 rounded-xl overflow-hidden bg-white"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <button
                      onClick={() => toggleSection(type)}
                      className="w-full px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-gray-900">
                          {sectionNames[type] || type}
                        </span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                          {suggestions.length} suggestion{suggestions.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <motion.div
                        animate={{ rotate: expandedSections[type] ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </motion.div>
                    </button>
                    
                    <AnimatePresence>
                      {expandedSections[type] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="p-6 space-y-4">
                            {suggestions.map((suggestion, index) => (
                              <motion.div
                                key={index}
                                className={`border rounded-xl p-4 ${getSeverityColor(suggestion.severity)}`}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                              >
                                <div className="flex items-start gap-3">
                                  {getSeverityIcon(suggestion.severity)}
                                  <div className="flex-grow">
                                    <div className="flex items-center justify-between mb-2">
                                      <h5 className="font-semibold text-gray-900">
                                        {suggestion.title}
                                        {suggestion.target && (
                                          <span className="text-sm font-normal text-gray-600 ml-2">
                                            • {suggestion.target}
                                          </span>
                                        )}
                                      </h5>
                                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                                        suggestion.severity === 'high' ? 'bg-red-100 text-red-800' :
                                        suggestion.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-green-100 text-green-800'
                                      }`}>
                                        {suggestion.severity} priority
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-700 mb-3">
                                      {suggestion.description}
                                    </p>
                                    <div className="bg-white bg-opacity-60 rounded-lg p-3">
                                      <p className="text-sm text-gray-800 font-medium flex items-start gap-2">
                                        <Zap className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                        {suggestion.suggestion}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div 
                className="text-center py-12 bg-green-50 rounded-xl border border-green-200"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-green-900 mb-2">Excellent Work!</h3>
                <p className="text-green-700">Your resume content is well-optimized. No immediate improvements needed.</p>
              </motion.div>
            )}
          </motion.div>
        )}

        {selectedTab === 'insights' && (
          <motion.div
            key="insights"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-6 h-6 text-purple-600" />
                <h4 className="font-semibold text-gray-900">AI-Powered Insights</h4>
              </div>
              <Button
                onClick={generateAIInsights}
                disabled={isGeneratingInsights}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isGeneratingInsights ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Generate Insights
                  </>
                )}
              </Button>
            </div>

            {aiInsights ? (
              <div className="space-y-6">
                {/* Add AI insights content here */}
                <div className="bg-purple-50 rounded-lg p-4">
                  <h5 className="font-medium text-purple-900 mb-2">Career Progression Analysis</h5>
                  <p className="text-purple-800 text-sm">{aiInsights.careerProgression}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <h5 className="font-medium text-blue-900 mb-2">Industry Alignment</h5>
                  <p className="text-blue-800 text-sm">{aiInsights.industryAlignment}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h5 className="font-medium text-green-900 mb-2">Competitive Advantage</h5>
                  <p className="text-green-800 text-sm">{aiInsights.competitiveAdvantage}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Advanced AI Analysis</h3>
                <p className="text-gray-600 mb-6">Get personalized insights about your career positioning and market competitiveness.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Utility function for debouncing
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Mock function for AI insights (replace with actual API call)
async function generateAdvancedInsights(resumeData, optimization, jobAnalysis) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  return {
    careerProgression: "Your career shows strong upward progression with increasing responsibilities. Consider highlighting leadership initiatives more prominently.",
    industryAlignment: "Your skills are well-aligned with current market demands in the tech industry. Focus on emerging technologies to stay competitive.",
    competitiveAdvantage: "Your unique combination of technical and soft skills gives you an edge. Emphasize cross-functional collaboration experience."
  }
}