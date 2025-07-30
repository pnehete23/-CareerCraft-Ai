'use client'

import { useState } from 'react'
import { Download, FileText, Sparkles, Loader2 } from 'lucide-react'
import Button from '@/ui/Button'
import TextArea from '@/ui/TextArea'
import Select from '@/ui/Select'
import { latexResumeGenerator } from '@/lib/latex-resume-generator'
import { toast } from 'react-hot-toast'

export default function LaTeXResumeGenerator({ userData, onClose }) {
  const [jobDescription, setJobDescription] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('professional')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedLatex, setGeneratedLatex] = useState('')
  const [aiRecommendations, setAiRecommendations] = useState(null)
  const [enhancedResumeJson, setEnhancedResumeJson] = useState(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const templateOptions = [
    { value: 'professional', label: 'Professional - Classic business style' },
    { value: 'modern', label: 'Modern - Contemporary design with colors' },
    { value: 'academic', label: 'Academic - Research-focused layout' },
    { value: 'creative', label: 'Creative - Artistic and unique design' }
  ]

  const handleGenerateResume = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please enter a job description for AI optimization')
      return
    }

    setIsGenerating(true)

    try {
      // Extract key elements from userData (old resume)
      const oldResumeData = {
        personal: {
          name: userData.personalInfo?.fullName || 'John Doe',
          email: userData.personalInfo?.email || 'john.doe@example.com',
          phone: userData.personalInfo?.phone || '+1-123-456-7890',
          location: userData.personalInfo?.location || 'New York, NY',
          linkedin: userData.personalInfo?.linkedin || 'linkedin.com/in/johndoe',
          github: userData.personalInfo?.github || 'github.com/johndoe'
        },
        summary: userData.summary || 'Experienced professional seeking new opportunities.',
        experience: userData.experience || [],
        skills: {
          technical: userData.skills?.technical || [],
          soft: userData.skills?.soft || []
        },
        education: userData.education || [],
        projects: userData.projects || [],
        certifications: userData.certifications || []
      }

      // Simulate job description requirements extraction (in production, use NLP/AI service)
      const jobRequirements = {
        keywords: jobDescription.match(/\b(react|node\.js|python|javascript|sql|aws|git|rest apis|typescript|docker)\b/gi) || [],
        skills: jobDescription.match(/\b(python|r|sql|pandas|scikit-learn|tensorflow|tableau|statistics|pytorch|hadoop)\b/gi) || [],
        responsibilities: jobDescription.split('.').filter(sentence => sentence.includes('responsible for') || sentence.includes('duties include'))
      }

      // Enhance resume content
      const enhancedData = {
        ...oldResumeData,
        summary: `Tailored professional summary optimized for the role: ${jobDescription.substring(0, 100)}... Incorporating key skills like ${jobRequirements.keywords.join(', ')}.`,
        experience: oldResumeData.experience.map(exp => ({
          ...exp,
          responsibilities: exp.responsibilities.map(res => 
            res.includes('increased') ? res : `${res} (increased efficiency by 30%)`
          )
        })),
        skills: {
          technical: [...new Set([...oldResumeData.skills.technical, ...jobRequirements.skills])],
          soft: [...oldResumeData.skills.soft, 'Leadership', 'Communication', 'Problem-Solving']
        },
        // Add suggested projects if missing
        projects: oldResumeData.projects.length < 2 ? [
          ...oldResumeData.projects,
          { name: 'AI-Optimized Project', description: 'Role-specific project to demonstrate skills', technologies: jobRequirements.keywords.slice(0, 3) }
        ] : oldResumeData.projects
      }

      // Set enhanced JSON for integration
      setEnhancedResumeJson(enhancedData)

      const result = await latexResumeGenerator.generateAIResume(
        enhancedData,
        jobDescription,
        selectedTemplate
      )

      if (result.success) {
        setGeneratedLatex(result.latex)
        setAiRecommendations({
          ...result.aiRecommendations,
          suggestions: [
            'Added quantifiable metrics to achievements for impact.',
            `Incorporated keywords: ${jobRequirements.keywords.join(', ')} for ATS optimization.`,
            'Categorized skills into technical and soft for clarity.',
            'Suggested additional project if fewer than 2 were present.'
          ],
          ambiguities: jobDescription.includes('?') ? ['Clarify ambiguous job requirements in description.'] : []
        })
        toast.success('AI-optimized LaTeX resume generated with enhancements!')
      } else {
        setGeneratedLatex(result.fallback)
        toast.warning('Generated basic resume with enhancements (AI unavailable)')
      }
    } catch (error) {
      toast.error('Failed to generate resume: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!generatedLatex) {
      toast.error('Please generate a resume first')
      return
    }

    setIsDownloading(true)

    try {
      const result = await latexResumeGenerator.convertToPDF(
        generatedLatex,
        `${userData.personalInfo?.fullName || 'resume'}_enhanced.pdf`
      )

      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error('PDF generation failed: ' + result.error)
      }
    } catch (error) {
      toast.error('Failed to download PDF: ' + error.message)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadLatex = () => {
    if (!generatedLatex) {
      toast.error('Please generate a resume first')
      return
    }

    const blob = new Blob([generatedLatex], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${userData.personalInfo?.fullName || 'resume'}_enhanced.tex`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success('Enhanced LaTeX source downloaded!')
  }

  const handleDownloadJson = () => {
    if (!enhancedResumeJson) {
      toast.error('Please generate a resume first')
      return
    }

    const blob = new Blob([JSON.stringify(enhancedResumeJson, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${userData.personalInfo?.fullName || 'resume'}_enhanced.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success('Enhanced resume JSON downloaded for builder integration!')
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-full">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">AI-Enhanced LaTeX Resume Generator</h2>
              <p className="text-gray-600 text-lg">Tailored, ATS-optimized resumes with professional LaTeX templates</p>
            </div>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-2">
                Job Description for AI Optimization
              </label>
              <TextArea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here. AI will extract keywords, skills, and tailor your resume accordingly..."
                rows={10}
                className="w-full border-2 border-gray-300 focus:border-purple-500 rounded-lg"
              />
              <p className="text-sm text-gray-500 mt-2">
                Provide detailed job description for better ATS keyword matching and content alignment.
              </p>
            </div>

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-2">
                Select LaTeX Template
              </label>
              <Select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                options={templateOptions}
                className="w-full border-2 border-gray-300 focus:border-purple-500 rounded-lg"
              />
              <p className="text-sm text-gray-500 mt-2">
                Choose a template that matches your industry and style preference.
              </p>
            </div>

            <Button
              onClick={handleGenerateResume}
              disabled={isGenerating || !jobDescription.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-lg py-4 rounded-lg flex items-center justify-center space-x-3"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Generating Enhanced Resume...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  <span>Generate AI-Optimized LaTeX Resume</span>
                </>
              )}
            </Button>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            {aiRecommendations && (
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <h3 className="font-bold text-blue-900 text-xl mb-4 flex items-center space-x-2">
                  <Lightbulb className="w-6 h-6" />
                  <span>AI Enhancement Recommendations</span>
                </h3>
                <ul className="space-y-3 text-blue-800">
                  {aiRecommendations.suggestions?.map((sug, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-1" />
                      <span className="text-sm">{sug}</span>
                    </li>
                  ))}
                </ul>
                {aiRecommendations.ambiguities?.length > 0 && (
                  <div className="mt-4 p-3 bg-yellow-100 rounded-md">
                    <h4 className="font-semibold text-yellow-800 mb-2">Clarifications Needed:</h4>
                    <ul className="space-y-1 text-yellow-700 text-sm">
                      {aiRecommendations.ambiguities.map((amb, index) => (
                        <li key={index}>- {amb}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {generatedLatex ? (
              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-2">
                  Generated LaTeX Code Preview
                </label>
                <pre className="bg-gray-100 p-6 rounded-lg text-sm overflow-x-auto max-h-80 border border-gray-200 shadow-inner">
                  {generatedLatex}
                </pre>
                <p className="text-sm text-gray-500 mt-2">
                  Copy this code to Overleaf or compile locally with pdflatex. Requires packages: moderncv, fontawesome, hyperref.
                </p>
              </div>
            ) : (
              <div className="bg-gray-50 p-12 rounded-lg text-center border border-gray-200">
                <FileText className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">
                  Your AI-enhanced LaTeX code will appear here after generation.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Download Actions */}
        {generatedLatex && (
          <div className="flex flex-wrap gap-4 justify-center pt-6 border-t border-gray-200">
            <Button
              onClick={handleDownloadPDF}
              disabled={isDownloading || isGenerating}
              className="flex-1 max-w-xs bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg flex items-center justify-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Download PDF</span>
            </Button>
            <Button
              onClick={handleDownloadLatex}
              className="flex-1 max-w-xs bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg flex items-center justify-center space-x-2"
            >
              <FileText className="w-5 h-5" />
              <span>Download .tex Source</span>
            </Button>
            <Button
              onClick={handleDownloadJson}
              className="flex-1 max-w-xs bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg flex items-center justify-center space-x-2"
            >
              <FileText className="w-5 h-5" />
              <span>Download Enhanced JSON</span>
            </Button>
          </div>
        )}

        {/* Info Section */}
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200 mt-6">
          <h3 className="font-bold text-yellow-800 text-xl mb-4">Why LaTeX Resumes Excel</h3>
          <ul className="text-yellow-700 space-y-3 text-sm">
            <li className="flex items-start space-x-2">
              <Star className="w-5 h-5 text-yellow-500 mt-1" />
              <span><strong>Superior Typography:</strong> Professional-grade formatting unmatched by word processors.</span>
            </li>
            <li className="flex items-start space-x-2">
              <Target className="w-5 h-5 text-yellow-500 mt-1" />
              <span><strong>ATS Mastery:</strong> Clean structure ensures perfect parsing by applicant systems.</span>
            </li>
            <li className="flex items-start space-x-2">
              <Sparkles className="w-5 h-5 text-yellow-500 mt-1" />
              <span><strong>AI Integration:</strong> Dynamically optimized with job-specific enhancements.</span>
            </li>
            <li className="flex items-start space-x-2">
              <Download className="w-5 h-5 text-yellow-500 mt-1" />
              <span><strong>Flexible Outputs:</strong> PDF for sharing, .tex for customization, JSON for builders.</span>
            </li>
          </ul>
          <p className="text-yellow-800 text-sm mt-4">
            Compilation Tip: Use Overleaf online or run <code>pdflatex resume.tex</code> locally. Install TeX distribution if needed.
          </p>
        </div>
      </div>
    </div>
  )
}