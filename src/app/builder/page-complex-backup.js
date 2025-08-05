'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { enhancedFetch } from '@/lib/api-migration-helper'
import { 
  ArrowLeft, 
  ArrowRight, 
  User, 
  Briefcase, 
  GraduationCap, 
  Code, 
  Folder, 
  Award,
  Eye,
  Download,
  Save,
  Sparkles,
  Zap,
  CheckCircle,
  Plus,
  Trash2,
  Edit,
  Target,
  Brain,
  Wand2,
  Globe,
  Star,
  TrendingUp,
  Users,
  Clock,
  Shield,
  Cpu,
  Lightbulb,
  MessageCircle,
  BarChart3,
  Crown,
  Rocket,
  Search,
  FileText,
  Camera,
  Mic,
  Languages,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Bookmark,
  Tag,
  Hash,
  Layers,
  Settings,
  RefreshCw,
  Upload,
  Palette,
  Type,
  Layout,
  Maximize,
  Filter,
  SortDesc,
  TrendingDown,
  Activity,
  PieChart,
  Sliders,
  ToggleLeft,
  AlertTriangle,
  Info,
  HelpCircle,
  Building2,
  Building,
  Trophy,
  Heart,
  BookOpen,
  Archive,
  List,
  X
} from 'lucide-react'
import Link from 'next/link'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import TextArea from '../../ui/TextArea'
import Select from '../../ui/Select'
import OverleafPreview from '../../components/OverleafPreview'
import ResumeUploader from '../../components/ResumeUploader'

const STEPS = [
  { id: 'personal', label: 'Personal Info', icon: User, color: 'cyber-blue' },
  { id: 'experience', label: 'Experience', icon: Briefcase, color: 'cyber-purple' },
  { id: 'education', label: 'Education', icon: GraduationCap, color: 'cyber-cyan' },
  { id: 'skills', label: 'Skills', icon: Code, color: 'cyber-green' },
  { id: 'projects', label: 'Projects', icon: Folder, color: 'cyber-orange' },
  { id: 'achievements', label: 'Achievements', icon: Award, color: 'cyber-pink' }
]

const AI_ENHANCEMENTS = [
  { id: 'ats-optimizer', name: 'ATS Optimizer', icon: Brain, description: 'Optimize for applicant tracking systems' },
  { id: 'keyword-enhancer', name: 'Keyword Enhancer', icon: Sparkles, description: 'Add industry keywords' },
  { id: 'impact-quantifier', name: 'Impact Quantifier', icon: TrendingUp, description: 'Add metrics and numbers' },
  { id: 'action-verb-optimizer', name: 'Action Verb Optimizer', icon: Zap, description: 'Strengthen action verbs' },
  { id: 'achievement-highlighter', name: 'Achievement Highlighter', icon: Trophy, description: 'Highlight key achievements' },
  { id: 'skill-recommender', name: 'Skill Recommender', icon: Lightbulb, description: 'Suggest relevant skills' },
  { id: 'format-optimizer', name: 'Format Optimizer', icon: Layout, description: 'Optimize layout and formatting' },
  { id: 'grammar-checker', name: 'Grammar Checker', icon: CheckCircle, description: 'Check grammar and style' },
  { id: 'length-optimizer', name: 'Length Optimizer', icon: Layers, description: 'Optimize content length' },
  { id: 'job-matcher', name: 'Job Matcher', icon: Target, description: 'Match to job descriptions' },
  { id: 'industry-customizer', name: 'Industry Customizer', icon: Building2, description: 'Industry-specific formatting' },
  { id: 'experience-enhancer', name: 'Experience Enhancer', icon: Rocket, description: 'Enhance work descriptions' },
  { id: 'education-optimizer', name: 'Education Optimizer', icon: GraduationCap, description: 'Optimize education section' },
  { id: 'project-enhancer', name: 'Project Enhancer', icon: Folder, description: 'Enhance project descriptions' },
  { id: 'contact-optimizer', name: 'Contact Optimizer', icon: Mail, description: 'Optimize contact information' },
  { id: 'summary-generator', name: 'Summary Generator', icon: FileText, description: 'Generate professional summary' },
  { id: 'bullet-optimizer', name: 'Bullet Optimizer', icon: List, description: 'Optimize bullet points' },
  { id: 'readability-enhancer', name: 'Readability Enhancer', icon: Eye, description: 'Improve readability' },
  { id: 'consistency-checker', name: 'Consistency Checker', icon: CheckCircle, description: 'Ensure consistency' },
  { id: 'personalization', name: 'Personalization', icon: User, description: 'Personalize for target role' },
  { id: 'competitive-edge', name: 'Competitive Edge', icon: Crown, description: 'Add competitive advantages' },
  { id: 'cultural-adaptation', name: 'Cultural Adaptation', icon: Globe, description: 'Adapt for Indian market' },
  { id: 'modern-formatting', name: 'Modern Formatting', icon: Palette, description: 'Apply modern design' },
  { id: 'social-proof', name: 'Social Proof', icon: Users, description: 'Add credibility elements' },
  { id: 'call-to-action', name: 'Call to Action', icon: MessageCircle, description: 'Add compelling CTAs' },
  { id: 'value-proposition', name: 'Value Proposition', icon: Star, description: 'Highlight unique value' },
  { id: 'storytelling', name: 'Storytelling', icon: BookOpen, description: 'Create compelling narrative' },
  { id: 'tech-optimization', name: 'Tech Optimization', icon: Cpu, description: 'Optimize for tech roles' },
  { id: 'leadership-focus', name: 'Leadership Focus', icon: Crown, description: 'Highlight leadership skills' },
  { id: 'innovation-showcase', name: 'Innovation Showcase', icon: Lightbulb, description: 'Showcase innovations' },
  { id: 'results-focus', name: 'Results Focus', icon: BarChart3, description: 'Focus on measurable results' },
  { id: 'collaboration-highlight', name: 'Collaboration Highlight', icon: Users, description: 'Highlight teamwork' },
  { id: 'problem-solving', name: 'Problem Solving', icon: Settings, description: 'Showcase problem-solving' },
  { id: 'adaptability', name: 'Adaptability', icon: RefreshCw, description: 'Show adaptability' },
  { id: 'learning-growth', name: 'Learning & Growth', icon: TrendingUp, description: 'Highlight continuous learning' },
  { id: 'client-focus', name: 'Client Focus', icon: Heart, description: 'Show client-centric approach' },
  { id: 'process-improvement', name: 'Process Improvement', icon: Settings, description: 'Highlight process improvements' },
  { id: 'cost-savings', name: 'Cost Savings', icon: DollarSign, description: 'Quantify cost savings' },
  { id: 'time-management', name: 'Time Management', icon: Clock, description: 'Show time management skills' },
  { id: 'quality-assurance', name: 'Quality Assurance', icon: Shield, description: 'Highlight quality focus' },
  { id: 'vendor-management', name: 'Vendor Management', icon: Building, description: 'Show vendor management' },
  { id: 'stakeholder-engagement', name: 'Stakeholder Engagement', icon: Users, description: 'Highlight stakeholder skills' },
  { id: 'strategic-thinking', name: 'Strategic Thinking', icon: Brain, description: 'Show strategic abilities' },
  { id: 'digital-transformation', name: 'Digital Transformation', icon: Zap, description: 'Highlight digital skills' },
  { id: 'data-driven', name: 'Data-Driven Decisions', icon: BarChart3, description: 'Show data-driven approach' },
  { id: 'agile-methodology', name: 'Agile Methodology', icon: RefreshCw, description: 'Highlight agile experience' }
]

// Default resume data structure to prevent undefined errors
const DEFAULT_RESUME_DATA = {
  personalInfo: {
    name: '',
    title: '',
    email: '',
    phone: '',
    address: '',
    linkedin: '',
    github: ''
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  achievements: []
}

export default function ResumeBuilder() {
  const [currentStep, setCurrentStep] = useState(0)
  const [resumeData, setResumeData] = useState(DEFAULT_RESUME_DATA)
  const [isClient, setIsClient] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedEnhancements, setSelectedEnhancements] = useState([])
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [enhancementStatus, setEnhancementStatus] = useState({})
  const [showEnhancementSuccess, setShowEnhancementSuccess] = useState(false)
  const [showResumeUpload, setShowResumeUpload] = useState(true)
  const [jobDescription, setJobDescription] = useState('')
  const [uploadedResumeData, setUploadedResumeData] = useState(null)

  useEffect(() => {
    setIsClient(true)
    try {
      if (typeof window !== 'undefined') {
        const savedData = localStorage.getItem('resumeData')
        if (savedData) {
          const parsedData = JSON.parse(savedData)
          // Merge with default data to ensure all properties exist
          setResumeData({
            ...DEFAULT_RESUME_DATA,
            ...parsedData,
            personalInfo: {
              ...DEFAULT_RESUME_DATA.personalInfo,
              ...(parsedData.personalInfo || {})
            }
          })
        }
      }
    } catch (error) {
      console.error('Error loading saved data:', error)
      setResumeData(DEFAULT_RESUME_DATA)
    }
  }, [])

  useEffect(() => {
    if (isClient && typeof window !== 'undefined') {
      const timeoutId = setTimeout(() => {
        try {
          localStorage.setItem('resumeData', JSON.stringify(resumeData))
          console.log('Resume data auto-saved')
        } catch (error) {
          console.error('Error saving data:', error)
        }
      }, 1000)
      return () => clearTimeout(timeoutId)
    }
  }, [resumeData, isClient])

  const updateResumeData = (section, data) => {
    setResumeData(prev => ({ ...prev, [section]: data }))
  }

  const addArrayItem = (section, newItem) => {
    setResumeData(prev => ({ ...prev, [section]: [...(prev[section] || []), newItem] }))
  }

  const removeArrayItem = (section, index) => {
    setResumeData(prev => ({ ...prev, [section]: (prev[section] || []).filter((_, i) => i !== index) }))
  }

  const updateArrayItem = (section, index, updatedItem) => {
    setResumeData(prev => ({ ...prev, [section]: (prev[section] || []).map((item, i) => i === index ? updatedItem : item) }))
  }

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const saveResume = async () => {
    setIsSaving(true)
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('resumeData', JSON.stringify(resumeData))
        await new Promise(resolve => setTimeout(resolve, 1000))
        console.log('Resume saved successfully!')
      }
    } catch (error) {
      console.error('Error saving resume:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const enhanceWithAI = async () => {
    if (selectedEnhancements.length === 0) {
      alert('Please select at least one enhancement')
      return
    }

    // Validate that we have resume data
    if (!resumeData || Object.keys(resumeData).length === 0) {
      alert('Please fill in some resume data before applying AI enhancements')
      return
    }

    setIsEnhancing(true)
    setEnhancementStatus({})
    const results = []
    const errors = []

    try {
      console.log(`🔄 Applying ${selectedEnhancements.length} enhancements...`)
      
      // Process each enhancement
      for (const enhancement of selectedEnhancements) {
        console.log(`🔄 Applying ${enhancement} enhancement...`)
        setEnhancementStatus(prev => ({ ...prev, [enhancement]: 'processing' }))
        
        try {
          const response = await enhancedFetch('/api/ai-enhance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              resumeData,
              enhancementType: enhancement,
              jobDescription: '', // Add job description if available
              targetRole: '', // Add target role if available
              experienceLevel: 'mid'
            })
          })

          if (response.ok) {
            const result = await response.json()
            console.log(`✅ Enhancement ${enhancement} applied:`, result)
            results.push({ enhancement, result })
            setEnhancementStatus(prev => ({ ...prev, [enhancement]: 'success' }))
            
            // Apply the enhancement to the resume data
            if (result.success && result.enhancedData) {
              console.log(`🔄 Applying ${enhancement} enhancement to resume data...`)
              applyEnhancementResult(enhancement, result.enhancedData)
              
              // Force a re-render by updating the state
              setResumeData(prevData => ({ ...prevData }))
            }
          } else {
            const errorData = await response.json()
            console.error(`❌ Enhancement ${enhancement} failed:`, errorData)
            errors.push({ enhancement, error: errorData.error || 'Unknown error' })
            setEnhancementStatus(prev => ({ ...prev, [enhancement]: 'error' }))
          }
        } catch (error) {
          console.error(`❌ Enhancement ${enhancement} error:`, error)
          errors.push({ enhancement, error: error.message })
        }
      }
      
      // Show results
      if (results.length > 0) {
        console.log('✅ Enhancements applied successfully!')
        setShowEnhancementSuccess(true)
        setTimeout(() => setShowEnhancementSuccess(false), 5000) // Hide after 5 seconds
      }
      
      if (errors.length > 0) {
        console.error('❌ Some enhancements failed:', errors)
        const errorMessage = `Failed to apply ${errors.length} enhancement(s):\n${errors.map(e => `• ${e.enhancement}: ${e.error}`).join('\n')}`
        alert(errorMessage)
      }
      
    } catch (error) {
      console.error('❌ Error applying enhancements:', error)
      alert(`Error applying enhancements: ${error.message}`)
    } finally {
      setIsEnhancing(false)
    }
  }

  const applyEnhancementResult = (enhancementType, enhancedData) => {
    try {
      console.log(`🔄 Applying ${enhancementType} enhancement to resume...`)
      
      // Handle different enhancement types
      switch (enhancementType) {
        case 'ats-optimizer':
          if (enhancedData.experience) {
            console.log('✅ ATS Optimization applied to experience')
            updateResumeData('experience', enhancedData.experience)
          }
          if (enhancedData.skills) {
            console.log('✅ ATS Optimization applied to skills')
            updateResumeData('skills', enhancedData.skills)
          }
          break
          
        case 'keyword-enhancer':
          if (enhancedData.skills) {
            console.log('✅ Keywords enhanced in skills')
            updateResumeData('skills', enhancedData.skills)
          }
          if (enhancedData.experience) {
            console.log('✅ Keywords enhanced in experience')
            updateResumeData('experience', enhancedData.experience)
          }
          break
          
        case 'impact-quantifier':
          if (enhancedData.experience) {
            console.log('✅ Impact quantification applied to experience')
            updateResumeData('experience', enhancedData.experience)
          }
          break
          
        case 'action-verb-optimizer':
          if (enhancedData.experience) {
            console.log('✅ Action verbs optimized in experience')
            updateResumeData('experience', enhancedData.experience)
          }
          break
          
        case 'achievement-highlighter':
          if (enhancedData.experience) {
            console.log('✅ Achievements highlighted in experience')
            updateResumeData('experience', enhancedData.experience)
          }
          if (enhancedData.achievements) {
            console.log('✅ Achievements section enhanced')
            updateResumeData('achievements', enhancedData.achievements)
          }
          break
          
        case 'skill-recommender':
          if (enhancedData.skills) {
            console.log('✅ Skills recommended and added')
            updateResumeData('skills', enhancedData.skills)
          }
          break
          
        case 'summary-generator':
          if (enhancedData.summary) {
            console.log('✅ Professional summary generated')
            updateResumeData('summary', enhancedData.summary)
          }
          break
          
        case 'experience-enhancer':
          if (enhancedData.experience) {
            console.log('✅ Experience section enhanced')
            updateResumeData('experience', enhancedData.experience)
          }
          break
          
        case 'project-enhancer':
          if (enhancedData.projects) {
            console.log('✅ Projects section enhanced')
            updateResumeData('projects', enhancedData.projects)
          }
          break
          
        case 'education-optimizer':
          if (enhancedData.education) {
            console.log('✅ Education section optimized')
            updateResumeData('education', enhancedData.education)
          }
          break
          
        default:
          // For other enhancement types, try to apply as general improvement
          console.log(`🔄 Applying general enhancement for ${enhancementType}`)
          Object.keys(enhancedData).forEach(section => {
            if (['personalInfo', 'experience', 'education', 'skills', 'projects', 'achievements', 'summary'].includes(section)) {
              console.log(`✅ Updating ${section} with enhanced data`)
              updateResumeData(section, enhancedData[section])
            }
          })
          break
      }
      
      console.log(`✅ ${enhancementType} enhancement applied successfully!`)
    } catch (error) {
      console.error(`❌ Error applying ${enhancementType} result:`, error)
    }
  }

  const toggleEnhancement = (enhancementId) => {
    setSelectedEnhancements(prev => 
      prev.includes(enhancementId)
        ? prev.filter(id => id !== enhancementId)
        : [...prev, enhancementId]
    )
  }

  const handleUploadSuccess = async (uploadResult) => {
    console.log('📤 Resume uploaded successfully:', uploadResult)
    
    // Store uploaded data
    setUploadedResumeData(uploadResult)
    setJobDescription(uploadResult.jobDescription || '')
    
    // Auto-fill the resume builder with extracted data
    if (uploadResult.structuredData) {
      setResumeData({
        ...DEFAULT_RESUME_DATA,
        ...uploadResult.structuredData
      })
    }
    
    // Move directly to enhancement selection (skip manual building steps)
    setShowResumeUpload(false)
    setCurrentStep(STEPS.length - 1) // Go to last step (enhancements)
    
    console.log('✅ Resume auto-filled, ready for enhancements!')
  }

  // Simplified enhancement function to avoid runtime issues
  const handleEnhancement = async (enhancementType) => {
    if (!uploadedResumeData?.jobDescription) {
      alert('Job description is required for enhancements')
      return
    }

    try {
      setIsEnhancing(true)
      setEnhancementStatus(prev => ({ ...prev, [enhancementType]: 'loading' }))

      console.log(`🔄 Applying ${enhancementType} enhancement...`)

              const response = await enhancedFetch('/api/ai-enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          enhancementType,
          jobDescription: uploadedResumeData.jobDescription,
          targetRole: 'auto-detected',
          experienceLevel: 'mid'
        })
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success && result.enhancedData) {
          setResumeData(prevData => ({
            ...prevData,
            ...result.enhancedData
          }))
          setEnhancementStatus(prev => ({ ...prev, [enhancementType]: 'completed' }))
          console.log(`✅ ${enhancementType} applied successfully`)
        } else {
          throw new Error(result.error || 'Enhancement failed')
        }
      } else {
        throw new Error('Network error')
      }
    } catch (error) {
      console.error(`❌ ${enhancementType} failed:`, error)
      setEnhancementStatus(prev => ({ ...prev, [enhancementType]: 'error' }))
      alert(`${enhancementType} failed: ${error.message}`)
    } finally {
      setIsEnhancing(false)
    }
  }

  const renderPersonalInfo = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-cyber-blue to-cyber-purple rounded-full flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white font-cyber">Personal Information</h2>
          <p className="text-gray-400 font-tech">Tell us about yourself</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Full Name"
          value={resumeData?.personalInfo?.name || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            name: e.target.value 
          })}
          placeholder="Enter your full name"
          required
        />
        <Input
          label="Professional Title"
          value={resumeData?.personalInfo?.title || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            title: e.target.value 
          })}
          placeholder="e.g., Software Engineer"
        />
        <Input
          label="Email Address"
          type="email"
          value={resumeData?.personalInfo?.email || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            email: e.target.value 
          })}
          placeholder="your.email@example.com"
          required
        />
        <Input
          label="Phone Number"
          value={resumeData?.personalInfo?.phone || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            phone: e.target.value 
          })}
          placeholder="+91 9876543210"
        />
        <Input
          label="Address"
          value={resumeData?.personalInfo?.address || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            address: e.target.value 
          })}
          placeholder="City, State, Country"
        />
        <Input
          label="LinkedIn Profile"
          value={resumeData?.personalInfo?.linkedin || ''}
          onChange={(e) => updateResumeData('personalInfo', { 
            ...resumeData.personalInfo, 
            linkedin: e.target.value 
          })}
          placeholder="linkedin.com/in/yourprofile"
        />
      </div>

      <div className="mt-8">
        <label className="block text-white font-tech text-lg mb-3">Professional Summary</label>
        <TextArea
          value={resumeData?.summary || ''}
          onChange={(e) => updateResumeData('summary', e.target.value)}
          placeholder="Write a compelling professional summary that highlights your key strengths and career objectives..."
          rows={4}
        />
      </div>
    </motion.div>
  )

  const renderExperience = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyber-purple to-cyber-pink rounded-full flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white font-cyber">Work Experience</h2>
            <p className="text-gray-400 font-tech">Add your professional experience</p>
          </div>
        </div>
        <Button
          onClick={() => addArrayItem('experience', {
            position: '',
            company: '',
            startDate: '',
            endDate: '',
            description: '',
            current: false
          })}
          variant="primary"
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </Button>
      </div>

      <div className="space-y-6">
        {(resumeData?.experience || []).map((exp, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-700 border border-cyber-blue/20 rounded-lg p-6 space-y-4"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold text-white">Experience #{index + 1}</h3>
              <Button
                onClick={() => removeArrayItem('experience', index)}
                variant="danger"
                size="sm"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Position Title"
                value={exp?.position || ''}
                onChange={(e) => updateArrayItem('experience', index, { ...exp, position: e.target.value })}
                placeholder="e.g., Senior Software Engineer"
              />
              <Input
                label="Company Name"
                value={exp?.company || ''}
                onChange={(e) => updateArrayItem('experience', index, { ...exp, company: e.target.value })}
                placeholder="e.g., Tech Solutions Inc."
              />
              <Input
                label="Start Date"
                type="month"
                value={exp?.startDate || ''}
                onChange={(e) => updateArrayItem('experience', index, { ...exp, startDate: e.target.value })}
              />
              <Input
                label="End Date"
                type="month"
                value={exp?.endDate || ''}
                onChange={(e) => updateArrayItem('experience', index, { ...exp, endDate: e.target.value })}
                disabled={exp?.current}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`current-${index}`}
                checked={exp?.current || false}
                onChange={(e) => updateArrayItem('experience', index, { 
                  ...exp, 
                  current: e.target.checked, 
                  endDate: e.target.checked ? '' : exp?.endDate 
                })}
                className="w-4 h-4 text-cyber-blue bg-dark-600 border-cyber-blue/30 rounded focus:ring-cyber-blue"
              />
              <label htmlFor={`current-${index}`} className="text-gray-300 font-tech">
                I currently work here
              </label>
            </div>

            <TextArea
              label="Job Description & Achievements"
              value={exp?.description || ''}
              onChange={(e) => updateArrayItem('experience', index, { ...exp, description: e.target.value })}
              placeholder="Describe your responsibilities, achievements, and impact in this role..."
              rows={4}
            />
          </motion.div>
        ))}

        {(!resumeData?.experience || resumeData.experience.length === 0) && (
          <div className="text-center py-12 border-2 border-dashed border-gray-600 rounded-lg">
            <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 font-tech">No work experience added yet</p>
            <p className="text-gray-500 text-sm">Click "Add Experience" to get started</p>
          </div>
        )}
      </div>
    </motion.div>
  )

  const renderEducation = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyber-cyan to-cyber-green rounded-full flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white font-cyber">Education</h2>
            <p className="text-gray-400 font-tech">Add your educational background</p>
          </div>
        </div>
        <Button
          onClick={() => addArrayItem('education', {
            degree: '',
            institution: '',
            year: '',
            grade: '',
            description: ''
          })}
          variant="primary"
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </Button>
      </div>

      <div className="space-y-6">
        {(resumeData?.education || []).map((edu, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-700 border border-cyber-blue/20 rounded-lg p-6 space-y-4"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold text-white">Education #{index + 1}</h3>
              <Button
                onClick={() => removeArrayItem('education', index)}
                variant="danger"
                size="sm"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Degree"
                value={edu?.degree || ''}
                onChange={(e) => updateArrayItem('education', index, { ...edu, degree: e.target.value })}
                placeholder="e.g., Bachelor of Technology"
              />
              <Input
                label="Institution"
                value={edu?.institution || ''}
                onChange={(e) => updateArrayItem('education', index, { ...edu, institution: e.target.value })}
                placeholder="e.g., Indian Institute of Technology"
              />
              <Input
                label="Year of Completion"
                value={edu?.year || ''}
                onChange={(e) => updateArrayItem('education', index, { ...edu, year: e.target.value })}
                placeholder="e.g., 2023"
              />
              <Input
                label="Grade/CGPA"
                value={edu?.grade || ''}
                onChange={(e) => updateArrayItem('education', index, { ...edu, grade: e.target.value })}
                placeholder="e.g., 8.5 CGPA"
              />
            </div>

            <TextArea
              label="Additional Details"
              value={edu?.description || ''}
              onChange={(e) => updateArrayItem('education', index, { ...edu, description: e.target.value })}
              placeholder="Relevant coursework, thesis, achievements..."
              rows={3}
            />
          </motion.div>
        ))}

        {(!resumeData?.education || resumeData.education.length === 0) && (
          <div className="text-center py-12 border-2 border-dashed border-gray-600 rounded-lg">
            <GraduationCap className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 font-tech">No education added yet</p>
            <p className="text-gray-500 text-sm">Click "Add Education" to get started</p>
          </div>
        )}
      </div>
    </motion.div>
  )

  const renderSkills = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-cyber-green to-cyber-orange rounded-full flex items-center justify-center">
          <Code className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white font-cyber">Skills</h2>
          <p className="text-gray-400 font-tech">List your technical and soft skills</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 mb-4">
          {(Array.isArray(resumeData?.skills) ? resumeData.skills : []).map((skill, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-cyber-blue/20 border border-cyber-blue/30 rounded-full px-3 py-1 flex items-center space-x-2"
            >
              <span className="text-white font-tech text-sm">{skill}</span>
              <button
                onClick={() => removeArrayItem('skills', index)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="flex space-x-2">
          <Input
            placeholder="Add a skill (e.g., JavaScript, Leadership)"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                addArrayItem('skills', e.target.value.trim())
                e.target.value = ''
              }
            }}
            className="flex-1"
          />
          <Button
            onClick={(e) => {
              const input = e.target.previousElementSibling
              if (input.value.trim()) {
                addArrayItem('skills', input.value.trim())
                input.value = ''
              }
            }}
            variant="primary"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-6">
          {['JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'AWS', 'Docker', 'Git', 'Agile', 'Leadership', 'Communication', 'Problem Solving'].map((suggestedSkill) => (
            <button
              key={suggestedSkill}
              onClick={() => {
                const currentSkills = Array.isArray(resumeData?.skills) ? resumeData.skills : []
                if (!currentSkills.includes(suggestedSkill)) {
                  addArrayItem('skills', suggestedSkill)
                }
              }}
              className="text-left p-2 text-sm text-gray-400 hover:text-white hover:bg-cyber-blue/10 rounded border border-gray-600 hover:border-cyber-blue/30 transition-colors font-tech"
            >
              + {suggestedSkill}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )

  const renderProjects = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyber-orange to-cyber-pink rounded-full flex items-center justify-center">
            <Folder className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white font-cyber">Projects</h2>
            <p className="text-gray-400 font-tech">Showcase your best work</p>
          </div>
        </div>
        <Button
          onClick={() => addArrayItem('projects', {
            name: '',
            description: '',
            technologies: '',
            link: ''
          })}
          variant="primary"
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </Button>
      </div>

      <div className="space-y-6">
        {(resumeData?.projects || []).map((project, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-700 border border-cyber-blue/20 rounded-lg p-6 space-y-4"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold text-white">Project #{index + 1}</h3>
              <Button
                onClick={() => removeArrayItem('projects', index)}
                variant="danger"
                size="sm"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Project Name"
                value={project?.name || ''}
                onChange={(e) => updateArrayItem('projects', index, { ...project, name: e.target.value })}
                placeholder="e.g., E-commerce Web Application"
              />
              <Input
                label="Technologies Used"
                value={project?.technologies || ''}
                onChange={(e) => updateArrayItem('projects', index, { ...project, technologies: e.target.value })}
                placeholder="e.g., React, Node.js, MongoDB"
              />
            </div>

            <Input
              label="Project Link (Optional)"
              value={project?.link || ''}
              onChange={(e) => updateArrayItem('projects', index, { ...project, link: e.target.value })}
              placeholder="https://github.com/yourproject or live demo URL"
            />

            <TextArea
              label="Project Description"
              value={project?.description || ''}
              onChange={(e) => updateArrayItem('projects', index, { ...project, description: e.target.value })}
              placeholder="Describe the project, your role, challenges faced, and impact..."
              rows={4}
            />
          </motion.div>
        ))}

        {(!resumeData?.projects || resumeData.projects.length === 0) && (
          <div className="text-center py-12 border-2 border-dashed border-gray-600 rounded-lg">
            <Folder className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 font-tech">No projects added yet</p>
            <p className="text-gray-500 text-sm">Click "Add Project" to showcase your work</p>
          </div>
        )}
      </div>
    </motion.div>
  )

  const renderAchievements = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyber-pink to-cyber-purple rounded-full flex items-center justify-center">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white font-cyber">Achievements</h2>
            <p className="text-gray-400 font-tech">Highlight your accomplishments</p>
          </div>
        </div>
        <Button
          onClick={() => addArrayItem('achievements', '')}
          variant="primary"
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </Button>
      </div>

      <div className="space-y-4">
        {(resumeData?.achievements || []).map((achievement, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-start space-x-3 bg-dark-700 border border-cyber-blue/20 rounded-lg p-4"
          >
            <Star className="w-5 h-5 text-cyber-blue mt-1 flex-shrink-0" />
            <TextArea
              value={achievement || ''}
              onChange={(e) => updateArrayItem('achievements', index, e.target.value)}
              placeholder="Describe your achievement with specific metrics and impact..."
              rows={2}
              className="flex-1"
            />
            <Button
              onClick={() => removeArrayItem('achievements', index)}
              variant="danger"
              size="sm"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </motion.div>
        ))}

        {(!resumeData?.achievements || resumeData.achievements.length === 0) && (
          <div className="text-center py-12 border-2 border-dashed border-gray-600 rounded-lg">
            <Award className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 font-tech">No achievements added yet</p>
            <p className="text-gray-500 text-sm">Click "Add Achievement" to highlight your accomplishments</p>
          </div>
        )}
      </div>

      {/* AI Enhancement Section */}
      <div className="mt-12 bg-gradient-to-r from-cyber-blue/10 to-cyber-purple/10 border border-cyber-blue/30 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Brain className="w-8 h-8 text-cyber-blue" />
          <div>
            <h3 className="text-xl font-bold text-white font-cyber">AI Enhancement Suite</h3>
            <p className="text-gray-400 font-tech">Select enhancements to supercharge your resume</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {AI_ENHANCEMENTS.slice(0, 15).map((enhancement) => {
            const status = enhancementStatus[enhancement.id]
            const isSelected = selectedEnhancements.includes(enhancement.id)
            
            return (
              <motion.div
                key={enhancement.id}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  status === 'success' 
                    ? 'bg-cyber-green/20 border-cyber-green'
                    : status === 'error'
                    ? 'bg-red-500/20 border-red-500'
                    : status === 'processing'
                    ? 'bg-cyber-blue/20 border-cyber-blue animate-pulse'
                    : isSelected
                    ? 'bg-cyber-blue/20 border-cyber-blue'
                    : 'bg-dark-700 border-gray-600 hover:border-cyber-blue/50'
                }`}
                onClick={() => toggleEnhancement(enhancement.id)}
              >
                <div className="flex items-start space-x-3">
                  {status === 'processing' ? (
                    <div className="animate-spin w-5 h-5 mt-0.5 border-2 border-cyber-blue border-t-transparent rounded-full" />
                  ) : (
                    <enhancement.icon className={`w-5 h-5 mt-0.5 ${
                      status === 'success' ? 'text-cyber-green' :
                      status === 'error' ? 'text-red-500' :
                      isSelected ? 'text-cyber-blue' : 'text-gray-400'
                    }`} />
                  )}
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-white">{enhancement.name}</h4>
                    <p className="text-xs text-gray-400 mt-1">{enhancement.description}</p>
                  </div>
                  {status === 'success' && (
                    <CheckCircle className="w-4 h-4 text-cyber-green" />
                  )}
                  {status === 'error' && (
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                  )}
                  {isSelected && !status && (
                    <CheckCircle className="w-4 h-4 text-cyber-blue" />
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-400">
            {selectedEnhancements.length} enhancement{selectedEnhancements.length !== 1 ? 's' : ''} selected
          </div>
          <Button
            onClick={enhanceWithAI}
            disabled={selectedEnhancements.length === 0 || isEnhancing}
            variant="primary"
            className="flex items-center space-x-2"
          >
            {isEnhancing ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                <span>Enhancing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Apply AI Enhancements</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Enhancement Success Notification */}
      <AnimatePresence>
        {showEnhancementSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 right-4 z-50 bg-gradient-to-r from-cyber-green/90 to-cyber-blue/90 backdrop-blur-lg border border-cyber-green/50 rounded-lg p-4 shadow-2xl"
          >
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-6 h-6 text-white" />
              <div>
                <h4 className="text-white font-bold">Enhancements Applied!</h4>
                <p className="text-white/80 text-sm">Your resume has been enhanced with AI improvements</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )

  const renderStepContent = () => {
    switch (STEPS[currentStep].id) {
      case 'personal':
        return renderPersonalInfo()
      case 'experience':
        return renderExperience()
      case 'education':
        return renderEducation()
      case 'skills':
        return renderSkills()
      case 'projects':
        return renderProjects()
      case 'achievements':
        return renderAchievements()
      default:
        return renderPersonalInfo()
    }
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyber-blue border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-white font-cyber">Loading Resume Builder...</p>
        </div>
      </div>
    )
  }

  // Simple upload UI - single clean workflow
  if (showResumeUpload) {
    return (
      <div className="min-h-screen bg-dark-900 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 cyber-grid opacity-20" />
        <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl font-bold text-white font-cyber mb-4">
              AI Resume Enhancement
            </h1>
            <p className="text-xl text-gray-300 font-tech">
              Upload your resume and job description for instant AI enhancements
            </p>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            <ResumeUploader
              onUploadSuccess={handleUploadSuccess}
              onUploadError={(error) => {
                console.error('Upload error:', error)
                alert(`Upload failed: ${error.message}`)
              }}
              requireJobDescription={true}
              className="mb-8"
            />
            
            <div className="mt-8 p-6 glass-morph rounded-xl border border-cyber-blue/20">
              <h3 className="text-lg font-bold text-white font-cyber mb-3">
                🚀 What happens next?
              </h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-xs">1</div>
                  <span>AI extracts and auto-fills your resume data</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-xs">2</div>
                  <span>Skip manual building - go straight to enhancements</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-xs">3</div>
                  <span>Select AI enhancements based on job description</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-xs">4</div>
                  <span>Get enhanced LaTeX code for Overleaf</span>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setShowResumeUpload(false)}
                className="text-cyber-purple hover:text-cyber-blue transition-colors font-tech text-sm"
              >
                Or build from scratch manually →
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
      
      {/* Header */}
      <div className="relative z-10 bg-dark-800/90 backdrop-blur-lg border-b border-cyber-blue/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <ArrowLeft className="w-5 h-5 text-cyber-blue" />
                <span className="text-white font-tech">Back to Home</span>
              </Link>
              <div className="w-px h-6 bg-gray-600" />
              <h1 className="text-2xl font-bold text-white font-cyber">
                {uploadedResumeData ? 'AI Resume Enhancement' : 'Resume Builder'}
              </h1>
              {uploadedResumeData && (
                <div className="flex items-center space-x-2 text-cyber-green">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-tech text-sm">Auto-Filled</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                onClick={saveResume}
                disabled={isSaving}
                variant="outline"
                className="flex items-center space-x-2"
              >
                {isSaving ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? 'Saving...' : 'Save'}</span>
              </Button>
              
              <Link href="/preview">
                <Button variant="primary" className="flex items-center space-x-2">
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400 font-tech">
                Step {currentStep + 1} of {STEPS.length}
              </span>
              <span className="text-sm text-gray-400 font-tech">
                {Math.round(((currentStep + 1) / STEPS.length) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Step Navigation */}
          <div className="flex items-center justify-center space-x-4 mt-6 overflow-x-auto pb-2">
            {STEPS.map((step, index) => (
              <motion.button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                  index === currentStep
                    ? 'bg-cyber-blue/20 border border-cyber-blue text-white'
                    : index < currentStep
                    ? 'bg-green-500/20 border border-green-500 text-green-400'
                    : 'bg-dark-700 border border-gray-600 text-gray-400 hover:border-cyber-blue/50'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <step.icon className="w-4 h-4" />
                <span className="font-tech text-sm">{step.label}</span>
                {index < currentStep && <CheckCircle className="w-4 h-4 text-green-400" />}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-[calc(100vh-200px)]">
        {/* Form Section */}
        <div className="w-1/2 p-6 overflow-y-auto">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-700">
              <Button
                onClick={prevStep}
                disabled={currentStep === 0}
                variant="outline"
                className="border-gray-600 text-gray-400 hover:bg-gray-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              
              <Button
                onClick={nextStep}
                disabled={currentStep === STEPS.length - 1}
                variant="primary"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="w-1/2 border-l border-cyber-blue/20">
          <OverleafPreview
            resumeData={resumeData}
            template="modern"
            onDataChange={setResumeData}
          />
        </div>
      </div>
    </div>
  )
}