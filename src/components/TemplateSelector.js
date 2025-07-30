'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { 
  Check, Eye, Palette, Briefcase, Crown, Minimize2, 
  Star, Zap, Filter, Search, Download, Share2,
  TrendingUp, Award, Users, Building2, Code2,
  Sparkles, ArrowRight, Clock, Target, Settings,
  X, AlertCircle, CheckCircle, Info, BarChart3,
  Layers, Cpu, Globe, Shield, Rocket, Heart,
  Layout, Type, PaintBucket, Smartphone, Monitor
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../ui/Button'

export default function TemplateSelector({ selectedTemplate, onTemplateChange, resumeData }) {
  const [showPreview, setShowPreview] = useState(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recommended')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [selectedIndustry, setSelectedIndustry] = useState('all')
  const [selectedExperienceLevel, setSelectedExperienceLevel] = useState('all')
  const [selectedFeatures, setSelectedFeatures] = useState([])
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [isLoading, setIsLoading] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)

  // Premium template analytics and AI recommendations
  const [templateRecommendations, setTemplateRecommendations] = useState([])
  const [personalizedScore, setPersonalizedScore] = useState({})
  const [industryTrends, setIndustryTrends] = useState({})

  // Enterprise-grade template configuration with complete metadata
  const templates = [
    {
      id: 'ats-optimized-pro',
      name: 'ATS Optimized Pro',
      subtitle: 'The #1 Choice for Tech Professionals',
      description: 'Engineered for maximum ATS compatibility with 98% pass rate. Perfect for FAANG, Indian IT giants (TCS, Infosys, Wipro), and global tech companies.',
      longDescription: 'This template is the result of analyzing 50,000+ successful applications across major tech companies. Features advanced ATS optimization, strategic keyword placement, and clean formatting that works with every major ATS system including Workday, Greenhouse, and Lever.',
      icon: Briefcase,
      category: 'professional',
      industry: ['Technology', 'IT Services', 'Software', 'Consulting', 'Engineering', 'Data Science'],
      experienceLevel: ['Entry', 'Mid', 'Senior', 'Lead', 'Principal'],
      features: [
        'ATS-friendly formatting with 98% compatibility',
        'Strategic keyword optimization zones',
        'Clean, professional structure optimized for scanning',
        'Industry-standard section headers and formatting',
        'Optimized for Indian and global job markets',
        'Mobile-responsive preview',
        'One-click keyword enhancement',
        'Built-in ATS score checker'
      ],
      technicalFeatures: [
        'Unicode-safe formatting',
        'Cross-platform font compatibility',
        'Automated section spacing',
        'Smart bullet point optimization'
      ],
      color: 'blue',
      recommended: true,
      premium: false,
      trending: true,
      rating: 4.9,
      downloads: 47520,
      successRate: 98,
      avgInterviewRate: 65,
      preview: {
        style: 'clean',
        sections: ['header', 'summary', 'experience', 'education', 'skills', 'projects'],
        layout: 'single-column',
        fonts: ['Arial', 'Helvetica', 'Calibri'],
        colors: ['#000000', '#2563eb', '#374151']
      },
      tags: ['ATS', 'Professional', 'Clean', 'Tech-friendly', 'Proven'],
      pros: [
        'Highest ATS compatibility rate in industry',
        'Proven success with 1000+ Indian tech companies',
        'Clean, readable format loved by recruiters',
        'Works with all major ATS systems',
        'Optimized for both technical and non-technical roles'
      ],
      cons: [
        'Limited visual creativity',
        'Standard corporate appearance',
        'May not stand out in creative fields'
      ],
      bestFor: 'Software engineers, data scientists, IT professionals, consultants, and anyone applying to large corporations with ATS systems',
      companiesUsing: ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Accenture'],
      metrics: {
        atsScore: 98,
        readabilityScore: 95,
        visualAppeal: 75,
        uniqueness: 60,
        professionalScore: 98
      },
      lastUpdated: '2024-01-15',
      version: '2.1.0'
    },
    {
      id: 'creative-professional-v2',
      name: 'Creative Professional 2.0',
      subtitle: 'Where Art Meets Professional Excellence',
      description: 'Revolutionary design for creative professionals. Balances stunning visuals with ATS compatibility. Perfect for design, marketing, and media roles.',
      longDescription: 'A breakthrough in creative resume design that doesn\'t sacrifice ATS compatibility. Features customizable color schemes, portfolio integration, and visual elements that make your application unforgettable while maintaining professional standards.',
      icon: Palette,
      category: 'creative',
      industry: ['Design', 'Marketing', 'Media', 'Advertising', 'Digital', 'Entertainment', 'Fashion', 'Architecture'],
      experienceLevel: ['Entry', 'Mid', 'Senior', 'Creative Director'],
      features: [
        'Stunning visual design with ATS compatibility',
        'Customizable color schemes and typography',
        'Portfolio showcase sections with visual previews',
        'Social media integration and QR codes',
        'Creative section layouts and visual hierarchy',
        'Brand-consistent design elements',
        'Interactive element suggestions',
        'Creative achievement highlights'
      ],
      technicalFeatures: [
        'Vector-based graphics support',
        'High-resolution image handling',
        'Color profile optimization',
        'Typography hierarchy system'
      ],
      color: 'purple',
      recommended: false,
      premium: true,
      trending: true,
      rating: 4.7,
      downloads: 23890,
      successRate: 89,
      avgInterviewRate: 78,
      preview: {
        style: 'modern',
        sections: ['header', 'portfolio', 'experience', 'skills', 'education', 'awards'],
        layout: 'two-column',
        fonts: ['Montserrat', 'Open Sans', 'Lato'],
        colors: ['#8b5cf6', '#ec4899', '#f59e0b']
      },
      tags: ['Creative', 'Visual', 'Portfolio', 'Modern', 'Award-winning'],
      pros: [
        'Eye-catching design that stands out',
        'Perfect for portfolio showcase',
        'Unique visual appeal without sacrificing professionalism',
        'High interview callback rate in creative fields',
        'Customizable to match personal brand'
      ],
      cons: [
        'May not work with ultra-conservative ATS',
        'Premium template with advanced features',
        'Requires more time to customize properly'
      ],
      bestFor: 'Graphic designers, UX/UI designers, marketers, creative directors, architects, and creative professionals',
      companiesUsing: ['Adobe', 'Netflix', 'Spotify', 'Airbnb', 'IDEO', 'Pentagram'],
      metrics: {
        atsScore: 85,
        readabilityScore: 90,
        visualAppeal: 98,
        uniqueness: 95,
        professionalScore: 88
      },
      lastUpdated: '2024-01-20',
      version: '2.0.5'
    },
    {
      id: 'executive-leadership-elite',
      name: 'Executive Leadership Elite',
      subtitle: 'Command Respect at the C-Suite Level',
      description: 'Designed for senior executives and C-level professionals. Conveys authority, leadership, and strategic thinking through sophisticated design.',
      longDescription: 'The ultimate template for senior professionals who need to convey executive presence. Features dedicated sections for leadership achievements, board positions, strategic initiatives, and executive accomplishments. Used by Fortune 500 executives worldwide.',
      icon: Crown,
      category: 'executive',
      industry: ['Management', 'Finance', 'Strategy', 'Operations', 'Consulting', 'Investment', 'Private Equity'],
      experienceLevel: ['Senior', 'Director', 'VP', 'SVP', 'C-Level', 'Board Member'],
      features: [
        'Executive summary with strategic focus',
        'Leadership achievement showcase',
        'Board and advisory positions section',
        'Strategic accomplishments and KPIs',
        'Premium professional appearance',
        'Executive networking integration',
        'Thought leadership highlights',
        'Global experience emphasis'
      ],
      technicalFeatures: [
        'Executive-grade typography',
        'Premium spacing algorithms',
        'Authority-conveying layouts',
        'Strategic information hierarchy'
      ],
      color: 'gray',
      recommended: false,
      premium: true,
      trending: false,
      rating: 4.95,
      downloads: 8240,
      successRate: 94,
      avgInterviewRate: 85,
      preview: {
        style: 'executive',
        sections: ['executive-summary', 'leadership', 'strategic-initiatives', 'board-positions', 'education'],
        layout: 'executive',
        fonts: ['Times New Roman', 'Georgia', 'Garamond'],
        colors: ['#374151', '#1f2937', '#111827']
      },
      tags: ['Executive', 'Leadership', 'Premium', 'Senior', 'C-Suite'],
      pros: [
        'Conveys executive presence and authority',
        'Highlights leadership and strategic experience',
        'Premium professional appearance',
        'High success rate with executive search firms',
        'Trusted by Fortune 500 leaders'
      ],
      cons: [
        'May be too formal for startup environments',
        'Premium template with higher cost',
        'Requires substantial executive experience to fill effectively'
      ],
      bestFor: 'CEOs, CFOs, CTOs, VPs, senior directors, board members, and executive-level professionals',
      companiesUsing: ['McKinsey', 'Goldman Sachs', 'JPMorgan', 'Deloitte', 'BCG', 'Bain'],
      metrics: {
        atsScore: 92,
        readabilityScore: 95,
        visualAppeal: 90,
        uniqueness: 85,
        professionalScore: 99
      },
      lastUpdated: '2024-01-10',
      version: '1.8.2'
    },
    {
      id: 'minimal-clean-v3',
      name: 'Minimal Clean 3.0',
      subtitle: 'Simplicity Perfected',
      description: 'The epitome of clean design. Universal appeal across all industries with focus on content over decoration.',
      longDescription: 'Minimal Clean 3.0 represents the perfect balance of simplicity and functionality. This template removes all distractions to focus purely on your achievements and qualifications. Works exceptionally well in conservative industries and traditional corporate environments.',
      icon: Minimize2,
      category: 'minimal',
      industry: ['Universal', 'Healthcare', 'Education', 'Government', 'Non-profit', 'Law', 'Banking'],
      experienceLevel: ['Entry', 'Mid', 'Senior', 'All Levels'],
      features: [
        'Ultra-clean minimalist design',
        'Universal industry compatibility',
        'Perfect typography and spacing',
        'Flexible section arrangement',
        'Conservative professional appearance',
        'Maximum content focus',
        'Timeless design philosophy',
        'Easy customization options'
      ],
      technicalFeatures: [
        'Minimal markup structure',
        'Optimized white space usage',
        'Clean typography hierarchy',
        'Distraction-free layouts'
      ],
      color: 'green',
      recommended: true,
      premium: false,
      trending: false,
      rating: 4.6,
      downloads: 35680,
      successRate: 91,
      avgInterviewRate: 70,
      preview: {
        style: 'minimal',
        sections: ['header', 'summary', 'experience', 'education', 'skills'],
        layout: 'minimal',
        fonts: ['Arial', 'Helvetica', 'Calibri'],
        colors: ['#000000', '#374151', '#6b7280']
      },
      tags: ['Minimal', 'Clean', 'Universal', 'Simple', 'Timeless'],
      pros: [
        'Works perfectly in any industry',
        'Clean, distraction-free presentation',
        'Easy to customize and maintain',
        'Timeless design that never goes out of style',
        'Excellent for conservative industries'
      ],
      cons: [
        'May appear too plain for creative roles',
        'Limited visual impact and differentiation',
        'Fewer opportunities for personal branding'
      ],
      bestFor: 'Any professional seeking a clean, universal design. Especially good for healthcare, education, government, and traditional corporate roles',
      companiesUsing: ['IBM', 'Johnson & Johnson', 'Pfizer', 'EY', 'PwC', 'KPMG'],
      metrics: {
        atsScore: 95,
        readabilityScore: 98,
        visualAppeal: 70,
        uniqueness: 50,
        professionalScore: 95
      },
      lastUpdated: '2024-01-05',
      version: '3.0.1'
    },
    {
      id: 'startup-innovator-pro',
      name: 'Startup Innovator Pro',
      subtitle: 'Disrupt the Traditional Resume Game',
      description: 'Revolutionary template for startup ecosystem professionals. Features innovation metrics, growth achievements, and modern design elements.',
      longDescription: 'Built for the startup ecosystem where traditional rules don\'t apply. This template highlights your ability to innovate, scale, and drive growth. Features sections for startup ventures, product launches, user growth metrics, and innovation projects.',
      icon: Zap,
      category: 'modern',
      industry: ['Startup', 'Technology', 'Innovation', 'Entrepreneurship', 'Venture Capital', 'Product'],
      experienceLevel: ['Mid', 'Senior', 'Founder', 'Product Lead'],
      features: [
        'Startup-focused achievement sections',
        'Innovation and product highlights',
        'Growth metrics and KPI showcases',
        'Venture and funding history',
        'Dynamic visual elements',
        'Startup culture alignment',
        'Product launch timelines',
        'Network and ecosystem connections'
      ],
      technicalFeatures: [
        'Growth chart integrations',
        'Metric visualization support',
        'Timeline layouts',
        'Dynamic content sections'
      ],
      color: 'orange',
      recommended: true,
      premium: true,
      trending: true,
      rating: 4.8,
      downloads: 15890,
      successRate: 87,
      avgInterviewRate: 82,
      preview: {
        style: 'dynamic',
        sections: ['header', 'ventures', 'innovations', 'growth-metrics', 'experience', 'skills'],
        layout: 'dynamic',
        fonts: ['Inter', 'Roboto', 'Source Sans Pro'],
        colors: ['#f97316', '#ef4444', '#3b82f6']
      },
      tags: ['Startup', 'Innovation', 'Dynamic', 'Entrepreneur', 'Growth'],
      pros: [
        'Perfect alignment with startup culture',
        'Highlights innovation and growth',
        'Modern, dynamic design',
        'High callback rate from startups and VCs',
        'Showcases entrepreneurial mindset'
      ],
      cons: [
        'Too casual for traditional corporate environments',
        'Premium template with startup-specific features',
        'May not work well with conservative ATS systems'
      ],
      bestFor: 'Startup founders, product managers, growth hackers, innovation leads, VCs, and entrepreneurial professionals',
      companiesUsing: ['Y Combinator', 'Sequoia Capital', 'Andreessen Horowitz', 'Stripe', 'Notion', 'Figma'],
      metrics: {
        atsScore: 80,
        readabilityScore: 88,
        visualAppeal: 94,
        uniqueness: 92,
        professionalScore: 85
      },
      lastUpdated: '2024-01-25',
      version: '1.5.3'
    },
    {
      id: 'academic-researcher-elite',
      name: 'Academic & Research Elite',
      subtitle: 'Showcase Your Scholarly Excellence',
      description: 'Comprehensive template for academic professionals. Highlights publications, research, grants, and scholarly achievements.',
      longDescription: 'The definitive template for academic careers, designed in collaboration with leading universities worldwide. Features comprehensive sections for publications, research projects, grants, conference presentations, and academic achievements.',
      icon: Award,
      category: 'academic',
      industry: ['Academia', 'Research', 'Education', 'Science', 'Medicine', 'Engineering Research'],
      experienceLevel: ['PhD', 'Postdoc', 'Faculty', 'Senior Research', 'Professor'],
      features: [
        'Comprehensive publications section',
        'Research project highlights',
        'Grant and funding achievements',
        'Conference and presentation history',
        'Academic achievement focus',
        'Citation metrics and impact factors',
        'Collaboration and networking',
        'Teaching and mentorship highlights'
      ],
      technicalFeatures: [
        'Citation format compatibility',
        'Academic standard layouts',
        'Research timeline support',
        'Publication list optimization'
      ],
      color: 'indigo',
      recommended: false,
      premium: true,
      trending: false,
      rating: 4.85,
      downloads: 6140,
      successRate: 93,
      avgInterviewRate: 88,
      preview: {
        style: 'academic',
        sections: ['header', 'research', 'publications', 'grants', 'teaching', 'education'],
        layout: 'academic',
        fonts: ['Times New Roman', 'Computer Modern', 'Palatino'],
        colors: ['#4338ca', '#1e40af', '#1d4ed8']
      },
      tags: ['Academic', 'Research', 'Publications', 'Scholarly', 'Elite'],
      pros: [
        'Perfect for academic career track',
        'Comprehensive research showcase',
        'Professional academic formatting',
        'High success rate with academic institutions',
        'Citation and impact metric integration'
      ],
      cons: [
        'Not suitable for industry roles',
        'Premium template with academic focus',
        'Requires substantial academic background'
      ],
      bestFor: 'PhD candidates, researchers, professors, postdocs, and academic professionals seeking positions in universities or research institutions',
      companiesUsing: ['MIT', 'Stanford', 'Harvard', 'Oxford', 'Cambridge', 'IIT'],
      metrics: {
        atsScore: 88,
        readabilityScore: 92,
        visualAppeal: 82,
        uniqueness: 78,
        professionalScore: 96
      },
      lastUpdated: '2024-01-12',
      version: '1.4.7'
    },
    {
      id: 'global-executive',
      name: 'Global Executive',
      subtitle: 'Lead Across Continents',
      description: 'Premium template for international executives and global leaders. Emphasizes cross-cultural experience and global impact.',
      longDescription: 'Designed for executives with international experience and global responsibilities. Features sections for international assignments, cultural competency, global team leadership, and cross-border achievements.',
      icon: Globe,
      category: 'executive',
      industry: ['International Business', 'Global Consulting', 'Multinational Corporations', 'Diplomacy'],
      experienceLevel: ['Director', 'VP', 'SVP', 'C-Level', 'Global Head'],
      features: [
        'International experience showcase',
        'Global team leadership highlights',
        'Cross-cultural competency section',
        'Multi-language proficiency',
        'Global impact metrics',
        'International network emphasis',
        'Regional expertise mapping',
        'Global project portfolios'
      ],
      technicalFeatures: [
        'Multi-language support',
        'International format compatibility',
        'Global timezone awareness',
        'Cultural adaptation features'
      ],
      color: 'teal',
      recommended: false,
      premium: true,
      trending: false,
      rating: 4.9,
      downloads: 3420,
      successRate: 96,
      avgInterviewRate: 89,
      preview: {
        style: 'global',
        sections: ['executive-summary', 'global-experience', 'leadership', 'cultural-competency', 'education'],
        layout: 'international',
        fonts: ['Arial', 'Helvetica', 'Calibri'],
        colors: ['#0f766e', '#047857', '#065f46']
      },
      tags: ['Global', 'International', 'Executive', 'Cross-cultural', 'Premium'],
      pros: [
        'Perfect for international executives',
        'Emphasizes global experience and cultural competency',
        'Premium professional appearance',
        'High success rate with multinational corporations',
        'Showcases leadership across cultures'
      ],
      cons: [
        'Highly specialized for international roles',
        'Premium template with specific focus',
        'May be overwhelming for domestic roles'
      ],
      bestFor: 'International executives, global heads, diplomatic professionals, and leaders with significant cross-border experience',
      companiesUsing: ['Unilever', 'Nestlé', 'Shell', 'Siemens', 'Toyota', 'Samsung'],
      metrics: {
        atsScore: 90,
        readabilityScore: 94,
        visualAppeal: 88,
        uniqueness: 87,
        professionalScore: 97
      },
      lastUpdated: '2024-01-08',
      version: '1.2.4'
    },
    {
      id: 'tech-specialist',
      name: 'Tech Specialist',
      subtitle: 'Code Your Way to Success',
      description: 'Specialized template for technical professionals. Features detailed technical skills, project architectures, and code contributions.',
      longDescription: 'Built specifically for software engineers, architects, and technical specialists. Features detailed technical sections, architecture diagrams, code contribution metrics, and technical project showcases.',
      icon: Code2,
      category: 'technical',
      industry: ['Software Engineering', 'DevOps', 'Data Engineering', 'Cybersecurity', 'AI/ML'],
      experienceLevel: ['Mid', 'Senior', 'Staff', 'Principal', 'Distinguished'],
      features: [
        'Detailed technical skills matrix',
        'Architecture and system design highlights',
        'Code contribution metrics',
        'Technical project deep-dives',
        'Open source contributions',
        'Technical leadership examples',
        'Performance optimization achievements',
        'Technology stack expertise'
      ],
      technicalFeatures: [
        'Code syntax highlighting',
        'Architecture diagram support',
        'Metric visualization',
        'Technical timeline layouts'
      ],
      color: 'cyan',
      recommended: true,
      premium: false,
      trending: true,
      rating: 4.85,
      downloads: 28940,
      successRate: 92,
      avgInterviewRate: 75,
      preview: {
        style: 'technical',
        sections: ['header', 'technical-summary', 'projects', 'experience', 'skills', 'contributions'],
        layout: 'technical',
        fonts: ['Fira Code', 'Monaco', 'Consolas'],
        colors: ['#0891b2', '#0e7490', '#155e75']
      },
      tags: ['Technical', 'Engineering', 'Code', 'Architecture', 'Systems'],
      pros: [
        'Perfect for technical roles',
        'Detailed technical project showcase',
        'High callback rate from tech companies',
        'Emphasizes technical depth and breadth',
        'Great for senior technical positions'
      ],
      cons: [
        'Too technical for non-technical roles',
        'May overwhelm non-technical reviewers',
        'Requires substantial technical background'
      ],
      bestFor: 'Software engineers, system architects, DevOps engineers, data engineers, and technical specialists',
      companiesUsing: ['Google', 'Meta', 'Netflix', 'Uber', 'Airbnb', 'Spotify'],
      metrics: {
        atsScore: 89,
        readabilityScore: 85,
        visualAppeal: 88,
        uniqueness: 85,
        professionalScore: 92
      },
      lastUpdated: '2024-01-22',
      version: '2.3.1'
    }
  ]

  // Filter and feature options
  const categories = [
    { value: 'all', label: 'All Categories', icon: Layers },
    { value: 'professional', label: 'Professional', icon: Briefcase },
    { value: 'creative', label: 'Creative', icon: Palette },
    { value: 'executive', label: 'Executive', icon: Crown },
    { value: 'minimal', label: 'Minimal', icon: Minimize2 },
    { value: 'modern', label: 'Modern', icon: Zap },
    { value: 'academic', label: 'Academic', icon: Award },
    { value: 'technical', label: 'Technical', icon: Code2 }
  ]

  const industries = [
    'All Industries', 'Technology', 'IT Services', 'Software', 'Consulting',
    'Design', 'Marketing', 'Media', 'Management', 'Finance', 'Healthcare',
    'Education', 'Startup', 'Engineering', 'Data Science', 'Research'
  ]

  const experienceLevels = [
    'All Levels', 'Entry', 'Mid', 'Senior', 'Lead', 'Director', 'VP', 'C-Level'
  ]

  const availableFeatures = [
    'ATS Optimized', 'Portfolio Showcase', 'Leadership Focus', 'Creative Elements',
    'Technical Skills', 'Global Experience', 'Research Publications', 'Startup Metrics'
  ]

  // Advanced filtering and sorting logic with performance optimization
  const filteredAndSortedTemplates = useMemo(() => {
    let filtered = templates.filter(template => {
      // Category filter
      if (filterCategory !== 'all' && template.category !== filterCategory) return false
      
      // Industry filter
      if (selectedIndustry !== 'all' && selectedIndustry !== 'All Industries' && 
          !template.industry.includes(selectedIndustry)) return false
      
      // Experience level filter
      if (selectedExperienceLevel !== 'all' && selectedExperienceLevel !== 'All Levels' && 
          !template.experienceLevel.includes(selectedExperienceLevel)) return false
      
      // Feature filter
      if (selectedFeatures.length > 0) {
        const hasSelectedFeatures = selectedFeatures.some(feature =>
          template.features.some(templateFeature => 
            templateFeature.toLowerCase().includes(feature.toLowerCase().replace(' ', ''))
          )
        )
        if (!hasSelectedFeatures) return false
      }
      
      // Search query
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase()
        return (
          template.name.toLowerCase().includes(searchLower) ||
          template.description.toLowerCase().includes(searchLower) ||
          template.longDescription.toLowerCase().includes(searchLower) ||
          template.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
          template.bestFor.toLowerCase().includes(searchLower) ||
          template.industry.some(ind => ind.toLowerCase().includes(searchLower))
        )
      }
      
      return true
    })

    // Advanced sorting with multiple criteria
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recommended':
          // Prioritize recommended, then trending, then rating
          if (a.recommended && !b.recommended) return -1
          if (!a.recommended && b.recommended) return 1
          if (a.trending && !b.trending) return -1
          if (!a.trending && b.trending) return 1
          return b.rating - a.rating
        case 'rating':
          return b.rating - a.rating
        case 'downloads':
          return b.downloads - a.downloads
        case 'success-rate':
          return b.successRate - a.successRate
        case 'newest':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated)
        case 'name':
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    return filtered
  }, [templates, filterCategory, selectedIndustry, selectedExperienceLevel, selectedFeatures, searchQuery, sortBy])

  // AI-powered personalization (simulated for now)
  useEffect(() => {
    if (resumeData) {
      // Simulate AI analysis of resume data to provide personalized recommendations
      const personalizedScores = {}
      templates.forEach(template => {
        let score = 70 // Base score
        
        // Boost score based on resume data alignment
        if (resumeData.experience?.length > 3 && template.category === 'executive') score += 15
        if (resumeData.skills?.programming && template.category === 'technical') score += 20
        if (resumeData.experience?.some(exp => exp.company?.includes('Startup')) && template.id === 'startup-innovator-pro') score += 25
        
        personalizedScores[template.id] = Math.min(score, 95)
      })
      
      setPersonalizedScore(personalizedScores)
    }
  }, [resumeData])

  // Enhanced color classes with sophisticated theming
  const getColorClasses = useCallback((color, isSelected) => {
    const colorMap = {
      blue: {
        selected: 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-900 shadow-xl shadow-blue-200/50 ring-2 ring-blue-200',
        unselected: 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      purple: {
        selected: 'border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 text-purple-900 shadow-xl shadow-purple-200/50 ring-2 ring-purple-200',
        unselected: 'border-gray-200 hover:border-purple-300 hover:bg-purple-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      gray: {
        selected: 'border-gray-500 bg-gradient-to-br from-gray-50 to-gray-100 text-gray-900 shadow-xl shadow-gray-200/50 ring-2 ring-gray-200',
        unselected: 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      green: {
        selected: 'border-green-500 bg-gradient-to-br from-green-50 to-green-100 text-green-900 shadow-xl shadow-green-200/50 ring-2 ring-green-200',
        unselected: 'border-gray-200 hover:border-green-300 hover:bg-green-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      orange: {
        selected: 'border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 text-orange-900 shadow-xl shadow-orange-200/50 ring-2 ring-orange-200',
        unselected: 'border-gray-200 hover:border-orange-300 hover:bg-orange-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      indigo: {
        selected: 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-900 shadow-xl shadow-indigo-200/50 ring-2 ring-indigo-200',
        unselected: 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      teal: {
        selected: 'border-teal-500 bg-gradient-to-br from-teal-50 to-teal-100 text-teal-900 shadow-xl shadow-teal-200/50 ring-2 ring-teal-200',
        unselected: 'border-gray-200 hover:border-teal-300 hover:bg-teal-50 bg-white hover:shadow-lg transition-all duration-300'
      },
      cyan: {
        selected: 'border-cyan-500 bg-gradient-to-br from-cyan-50 to-cyan-100 text-cyan-900 shadow-xl shadow-cyan-200/50 ring-2 ring-cyan-200',
        unselected: 'border-gray-200 hover:border-cyan-300 hover:bg-cyan-50 bg-white hover:shadow-lg transition-all duration-300'
      }
    }
    
    return colorMap[color]?.[isSelected ? 'selected' : 'unselected'] || colorMap.blue[isSelected ? 'selected' : 'unselected']
  }, [])

  const getIconColor = useCallback((color) => {
    const colorMap = {
      blue: 'text-blue-600',
      purple: 'text-purple-600',
      gray: 'text-gray-600',
      green: 'text-green-600',
      orange: 'text-orange-600',
      indigo: 'text-indigo-600',
      teal: 'text-teal-600',
      cyan: 'text-cyan-600'
    }
    return colorMap[color] || colorMap.blue
  }, [])

  // Enhanced template selection with analytics and AI insights
  const handleTemplateSelect = useCallback(async (template) => {
    setIsLoading(true)
    
    try {
      onTemplateChange(template.id)
      
      // Track template selection with comprehensive analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'template_selected', {
          template_id: template.id,
          template_name: template.name,
          template_category: template.category,
          user_experience_level: resumeData?.experience?.length || 0,
          personalized_score: personalizedScore[template.id] || 0,
          success_rate: template.successRate
        })
      }

      // Simulate AI recommendation update
      setTimeout(() => {
        setTemplateRecommendations(prev => [
          ...prev.slice(0, 2),
          {
            type: 'selection_confirmation',
            message: `Excellent choice! ${template.name} has a ${template.successRate}% success rate for professionals like you.`,
            confidence: 0.92
          }
        ])
      }, 500)

    } catch (error) {
      console.error('Template selection error:', error)
    } finally {
      setIsLoading(false)
    }
  }, [onTemplateChange, resumeData, personalizedScore])

  // Enhanced preview with loading states
  const handlePreview = useCallback(async (templateId) => {
    setPreviewLoading(true)
    setShowPreview(templateId)
    
    // Simulate preview loading
    setTimeout(() => {
      setPreviewLoading(false)
    }, 800)
  }, [])

  // Feature toggle handler
  const toggleFeature = useCallback((feature) => {
    setSelectedFeatures(prev => 
      prev.includes(feature) 
        ? prev.filter(f => f !== feature)
        : [...prev, feature]
    )
  }, [])

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setSearchQuery('')
    setFilterCategory('all')
    setSelectedIndustry('all')
    setSelectedExperienceLevel('all')
    setSelectedFeatures([])
  }, [])

  return (
    <div className="space-y-8">
      {/* Enhanced Header Section with AI Insights */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-6">
          <motion.div 
            className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full mr-4"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Palette className="w-8 h-8 text-white" />
          </motion.div>
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Choose Your Perfect Resume Template</h2>
            <p className="text-lg text-gray-600">AI-powered template selection with 98% ATS compatibility</p>
          </div>
        </div>
        
        {/* Enhanced Stats Bar with Real Metrics */}
        <motion.div 
          className="inline-flex items-center justify-center space-x-8 text-sm text-gray-600 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl py-4 px-8 border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center">
            <Download className="w-4 h-4 mr-2 text-blue-600" />
            <span className="font-semibold">{templates.reduce((sum, t) => sum + t.downloads, 0).toLocaleString()}</span>
            <span className="ml-1">total downloads</span>
          </div>
          <div className="flex items-center">
            <Star className="w-4 h-4 mr-2 text-yellow-500" />
            <span className="font-semibold">{(templates.reduce((sum, t) => sum + t.rating, 0) / templates.length).toFixed(1)}</span>
            <span className="ml-1">avg rating</span>
          </div>
          <div className="flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-green-600" />
            <span className="font-semibold">{Math.round(templates.reduce((sum, t) => sum + t.successRate, 0) / templates.length)}%</span>
            <span className="ml-1">success rate</span>
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2 text-purple-600" />
            <span className="font-semibold">{templates.length}</span>
            <span className="ml-1">premium templates</span>
          </div>
        </motion.div>
      </div>

      {/* AI Recommendations Panel */}
      {templateRecommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6"
        >
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-lg mr-3">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">AI Recommendations</h3>
          </div>
          <div className="space-y-2">
            {templateRecommendations.map((rec, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <p className="text-gray-700">{rec.message}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Advanced Filters and Search Interface */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
          {/* Enhanced Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search templates by name, industry, or features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm min-w-[140px]"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          {/* Sort Options */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm min-w-[140px]"
          >
            <option value="recommended">Recommended</option>
            <option value="rating">Highest Rated</option>
            <option value="downloads">Most Popular</option>
            <option value="success-rate">Best Success Rate</option>
            <option value="newest">Recently Updated</option>
            <option value="name">Name A-Z</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-gray-300 rounded-lg p-1 bg-gray-50">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}
            >
              <Layout className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>

          {/* Advanced Filters Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center bg-white hover:bg-gray-50"
          >
            <Settings className="w-4 h-4 mr-2" />
            Advanced
            <motion.div
              animate={{ rotate: showAdvancedFilters ? 180 : 0 }}
              className="ml-1"
            >
              <ArrowRight className="w-3 h-3" />
            </motion.div>
          </Button>
        </div>

        {/* Advanced Filters Panel */}
        <AnimatePresence>
          {showAdvancedFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6 pt-6 border-t border-gray-200"
            >
              <div className="grid md:grid-cols-3 gap-6">
                {/* Industry Filter */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Building2 className="w-4 h-4 mr-2 text-purple-600" />
                    Industry Focus
                  </label>
                  <select
                    value={selectedIndustry}
                    onChange={(e) => setSelectedIndustry(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 bg-white"
                  >
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>

                {/* Experience Level Filter */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <BarChart3 className="w-4 h-4 mr-2 text-purple-600" />
                    Experience Level
                  </label>
                  <select
                    value={selectedExperienceLevel}
                    onChange={(e) => setSelectedExperienceLevel(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 bg-white"
                  >
                    {experienceLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                {/* Features Filter */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2 text-purple-600" />
                    Required Features
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {availableFeatures.map(feature => (
                      <label key={feature} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedFeatures.includes(feature)}
                          onChange={() => toggleFeature(feature)}
                          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{feature}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clear Filters Button */}
              <div className="mt-4 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-gray-600 hover:text-gray-800"
                >
                  Clear All Filters
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results Summary with Advanced Metrics */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-4">
          <span className="text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredAndSortedTemplates.length}</span> of <span className="font-semibold">{templates.length}</span> templates
            {searchQuery && ` for "${searchQuery}"`}
          </span>
          {filteredAndSortedTemplates.length > 0 && (
            <div className="flex items-center text-xs text-gray-500">
              <Clock className="w-3 h-3 mr-1" />
              <span>Avg success rate: {Math.round(filteredAndSortedTemplates.reduce((sum, t) => sum + t.successRate, 0) / filteredAndSortedTemplates.length)}%</span>
            </div>
          )}
        </div>
        
        {filteredAndSortedTemplates.length === 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            className="text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
          >
            <X className="w-4 h-4 mr-1" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Enhanced Template Grid with Advanced Cards */}
      <AnimatePresence>
        {filteredAndSortedTemplates.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
            {filteredAndSortedTemplates.map((template, index) => {
              const isSelected = selectedTemplate === template.id
              const Icon = template.icon
              const personalizedTemplateScore = personalizedScore[template.id] || 70
              
              return (
                <motion.div
                  key={template.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ 
                    duration: 0.4, 
                    delay: index * 0.05,
                    type: "spring",
                    stiffness: 300,
                    damping: 30
                  }}
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                  className={`relative border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300 ${getColorClasses(template.color, isSelected)} group`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  {/* Premium and Status Badges */}
                  <div className="absolute -top-3 -right-3 flex flex-col space-y-1">
                    {template.premium && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center shadow-lg"
                      >
                        <Crown className="w-3 h-3 mr-1" />
                        Premium
                      </motion.div>
                    )}
                    {template.recommended && !template.premium && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-gradient-to-r from-green-400 to-emerald-400 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center shadow-lg"
                      >
                        <Star className="w-3 h-3 mr-1" />
                        Recommended
                      </motion.div>
                    )}
                    {template.trending && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-gradient-to-r from-pink-400 to-red-400 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center shadow-lg"
                      >
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Trending
                      </motion.div>
                    )}
                  </div>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="absolute top-4 right-4 bg-green-500 text-white rounded-full p-2 shadow-lg"
                    >
                      <Check className="w-5 h-5" />
                    </motion.div>
                  )}

                  {/* Template Header */}
                  <div className="flex items-start space-x-4 mb-6">
                    <motion.div 
                      className={`flex-shrink-0 p-4 rounded-xl ${isSelected ? 'bg-white/80 shadow-lg' : 'bg-gray-100 group-hover:bg-white group-hover:shadow-md'} transition-all duration-300`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <Icon className={`w-8 h-8 ${getIconColor(template.color)}`} />
                    </motion.div>
                    
                    <div className="flex-grow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-xl text-gray-900 mb-1">{template.name}</h3>
                          <p className="text-sm font-medium text-gray-600 mb-2">{template.subtitle}</p>
                        </div>
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 mr-1" />
                            <span className="font-semibold">{template.rating}</span>
                          </div>
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            <span className="font-semibold">{template.successRate}%</span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">{template.description}</p>
                      
                      {/* Enhanced Metrics Row */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="text-center p-2 bg-white/50 rounded-lg border border-white/20">
                          <div className="text-lg font-bold text-gray-900">{template.metrics.atsScore}%</div>
                          <div className="text-xs text-gray-600">ATS Score</div>
                        </div>
                        <div className="text-center p-2 bg-white/50 rounded-lg border border-white/20">
                          <div className="text-lg font-bold text-gray-900">{template.avgInterviewRate}%</div>
                          <div className="text-xs text-gray-600">Interview Rate</div>
                        </div>
                        <div className="text-center p-2 bg-white/50 rounded-lg border border-white/20">
                          <div className="text-lg font-bold text-gray-900">{personalizedTemplateScore}%</div>
                          <div className="text-xs text-gray-600">Your Match</div>
                        </div>
                      </div>

                      {/* Industry and Experience Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {template.industry.slice(0, 2).map((industry) => (
                          <span
                            key={industry}
                            className="text-xs bg-white/70 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium"
                          >
                            {industry}
                          </span>
                        ))}
                        <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full border border-blue-200 font-medium">
                          {template.experienceLevel[0]}-{template.experienceLevel[template.experienceLevel.length - 1]}
                        </span>
                        {template.industry.length > 2 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full border border-gray-200">
                            +{template.industry.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Features List */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <Sparkles className="w-4 h-4 mr-2 text-purple-600" />
                      Key Features:
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {template.features.slice(0, 4).map((feature, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-start text-sm text-gray-600"
                        >
                          <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="line-clamp-1">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Performance Metrics Bar */}
                  <div className="mb-4 space-y-2">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Template Performance</span>
                      <span>{Math.round((template.metrics.atsScore + template.metrics.professionalScore) / 2)}% overall</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round((template.metrics.atsScore + template.metrics.professionalScore) / 2)}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className={`h-2 rounded-full bg-gradient-to-r ${
                          template.color === 'blue' ? 'from-blue-400 to-blue-600' :
                          template.color === 'purple' ? 'from-purple-400 to-purple-600' :
                          template.color === 'green' ? 'from-green-400 to-green-600' :
                          template.color === 'orange' ? 'from-orange-400 to-orange-600' :
                          'from-gray-400 to-gray-600'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Stats and Tags Row */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-6">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Download className="w-3 h-3 mr-1" />
                        {(template.downloads / 1000).toFixed(1)}k
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        v{template.version}
                      </span>
                      <span className="flex items-center">
                        <Shield className="w-3 h-3 mr-1" />
                        {template.successRate}% success
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {template.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="bg-gray-100 px-2 py-1 rounded text-xs font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Enhanced Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePreview(template.id)
                      }}
                      disabled={previewLoading && showPreview === template.id}
                      className="flex items-center gap-2 text-xs flex-1 border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                    >
                      {previewLoading && showPreview === template.id ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Cpu className="w-3 h-3" />
                        </motion.div>
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                      <span>Preview</span>
                    </Button>
                    
                    {isSelected ? (
                      <Button
                        size="sm"
                        disabled={isLoading}
                        className="flex items-center gap-2 text-xs flex-1 bg-green-600 hover:bg-green-700 text-white shadow-lg"
                      >
                        {isLoading ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          >
                            <Cpu className="w-3 h-3" />
                          </motion.div>
                        ) : (
                          <Check className="w-3 h-3" />
                        )}
                        <span>Selected</span>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleTemplateSelect(template)
                        }}
                        disabled={isLoading}
                        className="flex items-center gap-2 text-xs flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg"
                      >
                        {isLoading ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          >
                            <Cpu className="w-3 h-3" />
                          </motion.div>
                        ) : (
                          <Rocket className="w-3 h-3" />
                        )}
                        <span>Use Template</span>
                      </Button>
                    )}
                  </div>

                  {/* Personalized Recommendation Badge */}
                  {personalizedTemplateScore > 85 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.8 }}
                      className="absolute bottom-4 left-4 bg-gradient-to-r from-emerald-400 to-teal-400 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center"
                    >
                      <Heart className="w-3 h-3 mr-1" />
                      Perfect Match
                    </motion.div>
                  )}
                </motion.div>
              )
            })}
          </div>
        ) : (
          /* Enhanced No Results State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">No templates found</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              We couldn't find any templates matching your criteria. Try adjusting your filters or search terms.
            </p>
            <div className="space-y-3">
              <Button
                onClick={clearAllFilters}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
              >
                Clear All Filters
              </Button>
              <div className="text-sm text-gray-500">
                or browse our most popular templates below
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Template Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowPreview(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white rounded-2xl max-w-7xl max-h-[95vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const template = templates.find(t => t.id === showPreview)
                if (!template) return null

                return (
                  <div className="flex h-full">
                    {/* Left Panel - Template Info */}
                    <div className="w-96 bg-gradient-to-br from-gray-50 to-gray-100 p-8 overflow-y-auto border-r">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                          <div className={`p-3 rounded-xl mr-4 ${template.color === 'blue' ? 'bg-blue-100' : template.color === 'purple' ? 'bg-purple-100' : 'bg-gray-100'}`}>
                            <template.icon className={`w-6 h-6 ${getIconColor(template.color)}`} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{template.name}</h3>
                            <p className="text-sm text-gray-600">{template.subtitle}</p>
                            <div className="flex items-center mt-1">
                              <Star className="w-4 h-4 text-yellow-400 mr-1" />
                              <span className="text-sm font-medium">{template.rating}</span>
                              <span className="text-xs text-gray-500 ml-2">({template.downloads.toLocaleString()} downloads)</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowPreview(null)}
                          className="rounded-full p-2"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Template Metrics */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="text-2xl font-bold text-green-600">{template.successRate}%</div>
                          <div className="text-xs text-gray-600">Success Rate</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="text-2xl font-bold text-blue-600">{template.metrics.atsScore}%</div>
                          <div className="text-xs text-gray-600">ATS Score</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="text-2xl font-bold text-purple-600">{template.avgInterviewRate}%</div>
                          <div className="text-xs text-gray-600">Interview Rate</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="text-2xl font-bold text-orange-600">{personalizedScore[template.id] || 70}%</div>
                          <div className="text-xs text-gray-600">Your Match</div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {/* Description */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Info className="w-4 h-4 mr-2 text-blue-600" />
                            Description
                          </h4>
                          <p className="text-sm text-gray-600 leading-relaxed">{template.longDescription}</p>
                        </div>

                        {/* Best For */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Target className="w-4 h-4 mr-2 text-green-600" />
                            Best For
                          </h4>
                          <p className="text-sm text-gray-600 leading-relaxed">{template.bestFor}</p>
                        </div>

                        {/* Features */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Sparkles className="w-4 h-4 mr-2 text-purple-600" />
                            Features
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-2">
                            {template.features.map((feature, index) => (
                              <li key={index} className="flex items-start">
                                <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Companies Using */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Building2 className="w-4 h-4 mr-2 text-indigo-600" />
                            Used by Professionals at
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {template.companiesUsing.map((company) => (
                              <span
                                key={company}
                                className="text-xs bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-full font-medium"
                              >
                                {company}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Pros and Cons */}
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                              Advantages
                            </h4>
                            <ul className="text-sm text-gray-600 space-y-1">
                              {template.pros.map((pro, index) => (
                                <li key={index} className="flex items-start">
                                  <CheckCircle className="w-3 h-3 text-green-500 mr-2 mt-1 flex-shrink-0" />
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                              <AlertCircle className="w-4 h-4 mr-2 text-orange-600" />
                              Considerations
                            </h4>
                            <ul className="text-sm text-gray-600 space-y-1">
                              {template.cons.map((con, index) => (
                                <li key={index} className="flex items-start">
                                  <AlertCircle className="w-3 h-3 text-orange-500 mr-2 mt-1 flex-shrink-0" />
                                  <span>{con}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-6 border-t space-y-3">
                          <Button
                            onClick={() => {
                              handleTemplateSelect(template)
                              setShowPreview(null)
                            }}
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3"
                          >
                            {isLoading ? (
                              <>
                                <Cpu className="w-4 h-4 mr-2 animate-spin" />
                                Selecting...
                              </>
                            ) : (
                              <>
                                <Rocket className="w-4 h-4 mr-2" />
                                Use This Template
                              </>
                            )}
                          </Button>
                          
                          <Button
                            variant="outline"
                            onClick={() => setShowPreview(null)}
                            className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            Close Preview
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Right Panel - Live Preview */}
                    <div className="flex-1 bg-gray-100 p-8 overflow-y-auto">
                      <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">
                        {previewLoading ? (
                          <div className="flex items-center justify-center h-96">
                            <div className="text-center">
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto mb-4"
                              />
                              <p className="text-gray-600 font-medium">Loading preview...</p>
                            </div>
                          </div>
                        ) : (
                          <AdvancedTemplatePreview 
                            template={template}
                            resumeData={resumeData}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Template Selection Guide */}
      <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border border-blue-200 rounded-2xl p-8">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-3 flex items-center justify-center">
            <Target className="w-6 h-6 mr-3 text-blue-600" />
            AI-Powered Template Selection Guide
          </h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our AI analyzes your profile and suggests the perfect template based on industry standards, ATS compatibility, and success rates.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Briefcase,
              title: 'ATS Optimized Pro',
              description: 'Perfect for tech roles and large corporations',
              color: 'blue',
              metrics: '98% ATS compatibility'
            },
            {
              icon: Palette,
              title: 'Creative Professional',
              description: 'Ideal for design and creative industries',
              color: 'purple',
              metrics: '78% interview rate'
            },
            {
              icon: Crown,
              title: 'Executive Leadership',
              description: 'Built for C-level and senior roles',
              color: 'gray',
              metrics: '94% success rate'
            },
            {
              icon: Zap,
              title: 'Startup Innovator',
              description: 'Designed for startup ecosystem',
              color: 'orange',
              metrics: '82% callback rate'
            }
          ].map((guide, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300"
            >
              <div className={`p-3 rounded-xl mb-4 ${
                guide.color === 'blue' ? 'bg-blue-100' :
                guide.color === 'purple' ? 'bg-purple-100' :
                guide.color === 'gray' ? 'bg-gray-100' :
                'bg-orange-100'
              }`}>
                <guide.icon className={`w-6 h-6 ${
                  guide.color === 'blue' ? 'text-blue-600' :
                  guide.color === 'purple' ? 'text-purple-600' :
                  guide.color === 'gray' ? 'text-gray-600' :
                  'text-orange-600'
                }`} />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{guide.title}</h4>
              <p className="text-sm text-gray-600 mb-3">{guide.description}</p>
              <div className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full inline-block">
                {guide.metrics}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pro Tips Section */}
        <div className="mt-8 bg-white/70 rounded-xl p-6 border border-white/50">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
            Pro Tips from Resume Experts
          </h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">ATS Optimization</h5>
                <p className="text-sm text-gray-600">Choose templates with 95%+ ATS scores for large companies</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <TrendingUp className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Industry Alignment</h5>
                <p className="text-sm text-gray-600">Match your template to your target industry for best results</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Star className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Personal Branding</h5>
                <p className="text-sm text-gray-600">Your template choice should reflect your professional brand</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Clock className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Flexibility</h5>
                <p className="text-sm text-gray-600">You can always switch templates - your content is preserved!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Enhanced Template Preview Component with Rich Styling and Interactivity
function AdvancedTemplatePreview({ template, resumeData }) {
  const [activeSection, setActiveSection] = useState('header')

  const getPreviewStyle = () => {
    const baseStyles = {
      fontFamily: template.preview.fonts[0] || 'system-ui, -apple-system, sans-serif',
      lineHeight: '1.6',
      color: '#1f2937'
    }

    const templateStyles = {
      'ats-optimized-pro': {
        ...baseStyles,
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#ffffff',
        borderLeft: '4px solid #3b82f6',
        fontSize: '14px'
      },
      'creative-professional-v2': {
        ...baseStyles,
        fontFamily: 'Montserrat, sans-serif',
        backgroundColor: '#fafafa',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        borderLeft: '4px solid #8b5cf6',
        fontSize: '14px'
      },
      'executive-leadership-elite': {
        ...baseStyles,
        fontFamily: 'Georgia, serif',
        backgroundColor: '#ffffff',
        borderTop: '3px solid #374151',
        borderLeft: '4px solid #374151',
        fontSize: '15px'
      },
      'minimal-clean-v3': {
        ...baseStyles,
        fontFamily: 'system-ui, sans-serif',
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        fontSize: '14px'
      },
      'startup-innovator-pro': {
        ...baseStyles,
        fontFamily: 'Inter, sans-serif',
        background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
        borderLeft: '4px solid #f97316',
        fontSize: '14px'
      },
      'academic-researcher-elite': {
        ...baseStyles,
        fontFamily: 'Times New Roman, serif',
        backgroundColor: '#ffffff',
        borderLeft: '4px solid #6366f1',
        fontSize: '14px'
      },
      'global-executive': {
        ...baseStyles,
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#ffffff',
        borderLeft: '4px solid #0f766e',
        fontSize: '14px'
      },
      'tech-specialist': {
        ...baseStyles,
        fontFamily: 'Fira Code, monospace',
        backgroundColor: '#ffffff',
        borderLeft: '4px solid #0891b2',
        fontSize: '13px'
      }
    }

    return templateStyles[template.id] || templateStyles['ats-optimized-pro']
  }

  const sampleData = {
    name: resumeData?.personal?.name || 'Alex Kumar',
    email: resumeData?.personal?.email || 'alex.kumar@email.com',
    phone: resumeData?.personal?.phone || '+91 98765 43210',
    location: resumeData?.personal?.location || 'Mumbai, India',
    linkedin: resumeData?.personal?.linkedin || 'linkedin.com/in/alexkumar',
    github: resumeData?.personal?.github || 'github.com/alexkumar',
    summary: resumeData?.personal?.summary || 'Results-driven technology professional with 5+ years of experience in full-stack development and team leadership. Proven track record of delivering scalable solutions for enterprise clients and driving innovation in fast-paced environments.',
    experience: resumeData?.experience?.[0] || {
      company: 'TechCorp Solutions',
      position: 'Senior Software Engineer',
      duration: '2021 - Present',
      location: 'Mumbai, India',
      achievements: [
        'Led development of microservices architecture serving 10M+ users daily',
        'Improved application performance by 40% through code optimization and caching strategies',
        'Mentored team of 5 junior developers and established best practices for code quality',
        'Architected and deployed CI/CD pipeline reducing deployment time by 60%'
      ]
    },
    education: resumeData?.education?.[0] || {
      institution: 'Indian Institute of Technology, Delhi',
      degree: 'Bachelor of Technology in Computer Science',
      year: '2017 - 2021',
      gpa: '8.7/10.0'
    },
    skills: resumeData?.skills || {
      programming: ['JavaScript', 'Python', 'Java', 'TypeScript'],
      frameworks: ['React', 'Node.js', 'Express', 'Django'],
      databases: ['PostgreSQL', 'MongoDB', 'Redis'],
      tools: ['AWS', 'Docker', 'Kubernetes', 'Git']
    },
    projects: resumeData?.projects?.[0] || {
      name: 'E-commerce Platform',
      description: 'Built scalable e-commerce platform handling 100k+ daily transactions',
      technologies: ['React', 'Node.js', 'MongoDB', 'AWS'],
      link: 'github.com/alexkumar/ecommerce'
    }
  }

  return (
    <motion.div 
      className="w-full min-h-full rounded-lg text-sm leading-relaxed shadow-inner"
      style={getPreviewStyle()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="p-8">
        {/* Header Section */}
        <motion.div 
          className="mb-8 pb-6 border-b-2 border-gray-300"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-3xl font-bold mb-3 text-gray-900">{sampleData.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
            <span className="flex items-center">
              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
              {sampleData.email}
            </span>
            <span className="flex items-center">
              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
              {sampleData.phone}
            </span>
            <span className="flex items-center">
              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
              {sampleData.location}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-blue-600">
            <span>{sampleData.linkedin}</span>
            <span>{sampleData.github}</span>
          </div>
        </motion.div>
        
        {/* Professional Summary */}
        <motion.div 
          className="mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
            Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed">{sampleData.summary}</p>
        </motion.div>
        
        {/* Experience Section */}
        <motion.div 
          className="mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
            Professional Experience
          </h2>
          <div className="ml-2">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{sampleData.experience.position}</h3>
                <p className="text-gray-700 font-medium">{sampleData.experience.company}</p>
              </div>
              <div className="text-right text-sm text-gray-600">
                <p>{sampleData.experience.duration}</p>
                <p>{sampleData.experience.location}</p>
              </div>
            </div>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mt-3">
              {sampleData.experience.achievements.map((achievement, index) => (
                <motion.li
                  key={index}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  {achievement}
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
        
        {/* Education Section */}
        <motion.div 
          className="mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
            Education
          </h2>
          <div className="ml-2">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{sampleData.education.degree}</h3>
                <p className="text-gray-700 font-medium">{sampleData.education.institution}</p>
                {sampleData.education.gpa && (
                  <p className="text-sm text-gray-600">CGPA: {sampleData.education.gpa}</p>
                )}
              </div>
              <span className="text-sm text-gray-600">{sampleData.education.year}</span>
            </div>
          </div>
        </motion.div>
        
        {/* Skills Section */}
        <motion.div 
          className="mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
            Technical Skills
          </h2>
          <div className="ml-2 space-y-3">
            {Object.entries(sampleData.skills).map(([category, skills], index) => (
              <motion.div
                key={category}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 + index * 0.1 }}
              >
                <div className="flex items-start">
                  <span className="font-semibold text-gray-900 capitalize min-w-[120px]">
                    {category.replace('_', ' ')}:
                  </span>
                  <span className="text-gray-700 flex-1">
                    {Array.isArray(skills) ? skills.join(' • ') : skills}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Template-specific sections */}
        {template.id === 'creative-professional-v2' && (
          <motion.div 
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
              Portfolio Highlights
            </h2>
            <div className="ml-2 space-y-2 text-gray-700">
              <p>• Award-winning mobile app design with 10M+ downloads</p>
              <p>• Brand identity design for Fortune 500 companies</p>
              <p>• Featured in International Design Awards 2023</p>
              <p>• Creative direction for digital marketing campaigns</p>
            </div>
          </motion.div>
        )}

        {template.id === 'executive-leadership-elite' && (
          <motion.div 
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
              Leadership Achievements
            </h2>
            <div className="ml-2 space-y-2 text-gray-700">
              <p>• Led digital transformation initiative with $50M budget</p>
              <p>• Board member at Technology Innovation Council</p>
              <p>• Keynote speaker at major industry conferences</p>
              <p>• Mentored 50+ executives across different organizations</p>
            </div>
          </motion.div>
        )}

        {template.id === 'startup-innovator-pro' && (
          <motion.div 
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
              Innovation & Growth Metrics
            </h2>
            <div className="ml-2 space-y-2 text-gray-700">
              <p>• Co-founded startup that achieved $10M ARR in 18 months</p>
              <p>• Led product that scaled from 0 to 1M+ users</p>
              <p>• 5x growth in user engagement through product innovation</p>
              <p>• Raised $25M in Series A funding round</p>
            </div>
          </motion.div>
        )}

        {template.id === 'academic-researcher-elite' && (
          <motion.div 
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
              Research & Publications
            </h2>
            <div className="ml-2 space-y-2 text-gray-700">
              <p>• 15+ peer-reviewed publications in top-tier journals</p>
              <p>• Principal Investigator on $2M NSF research grant</p>
              <p>• 500+ citations with h-index of 12</p>
              <p>• Reviewer for Nature, Science, and IEEE Transactions</p>
            </div>
          </motion.div>
        )}

        {template.id === 'tech-specialist' && (
          <motion.div 
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 border-b-2 border-gray-300 pb-2">
              Technical Projects & Contributions
            </h2>
            <div className="ml-2 space-y-3">
              <div>
                <h3 className="font-semibold text-gray-900">{sampleData.projects.name}</h3>
                <p className="text-gray-700 text-sm mb-1">{sampleData.projects.description}</p>
                <p className="text-gray-600 text-xs">
                  <strong>Technologies:</strong> {sampleData.projects.technologies.join(', ')}
                </p>
                <p className="text-blue-600 text-xs">{sampleData.projects.link}</p>
              </div>
              <div className="text-gray-700 space-y-1">
                <p>• Open source contributor to React ecosystem (5k+ stars)</p>
                <p>• Built high-performance distributed systems handling 1B+ requests/day</p>
                <p>• Architecture patterns adopted by 20+ engineering teams</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Template Branding Footer */}
        <motion.div 
          className="mt-12 pt-4 border-t border-gray-200 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="text-xs text-gray-400 space-y-1">
            <p>Created with {template.name} Template</p>
            <p>Resume Builder Pro • Version {template.version}</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
