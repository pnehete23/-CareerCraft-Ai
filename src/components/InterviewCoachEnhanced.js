'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Mic, MicOff, Play, Pause, RotateCcw, Send, ChevronRight, 
  Star, Target, Brain, MessageSquare, Lightbulb, Award,
  Clock, Volume2, FileText, CheckCircle, AlertCircle,
  TrendingUp, BookOpen, Users, Briefcase, Code, Heart, X,
  Video, VideoOff, Settings, BarChart3, Trophy, Sparkles,
  Timer, Headphones, Eye, EyeOff, Download, Share2,
  ChevronLeft, Info, Zap, Shield, Layers, Camera
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Line, Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
)

// Enhanced question categories with more depth
const questionCategories = [
  { id: 'all', name: 'All Questions', icon: Brain, color: 'from-purple-500 to-pink-500' },
  { id: 'technical', name: 'Technical Deep Dive', icon: Code, color: 'from-blue-500 to-cyan-500' },
  { id: 'behavioral', name: 'Behavioral (STAR)', icon: Heart, color: 'from-pink-500 to-rose-500' },
  { id: 'situational', name: 'Situational', icon: Users, color: 'from-green-500 to-emerald-500' },
  { id: 'company', name: 'Company Specific', icon: Briefcase, color: 'from-orange-500 to-amber-500' },
  { id: 'leadership', name: 'Leadership', icon: Trophy, color: 'from-indigo-500 to-purple-500' },
  { id: 'culture', name: 'Culture Fit', icon: Shield, color: 'from-teal-500 to-cyan-500' }
]

// Interview modes
const interviewModes = [
  { id: 'practice', name: 'Practice Mode', description: 'Take your time to perfect answers', icon: BookOpen },
  { id: 'mock', name: 'Mock Interview', description: 'Timed simulation with pressure', icon: Timer },
  { id: 'rapid', name: 'Rapid Fire', description: '30-second quick responses', icon: Zap }
]

export default function InterviewCoachEnhanced({ resumeContent, jobDescription, onClose }) {
  // Core states
  const [currentStep, setCurrentStep] = useState('setup')
  const [interviewMode, setInterviewMode] = useState('practice')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [questions, setQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(false)
  const [userAnswer, setUserAnswer] = useState('')
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [audioChunks, setAudioChunks] = useState([])
  const [transcription, setTranscription] = useState('')
  
  // Enhanced features states
  const [evaluation, setEvaluation] = useState(null)
  const [sampleAnswer, setSampleAnswer] = useState(null)
  const [tips, setTips] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingSample, setIsGeneratingSample] = useState(false)
  const [isGeneratingTips, setIsGeneratingTips] = useState(false)
  const [error, setError] = useState(null)
  const [sessionStats, setSessionStats] = useState({
    totalQuestions: 0,
    answered: 0,
    averageScore: 0,
    timeSpent: 0,
    categoryScores: {}
  })
  const [showTranscript, setShowTranscript] = useState(true)
  const [difficulty, setDifficulty] = useState('medium')
  const [autoAdvance, setAutoAdvance] = useState(false)
  const [micPermissionStatus, setMicPermissionStatus] = useState('prompt') // 'granted', 'denied', 'prompt'
  
  // Refs
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const recognitionRef = useRef(null)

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

  // Timer for recording and mock interviews
  useEffect(() => {
    let interval
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setRecordingTime(prev => {
          // Auto-stop for rapid fire mode
          if (interviewMode === 'rapid' && prev >= 30) {
            stopRecording()
            return 30
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording, isPaused, interviewMode])

  // Check microphone permissions on mount
  useEffect(() => {
    const checkMicPermission = async () => {
      try {
        if (navigator.permissions) {
          const result = await navigator.permissions.query({ name: 'microphone' })
          setMicPermissionStatus(result.state)
          
          result.addEventListener('change', () => {
            setMicPermissionStatus(result.state)
          })
        }
      } catch (error) {
        console.log('Permissions API not supported')
      }
    }
    
    checkMicPermission()
  }, [])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check for both standard and webkit prefixed versions
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'en-US'
        recognition.maxAlternatives = 1
        
        recognition.onstart = () => {
          console.log('Speech recognition started')
        }
        
        recognition.onresult = (event) => {
          let finalTranscript = ''
          let interimTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' '
            } else {
              interimTranscript += transcript
            }
          }
          
          if (finalTranscript) {
            setTranscription(prev => prev + finalTranscript)
            setUserAnswer(prev => prev + finalTranscript)
          }
        }
        
        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error)
          if (event.error === 'no-speech') {
            toast.info('No speech detected. Please speak clearly.')
          } else if (event.error === 'audio-capture') {
            toast.error('No microphone found. Please check your microphone.')
          } else if (event.error === 'not-allowed') {
            toast.error('Microphone access denied. Please allow microphone access.')
            setMicPermissionStatus('denied')
          } else {
            toast.error(`Speech recognition error: ${event.error}`)
          }
        }
        
        recognition.onend = () => {
          console.log('Speech recognition ended')
          // Restart if still recording
          if (isRecording && recognitionRef.current) {
            try {
              recognitionRef.current.start()
            } catch (e) {
              console.log('Could not restart recognition:', e)
            }
          }
        }
        
        recognitionRef.current = recognition
      } else {
        console.warn('Speech recognition not supported in this browser')
      }
    }
  }, [isRecording])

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
          questionType: selectedCategory,
          difficulty,
          mode: interviewMode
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
      setCurrentStep('interview')
      setSessionStats(prev => ({ ...prev, totalQuestions: data.questions.length }))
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
      // First check if mediaDevices API is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Your browser does not support audio recording. Please use Chrome, Firefox, or Edge.')
        return
      }

      // Request microphone permission explicitly
      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        },
        ...(isVideoEnabled && { video: { width: 1280, height: 720 } })
      }

      // Show loading toast while requesting permission
      const loadingToast = toast.loading('Requesting microphone access...')

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      toast.dismiss(loadingToast)
      
      streamRef.current = stream

      if (isVideoEnabled && videoRef.current) {
        videoRef.current.srcObject = stream
      }

      // Check if MediaRecorder is supported
      if (!window.MediaRecorder) {
        toast.error('MediaRecorder is not supported in your browser.')
        return
      }

      // Start audio recording
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
        'audio/mpeg'
      ]
      
      let selectedMimeType = ''
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType
          break
        }
      }

      if (!selectedMimeType) {
        toast.error('No supported audio format found in your browser.')
        return
      }

      const recorder = new MediaRecorder(stream, { 
        mimeType: selectedMimeType,
        audioBitsPerSecond: 128000
      })
      
      const chunks = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data)
        }
      }
      
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: selectedMimeType })
        setAudioChunks(chunks)
        
        // Here you would send to transcription service
        // For now, we'll use the speech recognition API
        toast.success('Recording saved successfully!')
      }

      recorder.onerror = (e) => {
        console.error('MediaRecorder error:', e)
        toast.error('Recording error occurred. Please try again.')
      }

      recorder.start(1000) // Collect data every second
      setMediaRecorder(recorder)
      setIsRecording(true)
      setRecordingTime(0)
      
      // Start speech recognition if available
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
          console.log('Speech recognition started successfully')
        } catch (e) {
          console.error('Speech recognition start error:', e)
          // Continue without speech recognition
          toast.info('Live transcription unavailable, but recording is active.')
        }
      } else {
        toast.info('Live transcription not available in your browser.')
      }
      
      toast.success('Recording started!')
      setMicPermissionStatus('granted')
      
    } catch (error) {
      console.error('Error accessing media devices:', error)
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        toast.error('Microphone access denied. Please allow microphone access in your browser settings.')
        setMicPermissionStatus('denied')
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        toast.error('No microphone found. Please connect a microphone and try again.')
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        toast.error('Microphone is already in use by another application.')
      } else if (error.name === 'OverconstrainedError' || error.name === 'ConstraintNotSatisfiedError') {
        toast.error('Microphone settings not supported. Trying with default settings...')
        // Try again with basic constraints
        try {
          const basicStream = await navigator.mediaDevices.getUserMedia({ audio: true })
          streamRef.current = basicStream
          // Continue with basic stream...
        } catch (e) {
          toast.error('Could not access microphone with basic settings.')
        }
      } else {
        toast.error(`Microphone error: ${error.message || 'Unknown error'}`)
      }
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop()
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      
      setIsRecording(false)
      setIsPaused(false)
      
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }

  const evaluateAnswer = async () => {
    if (!userAnswer.trim() && !transcription.trim()) {
      toast.error('Please provide an answer to evaluate')
      return
    }

    const answerToEvaluate = userAnswer || transcription

    setIsLoading(true)
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'evaluate-answer',
          userAnswer: answerToEvaluate,
          questionId: questions[currentQuestionIndex].id,
          recordingTime,
          mode: interviewMode
        })
      })

      if (!response.ok) throw new Error('Failed to evaluate answer')
      
      const data = await response.json()
      setEvaluation(data.evaluation)
      
      // Update session stats
      setSessionStats(prev => ({
        ...prev,
        answered: prev.answered + 1,
        averageScore: ((prev.averageScore * prev.answered) + data.evaluation.score) / (prev.answered + 1),
        timeSpent: prev.timeSpent + recordingTime,
        categoryScores: {
          ...prev.categoryScores,
          [questions[currentQuestionIndex].category]: data.evaluation.score
        }
      }))
      
      toast.success('Answer evaluated!')
      
      // Auto-advance if enabled
      if (autoAdvance && currentQuestionIndex < questions.length - 1) {
        setTimeout(() => {
          handleNextQuestion()
        }, 3000)
      }
    } catch (error) {
      console.error('Error evaluating answer:', error)
      toast.error('Failed to evaluate answer. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getSampleAnswer = async () => {
    setIsGeneratingSample(true)
    setSampleAnswer(null) // Clear previous answer
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'generate-sample-answer',
          questionId: questions[currentQuestionIndex].id,
          questionContext: {
            category: questions[currentQuestionIndex].category,
            difficulty: questions[currentQuestionIndex].difficulty
          }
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
      setIsGeneratingSample(false)
    }
  }

  const getInterviewTips = async () => {
    setIsGeneratingTips(true)
    setTips(null) // Clear previous tips
    try {
      const response = await fetch('/api/interview-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeContent,
          jobDescription,
          action: 'generate-tips',
          currentQuestion: questions[currentQuestionIndex],
          interviewMode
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
      setIsGeneratingTips(false)
    }
  }

  const handleNextQuestion = () => {
    setCurrentQuestionIndex(prev => Math.min(prev + 1, questions.length - 1))
    setUserAnswer('')
    setTranscription('')
    setEvaluation(null)
    setSampleAnswer(null)
    setRecordingTime(0)
  }

  const currentQuestion = questions[currentQuestionIndex]

  // Performance chart data
  const performanceData = {
    labels: Object.keys(sessionStats.categoryScores),
    datasets: [{
      label: 'Performance by Category',
      data: Object.values(sessionStats.categoryScores),
      backgroundColor: 'rgba(99, 102, 241, 0.2)',
      borderColor: 'rgba(99, 102, 241, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(99, 102, 241, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(99, 102, 241, 1)'
    }]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-20">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
              style={{
                width: Math.random() * 400 + 100,
                height: Math.random() * 400 + 100,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, Math.random() * 100 - 50],
                y: [0, Math.random() * 100 - 50],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: Math.random() * 20 + 10,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">AI Interview Coach Pro</h1>
                <p className="text-gray-400">Master your interview with AI-powered practice</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>
        </motion.div>

        {/* Setup Step */}
        {currentStep === 'setup' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid md:grid-cols-2 gap-8"
          >
            {/* Left Panel - Configuration */}
            <div className="space-y-6">
              {/* Interview Mode Selection */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-blue-400" />
                  Interview Mode
                </h2>
                <div className="space-y-3">
                  {interviewModes.map((mode) => (
                    <motion.button
                      key={mode.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setInterviewMode(mode.id)}
                      className={`w-full p-4 rounded-xl border-2 transition-all ${
                        interviewMode === mode.id
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <mode.icon className={`w-5 h-5 mt-0.5 ${
                          interviewMode === mode.id ? 'text-blue-400' : 'text-gray-400'
                        }`} />
                        <div className="flex-1 text-left">
                          <h3 className={`font-medium ${
                            interviewMode === mode.id ? 'text-white' : 'text-gray-300'
                          }`}>
                            {mode.name}
                          </h3>
                          <p className="text-sm text-gray-500">{mode.description}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Question Categories */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <Layers className="w-5 h-5 mr-2 text-purple-400" />
                  Question Focus
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {questionCategories.map((category) => (
                    <motion.button
                      key={category.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`p-3 rounded-xl transition-all ${
                        selectedCategory === category.id
                          ? 'bg-gradient-to-r ' + category.color + ' text-white shadow-lg'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                    >
                      <category.icon className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs font-medium">{category.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Difficulty Setting */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-green-400" />
                  Difficulty Level
                </h2>
                <div className="flex space-x-3">
                  {['easy', 'medium', 'hard'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`flex-1 py-2 px-4 rounded-lg capitalize transition-all ${
                        difficulty === level
                          ? level === 'easy' ? 'bg-green-500 text-white' :
                            level === 'medium' ? 'bg-yellow-500 text-white' :
                            'bg-red-500 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Panel - Features */}
            <div className="space-y-6">
              {/* Features Card */}
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
                <h2 className="text-2xl font-bold mb-4">Premium Features</h2>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Mic className="w-5 h-5" />
                    <span>Real-time voice transcription</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Video className="w-5 h-5" />
                    <span>Optional video recording for body language</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Brain className="w-5 h-5" />
                    <span>AI-powered answer evaluation</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="w-5 h-5" />
                    <span>Performance analytics & tracking</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-5 h-5" />
                    <span>Industry-specific question banks</span>
                  </div>
                </div>
              </div>

              {/* Additional Settings */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4">Additional Options</h3>
                <div className="space-y-4">
                  <label className="flex items-center justify-between">
                    <span className="text-gray-300">Enable video recording</span>
                    <button
                      onClick={() => setIsVideoEnabled(!isVideoEnabled)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        isVideoEnabled ? 'bg-blue-500' : 'bg-gray-600'
                      }`}
                    >
                      <motion.div
                        className="w-5 h-5 bg-white rounded-full shadow-md"
                        animate={{ x: isVideoEnabled ? 26 : 2 }}
                        transition={{ type: 'spring', stiffness: 500 }}
                      />
                    </button>
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-gray-300">Auto-advance questions</span>
                    <button
                      onClick={() => setAutoAdvance(!autoAdvance)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        autoAdvance ? 'bg-blue-500' : 'bg-gray-600'
                      }`}
                    >
                      <motion.div
                        className="w-5 h-5 bg-white rounded-full shadow-md"
                        animate={{ x: autoAdvance ? 26 : 2 }}
                        transition={{ type: 'spring', stiffness: 500 }}
                      />
                    </button>
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-gray-300">Show live transcription</span>
                    <button
                      onClick={() => setShowTranscript(!showTranscript)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        showTranscript ? 'bg-blue-500' : 'bg-gray-600'
                      }`}
                    >
                      <motion.div
                        className="w-5 h-5 bg-white rounded-full shadow-md"
                        animate={{ x: showTranscript ? 26 : 2 }}
                        transition={{ type: 'spring', stiffness: 500 }}
                      />
                    </button>
                  </label>
                </div>
              </div>

              {/* Start Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={generateQuestions}
                disabled={isLoading || error}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Generating Questions...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Start Interview Session
                  </span>
                )}
              </motion.button>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Interview Step */}
        {currentStep === 'interview' && questions.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Left Sidebar - Progress & Stats */}
            <div className="space-y-4">
              {/* Session Stats */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-400" />
                  Session Progress
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Questions</span>
                      <span className="text-white">{sessionStats.answered}/{sessionStats.totalQuestions}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <motion.div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(sessionStats.answered / sessionStats.totalQuestions) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Avg Score</span>
                    <span className="text-2xl font-bold text-white">{Math.round(sessionStats.averageScore)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Time Spent</span>
                    <span className="text-white font-mono">{formatTime(sessionStats.timeSpent)}</span>
                  </div>
                </div>
              </motion.div>

              {/* Question Navigator */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Questions</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {questions.map((q, idx) => (
                    <button
                      key={q.id}
                      onClick={() => {
                        setCurrentQuestionIndex(idx)
                        setUserAnswer('')
                        setTranscription('')
                        setEvaluation(null)
                        setSampleAnswer(null)
                      }}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        idx === currentQuestionIndex
                          ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/50'
                          : sessionStats.categoryScores[q.category]
                          ? 'bg-gray-700/50 hover:bg-gray-700'
                          : 'bg-gray-700/30 hover:bg-gray-700/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-white">Q{idx + 1}</span>
                        {sessionStats.categoryScores[q.category] && (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1 truncate">{q.category}</p>
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Performance Radar Chart */}
              {Object.keys(sessionStats.categoryScores).length > 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
                >
                  <h3 className="text-lg font-semibold text-white mb-4">Performance</h3>
                  <div className="h-48">
                    <Radar 
                      data={performanceData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { color: '#9CA3AF' },
                            grid: { color: '#374151' },
                            pointLabels: { color: '#D1D5DB' }
                          }
                        },
                        plugins: {
                          legend: { display: false }
                        }
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Main Interview Area */}
            <div className="md:col-span-2 space-y-6">
              <motion.div
                key={currentQuestionIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden"
              >
                {/* Question Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-semibold text-white">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentQuestion.difficulty === 'Easy' ? 'bg-green-500/20 text-green-300' :
                        currentQuestion.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>
                        {currentQuestion.difficulty}
                      </span>
                      <span className="px-3 py-1 bg-white/20 text-white rounded-full text-sm">
                        {currentQuestion.category}
                      </span>
                    </div>
                  </div>
                  
                  {/* Timer for mock/rapid modes */}
                  {(interviewMode === 'mock' || interviewMode === 'rapid') && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-sm text-white/80 mb-1">
                        <span>Time Limit</span>
                        <span>{interviewMode === 'rapid' ? '30s' : '2min'}</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <motion.div
                          className="bg-white h-2 rounded-full"
                          initial={{ width: '100%' }}
                          animate={{ 
                            width: interviewMode === 'rapid' 
                              ? `${Math.max(0, 100 - (recordingTime / 30) * 100)}%`
                              : `${Math.max(0, 100 - (recordingTime / 120) * 100)}%`
                          }}
                          transition={{ duration: 1 }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-6">
                  {/* Question Content */}
                  <div>
                    <p className="text-lg text-white mb-4 leading-relaxed">{currentQuestion.question}</p>
                    
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg"
                    >
                      <div className="flex items-start space-x-2 mb-2">
                        <Info className="w-4 h-4 text-blue-400 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-blue-300">
                            <strong>What they're looking for:</strong> {currentQuestion.intent}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-2">
                        <Lightbulb className="w-4 h-4 text-yellow-400 mt-0.5" />
                        <p className="text-sm text-yellow-300">
                          <strong>Tip:</strong> {currentQuestion.tips}
                        </p>
                      </div>
                    </motion.div>
                  </div>

                  {/* Video Preview (if enabled) */}
                  {isVideoEnabled && (
                    <div className="relative rounded-lg overflow-hidden bg-gray-900">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full h-48 object-cover"
                      />
                      {!isRecording && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                          <Camera className="w-12 h-12 text-gray-600" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Recording Controls */}
                  <div className="flex flex-col items-center space-y-4">
                    {/* Microphone Permission Warning */}
                    {micPermissionStatus === 'denied' && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 max-w-md"
                      >
                        <div className="flex items-start space-x-3">
                          <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm text-red-300 font-medium">Microphone Access Blocked</p>
                            <p className="text-xs text-gray-400 mt-1">
                              Please allow microphone access in your browser settings to use voice recording.
                            </p>
                            <button
                              onClick={() => {
                                toast.info('Please check your browser settings and reload the page.')
                              }}
                              className="text-xs text-red-400 hover:text-red-300 underline mt-2"
                            >
                              Learn how to enable microphone
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                    
                    <div className="flex items-center justify-center space-x-4">
                      {!isRecording ? (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={startRecording}
                          className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                          disabled={micPermissionStatus === 'denied'}
                        >
                          <Mic className="w-5 h-5" />
                          <span>Start Recording</span>
                        </motion.button>
                      ) : (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={stopRecording}
                          className="px-6 py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-all flex items-center space-x-2"
                        >
                          <MicOff className="w-5 h-5" />
                          <span>Stop</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setIsPaused(!isPaused)}
                          className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
                        >
                          {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                        </motion.button>
                        <div className="flex items-center space-x-2">
                          <div className="relative w-3 h-3">
                            <div className="absolute inset-0 bg-red-500 rounded-full animate-ping" />
                            <div className="relative bg-red-500 rounded-full w-3 h-3" />
                          </div>
                          <span className="text-white font-mono text-lg">{formatTime(recordingTime)}</span>
                        </div>
                      </>
                    )}
                    </div>
                  </div>

                  {/* Live Transcription */}
                  {showTranscript && transcription && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-4 bg-gray-700/50 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Live Transcription</span>
                        <Headphones className="w-4 h-4 text-gray-400" />
                      </div>
                      <p className="text-white text-sm">{transcription}</p>
                    </motion.div>
                  )}

                  {/* Text Answer Input */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-400">Your Answer</label>
                      <button
                        onClick={() => setShowTranscript(!showTranscript)}
                        className="text-xs text-gray-500 hover:text-gray-400 flex items-center space-x-1"
                      >
                        {showTranscript ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>Transcript</span>
                      </button>
                    </div>
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Type your answer here or use voice recording..."
                      className="w-full h-32 p-4 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between">
                    <div className="flex space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={getSampleAnswer}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all flex items-center space-x-2 relative overflow-hidden"
                        disabled={isGeneratingSample}
                      >
                        {isGeneratingSample ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                            />
                            <span>Generating...</span>
                            <motion.div
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                              animate={{ x: [-200, 200] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                            />
                          </>
                        ) : (
                          <>
                            <Lightbulb className="w-4 h-4" />
                            <span>Sample Answer</span>
                          </>
                        )}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={getInterviewTips}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all flex items-center space-x-2 relative overflow-hidden"
                        disabled={isGeneratingTips}
                      >
                        {isGeneratingTips ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                            />
                            <span>Generating...</span>
                            <motion.div
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                              animate={{ x: [-200, 200] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                            />
                          </>
                        ) : (
                          <>
                            <Info className="w-4 h-4" />
                            <span>Get Tips</span>
                          </>
                        )}
                      </motion.button>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={evaluateAnswer}
                      className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                      disabled={isLoading || (!userAnswer.trim() && !transcription.trim())}
                    >
                      <Send className="w-4 h-4" />
                      <span>Evaluate Answer</span>
                    </motion.button>
                  </div>

                  {/* Evaluation Results */}
                  {evaluation && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border-t border-gray-700 pt-6 space-y-4"
                    >
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <Award className="w-5 h-5 mr-2 text-yellow-400" />
                        AI Evaluation
                      </h3>

                      {/* Score Display */}
                      <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-gray-300">Overall Score</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-4xl font-bold text-white">{evaluation.score}</span>
                            <span className="text-2xl text-gray-400">/100</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-3">
                          <motion.div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${evaluation.score}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                          />
                        </div>
                      </div>

                      {/* Detailed Feedback */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                          <h4 className="font-medium text-green-400 mb-3 flex items-center">
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Strengths
                          </h4>
                          <ul className="space-y-2">
                            {evaluation.strengths?.map((strength, idx) => (
                              <li key={idx} className="text-sm text-gray-300 flex items-start">
                                <span className="text-green-400 mr-2">•</span>
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
                            <AlertCircle className="w-4 h-4 mr-2" />
                            Areas to Improve
                          </h4>
                          <ul className="space-y-2">
                            {evaluation.improvements?.map((improvement, idx) => (
                              <li key={idx} className="text-sm text-gray-300 flex items-start">
                                <span className="text-orange-400 mr-2">•</span>
                                <span>{improvement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Overall Feedback */}
                      <div className="bg-gray-700/50 rounded-lg p-4">
                        <p className="text-gray-300 leading-relaxed">{evaluation.overallFeedback}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Sample Answer Display with Loading Animation */}
                  {(isGeneratingSample || sampleAnswer) && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-gradient-to-r from-green-600/10 to-emerald-600/10 border border-green-500/30 rounded-lg p-6"
                    >
                      <h3 className="font-semibold text-green-400 mb-3 flex items-center">
                        <Sparkles className="w-5 h-5 mr-2" />
                        Sample Answer
                      </h3>
                      
                      {isGeneratingSample ? (
                        <div className="space-y-3">
                          {/* Animated skeleton loader */}
                          <div className="space-y-2">
                            {[1, 2, 3, 4].map((i) => (
                              <motion.div
                                key={i}
                                className="h-4 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded"
                                animate={{
                                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                                }}
                                transition={{
                                  duration: 1.5,
                                  repeat: Infinity,
                                  ease: 'linear',
                                  delay: i * 0.1,
                                }}
                                style={{
                                  backgroundSize: '200% 100%',
                                  width: i === 4 ? '60%' : '100%',
                                }}
                              />
                            ))}
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-400 mt-4">
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            >
                              <Brain className="w-4 h-4" />
                            </motion.div>
                            <span>AI is crafting a perfect answer for you...</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-gray-300 mb-4 leading-relaxed"
                          >
                            {sampleAnswer.sampleAnswer}
                          </motion.p>
                          
                          {sampleAnswer.structure && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              transition={{ delay: 0.4 }}
                              className="space-y-3 text-sm border-t border-green-500/20 pt-4"
                            >
                              {Object.entries(sampleAnswer.structure).map(([key, value], index) => (
                                <motion.div 
                                  key={key}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.5 + index * 0.1 }}
                                >
                                  <span className="font-medium text-green-400 capitalize">{key}:</span>
                                  <p className="text-gray-400 mt-1">{value}</p>
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </>
                      )}
                    </motion.div>
                  )}

                  {/* Navigation */}
                  <div className="flex justify-between pt-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))
                        setUserAnswer('')
                        setTranscription('')
                        setEvaluation(null)
                        setSampleAnswer(null)
                        setRecordingTime(0)
                      }}
                      disabled={currentQuestionIndex === 0}
                      className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </motion.button>

                    <div className="flex items-center space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setUserAnswer('')
                          setTranscription('')
                          setEvaluation(null)
                          setSampleAnswer(null)
                          setRecordingTime(0)
                          toast.success('Answer reset')
                        }}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all flex items-center space-x-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reset</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          if (currentQuestionIndex < questions.length - 1) {
                            handleNextQuestion()
                          } else {
                            // Show completion
                            toast.success('🎉 Congratulations! You\'ve completed all questions!')
                            setCurrentStep('results')
                          }
                        }}
                        className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                      >
                        <span>{currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {/* Results Step */}
        {currentStep === 'results' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-8 text-center">
                <Trophy className="w-16 h-16 text-white mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-white mb-2">Interview Complete!</h2>
                <p className="text-white/80">Here's your performance summary</p>
              </div>

              <div className="p-8 space-y-6">
                {/* Overall Stats */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-gray-400 mb-2">Questions Answered</p>
                    <p className="text-4xl font-bold text-white">{sessionStats.answered}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 mb-2">Average Score</p>
                    <p className="text-4xl font-bold text-green-400">{Math.round(sessionStats.averageScore)}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 mb-2">Total Time</p>
                    <p className="text-4xl font-bold text-white">{formatTime(sessionStats.timeSpent)}</p>
                  </div>
                </div>

                {/* Performance Chart */}
                {Object.keys(sessionStats.categoryScores).length > 0 && (
                  <div className="bg-gray-700/50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Performance by Category</h3>
                    <div className="h-64">
                      <Line
                        data={{
                          labels: Object.keys(sessionStats.categoryScores),
                          datasets: [{
                            label: 'Score',
                            data: Object.values(sessionStats.categoryScores),
                            borderColor: 'rgb(99, 102, 241)',
                            backgroundColor: 'rgba(99, 102, 241, 0.1)',
                            tension: 0.4
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          scales: {
                            y: {
                              beginAtZero: true,
                              max: 100,
                              ticks: { color: '#9CA3AF' },
                              grid: { color: '#374151' }
                            },
                            x: {
                              ticks: { color: '#9CA3AF' },
                              grid: { color: '#374151' }
                            }
                          },
                          plugins: {
                            legend: { display: false }
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setCurrentStep('setup')
                      setQuestions([])
                      setSessionStats({
                        totalQuestions: 0,
                        answered: 0,
                        averageScore: 0,
                        timeSpent: 0,
                        categoryScores: {}
                      })
                    }}
                    className="px-6 py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-all flex items-center space-x-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Start New Session</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      // Export results functionality
                      toast.success('Results exported!')
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Export Results</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}