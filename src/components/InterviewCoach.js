'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Mic, MicOff, Play, Pause, RotateCcw, Send, ChevronRight, 
  Star, Target, Brain, MessageSquare, Lightbulb, Award,
  Clock, Volume2, FileText, CheckCircle, AlertCircle,
  TrendingUp, BookOpen, Users, Briefcase, Code, Heart, X
} from 'lucide-react'
import { toast } from 'react-hot-toast'

const questionCategories = [
  { id: 'all', name: 'All Questions', icon: Brain, color: 'primary' },
  { id: 'technical', name: 'Technical', icon: Code, color: 'blue' },
  { id: 'behavioral', name: 'Behavioral', icon: Heart, color: 'purple' },
  { id: 'situational', name: 'Situational', icon: Users, color: 'green' },
  { id: 'company', name: 'Company Specific', icon: Briefcase, color: 'orange' }
]

export default function InterviewCoach({ resumeContent, jobDescription, onClose }) {
  const [currentStep, setCurrentStep] = useState('setup') // setup, questions, practice, results
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [questions, setQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [userAnswer, setUserAnswer] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [sampleAnswer, setSampleAnswer] = useState(null)
  const [tips, setTips] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [audioChunks, setAudioChunks] = useState([])
  const [error, setError] = useState(null)

  // Validate props
  useEffect(() => {
    if (!resumeContent || resumeContent.length < 50) {
      setError('Resume content is too short. Please upload a valid resume.')
    } else if (!jobDescription || jobDescription.length < 20) {
      setError('Job description is too short. Please provide more details.')
    } else {
      setError(null)
    }
  }, [resumeContent, jobDescription])

  // Timer for recording
  useEffect(() => {
    let interval
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording, isPaused])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const generateQuestions = async () => {
    if (error) {
      toast.error('Please fix the errors before proceeding')
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'generate-questions',
          questionType: selectedCategory
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate questions')
      }
      
      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions were generated. Please try again.')
      }
      
      setQuestions(data.questions)
      setCurrentStep('questions')
      toast.success(`Generated ${data.questions.length} interview questions!`)
    } catch (error) {
      console.error('Error generating questions:', error)
      setError(error.message || 'Failed to generate questions. Please try again.')
      toast.error(error.message || 'Failed to generate questions. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const startRecording = async () => {
    try {
      // Check if browser supports MediaRecorder
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Your browser does not support audio recording')
        return
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks = []

      recorder.ondataavailable = (e) => chunks.push(e.data)
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        // Convert audio to text (you'd integrate a speech-to-text service here)
        setAudioChunks(chunks)
        // For now, prompt user to type their answer
        toast.info('Recording saved. Please type your answer in the text area.')
      }

      recorder.start()
      setMediaRecorder(recorder)
      setIsRecording(true)
      setRecordingTime(0)
      toast.success('Recording started!')
    } catch (error) {
      console.error('Error accessing microphone:', error)
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access and try again.')
      } else if (error.name === 'NotFoundError') {
        toast.error('No microphone found. Please connect a microphone and try again.')
      } else {
        toast.error('Could not access microphone. Please check permissions.')
      }
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop()
      mediaRecorder.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
      setIsPaused(false)
    }
  }

  const evaluateAnswer = async () => {
    if (!userAnswer.trim()) {
      toast.error('Please provide an answer to evaluate')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'evaluate-answer',
          userAnswer,
          questionId: questions[currentQuestionIndex].id
        })
      })

      if (!response.ok) throw new Error('Failed to evaluate answer')
      
      const data = await response.json()
      setEvaluation(data.evaluation)
      toast.success('Answer evaluated!')
    } catch (error) {
      console.error('Error evaluating answer:', error)
      toast.error('Failed to evaluate answer. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getSampleAnswer = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'generate-sample-answer',
          questionId: questions[currentQuestionIndex].id
        })
      })

      if (!response.ok) throw new Error('Failed to get sample answer')
      
      const data = await response.json()
      setSampleAnswer(data)
      toast.success('Sample answer generated!')
    } catch (error) {
      console.error('Error getting sample answer:', error)
      toast.error('Failed to generate sample answer. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getInterviewTips = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'generate-tips'
        })
      })

      if (!response.ok) throw new Error('Failed to get tips')
      
      const data = await response.json()
      setTips(data.tips)
      toast.success('Interview tips generated!')
    } catch (error) {
      console.error('Error getting tips:', error)
      toast.error('Failed to generate tips. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const currentQuestion = questions[currentQuestionIndex]

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 relative"
        >
          {onClose && (
            <button
              onClick={onClose}
              className="absolute right-0 top-0 p-2 text-gray-500 hover:text-gray-700 transition-colors"
              aria-label="Close Interview Coach"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Interview Coach
          </h1>
          <p className="text-xl text-gray-600">
            Practice with AI-powered questions tailored to your resume and target job
          </p>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start"
          >
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Setup Step */}
        {currentStep === 'setup' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg p-8"
          >
            <h2 className="text-2xl font-semibold mb-6">Choose Question Category</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {questionCategories.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedCategory === category.id
                        ? `border-${category.color}-500 bg-${category.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-8 h-8 mx-auto mb-2 text-${category.color}-600`} />
                    <p className="font-medium">{category.name}</p>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={getInterviewTips}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
                disabled={isLoading}
              >
                <Lightbulb className="w-5 h-5" />
                <span>Get Interview Tips</span>
              </button>

              <button
                onClick={generateQuestions}
                className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={isLoading || error}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Start Practice</span>
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            {/* Interview Tips */}
            {tips && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-6 bg-blue-50 rounded-lg"
              >
                <h3 className="text-lg font-semibold mb-4 text-blue-900">Interview Preparation Tips</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-800 mb-2">General Tips</h4>
                    <ul className="space-y-1 text-sm text-blue-700">
                      {tips.generalTips?.map((tip, idx) => (
                        <li key={idx} className="flex items-start">
                          <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-blue-800 mb-2">Questions to Ask</h4>
                    <ul className="space-y-1 text-sm text-blue-700">
                      {tips.questionsToAsk?.map((question, idx) => (
                        <li key={idx} className="flex items-start">
                          <MessageSquare className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                          <span>{question}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-white rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Dress Code:</strong> {tips.dresscode}
                  </p>
                  <p className="text-sm text-gray-700 mt-2">
                    <strong>Salary Range:</strong> {tips.salary?.range}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Questions List */}
        {currentStep === 'questions' && questions.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Questions Sidebar */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
                <h3 className="font-semibold mb-4">Questions ({questions.length})</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {questions.map((q, idx) => (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        idx === currentQuestionIndex
                          ? 'bg-primary-100 border-primary-500 border'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Q{idx + 1}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                          q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{q.category}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Practice Area */}
            <div className="md:col-span-2">
              <motion.div
                key={currentQuestionIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-lg shadow-lg p-8"
              >
                {/* Question */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        currentQuestion.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        currentQuestion.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {currentQuestion.difficulty}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {currentQuestion.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-lg text-gray-800 mb-4">{currentQuestion.question}</p>
                  
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Intent:</strong> {currentQuestion.intent}
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      <strong>Tip:</strong> {currentQuestion.tips}
                    </p>
                  </div>
                </div>

                {/* Answer Input */}
                <div className="mb-6">
                  <h3 className="font-semibold mb-3">Your Answer</h3>
                  
                  {/* Recording Controls */}
                  <div className="flex items-center space-x-4 mb-4">
                    {!isRecording ? (
                      <button
                        onClick={startRecording}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
                      >
                        <Mic className="w-5 h-5" />
                        <span>Start Recording</span>
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={stopRecording}
                          className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center space-x-2"
                        >
                          <MicOff className="w-5 h-5" />
                          <span>Stop</span>
                        </button>
                        <button
                          onClick={() => setIsPaused(!isPaused)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                        </button>
                        <span className="text-gray-600 font-mono">{formatTime(recordingTime)}</span>
                      </>
                    )}
                  </div>

                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your answer here or use voice recording..."
                    className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />

                  <div className="flex justify-between mt-4">
                    <button
                      onClick={getSampleAnswer}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
                      disabled={isLoading}
                    >
                      <Lightbulb className="w-5 h-5" />
                      <span>See Sample Answer</span>
                    </button>

                    <button
                      onClick={evaluateAnswer}
                      className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
                      disabled={isLoading || !userAnswer.trim()}
                    >
                      <Send className="w-5 h-5" />
                      <span>Evaluate Answer</span>
                    </button>
                  </div>
                </div>

                {/* Evaluation Results */}
                {evaluation && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-t pt-6"
                  >
                    <h3 className="font-semibold mb-4 flex items-center">
                      <Award className="w-5 h-5 mr-2 text-primary-600" />
                      AI Evaluation
                    </h3>

                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Score</span>
                        <span className="text-2xl font-bold text-primary-600">{evaluation.score}/100</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${evaluation.score}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-green-700 mb-2">Strengths</h4>
                        <ul className="space-y-1">
                          {evaluation.strengths?.map((strength, idx) => (
                            <li key={idx} className="text-sm text-gray-700 flex items-start">
                              <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span>{strength}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-medium text-orange-700 mb-2">Areas to Improve</h4>
                        <ul className="space-y-1">
                          {evaluation.improvements?.map((improvement, idx) => (
                            <li key={idx} className="text-sm text-gray-700 flex items-start">
                              <AlertCircle className="w-4 h-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span>{improvement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{evaluation.overallFeedback}</p>
                    </div>
                  </motion.div>
                )}

                {/* Sample Answer */}
                {sampleAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-6 bg-green-50 rounded-lg"
                  >
                    <h3 className="font-semibold mb-3 text-green-900">Sample Answer</h3>
                    <p className="text-gray-700 mb-4">{sampleAnswer.sampleAnswer}</p>
                    
                    {sampleAnswer.structure && (
                      <div className="space-y-2 text-sm">
                        {sampleAnswer.structure.situation && (
                          <p><strong>Situation:</strong> {sampleAnswer.structure.situation}</p>
                        )}
                        {sampleAnswer.structure.task && (
                          <p><strong>Task:</strong> {sampleAnswer.structure.task}</p>
                        )}
                        {sampleAnswer.structure.action && (
                          <p><strong>Action:</strong> {sampleAnswer.structure.action}</p>
                        )}
                        {sampleAnswer.structure.result && (
                          <p><strong>Result:</strong> {sampleAnswer.structure.result}</p>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Navigation */}
                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => {
                      setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))
                      setUserAnswer('')
                      setEvaluation(null)
                      setSampleAnswer(null)
                    }}
                    disabled={currentQuestionIndex === 0}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => {
                        setUserAnswer('')
                        setEvaluation(null)
                        setSampleAnswer(null)
                        setRecordingTime(0)
                        toast.success('Answer reset')
                      }}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset</span>
                    </button>

                    <button
                      onClick={() => {
                        if (currentQuestionIndex < questions.length - 1) {
                          setCurrentQuestionIndex(currentQuestionIndex + 1)
                          setUserAnswer('')
                          setEvaluation(null)
                          setSampleAnswer(null)
                          setRecordingTime(0)
                        } else {
                          // All questions completed
                          toast.success('Great job! You\'ve completed all questions!')
                          setCurrentStep('setup')
                        }
                      }}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next Question'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}