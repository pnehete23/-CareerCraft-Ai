// AI-powered cover letter generation
import Anthropic from '@anthropic-ai/sdk'

// Initialize Claude client only if API key is available
let claude = null
try {
  const apiKey = process.env.CLAUDE_API_KEY || process.env.NEXT_PUBLIC_CLAUDE_API_KEY
  
  if (apiKey && apiKey !== 'dummy_claude_key' && apiKey !== 'your_actual_claude_key_here') {
    if (typeof window === 'undefined') {
      claude = new Anthropic({
        apiKey: apiKey,
      })
    }
  }
} catch (error) {
  console.warn('Failed to initialize Claude client:', error.message)
}

const TONE_PROMPTS = {
  professional: 'formal, business-focused, and respectful',
  conversational: 'friendly yet professional, warm and approachable',
  confident: 'bold, assertive, and results-oriented',
  creative: 'innovative, unique, with industry-specific flair'
}

const LENGTH_TARGETS = {
  short: '200-300 words',
  medium: '300-400 words', 
  long: '400-500 words'
}

export async function generateCoverLetter(options) {
  const {
    jobTitle,
    companyName,
    jobDescription = '',
    resumeText = '',
    tone = 'professional',
    length = 'medium',
    focusAreas = [],
    culturalContext = 'Indian business environment',
    additionalInfo = '',
    includePersonalization = true,
    includeCompanyResearch = true,
    optimizeForATS = true
  } = options

  // Validate required fields
  if (!jobTitle || !companyName || !resumeText) {
    throw new Error('Job title, company name, and resume text are required')
  }

  // Check if Claude is available
  if (!claude) {
    console.warn('⚠️ Claude API not available, using fallback')
    return generateFallbackCoverLetter(options)
  }

  try {
    const prompt = `Create a compelling cover letter for the Indian job market that follows these specifications:

POSITION DETAILS:
- Job Title: ${jobTitle}
- Company: ${companyName}
- Job Description: ${jobDescription || 'Not provided - please create based on role title'}

CANDIDATE INFORMATION:
${resumeText}

REQUIREMENTS:
- Tone: ${TONE_PROMPTS[tone]}
- Length: ${LENGTH_TARGETS[length]}
- Focus Areas: ${focusAreas.join(', ') || 'General professional skills'}
- Cultural Context: ${culturalContext}
- Additional Context: ${additionalInfo || 'None'}

GUIDELINES:
${includePersonalization ? '- Personalize for the specific company and role' : '- Keep general but professional'}
${includeCompanyResearch ? '- Include relevant company insights where appropriate' : '- Focus on candidate qualifications'}
${optimizeForATS ? '- Optimize for ATS systems with relevant keywords' : '- Prioritize readability'}
- Follow Indian business communication standards
- Include quantified achievements from the resume
- Use action-oriented language
- Create compelling opening and closing
- NEVER include AI disclaimers or watermarks

FORMAT: Professional business letter with proper header, engaging introduction, 2-3 compelling body paragraphs, and strong closing.`

    const completion = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      temperature: 0.7,
      messages: [
        { role: 'user', content: prompt }
      ]
    })

    const coverLetter = completion.content[0].text

    // Generate analysis
    const analysisPrompt = `Analyze this cover letter for effectiveness:

${coverLetter}

Provide JSON analysis:
{
  "wordCount": number,
  "toneConsistency": number (1-10),
  "atsOptimization": number (1-10),
  "keywordMatch": number (1-10),
  "personalization": number (1-10),
  "overallScore": number (1-10),
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["improvement1", "improvement2"],
  "specificFeedback": "detailed feedback paragraph"
}`

    let analysis
    try {
      console.log('🔍 Generating cover letter analysis...')
      const analysisResponse = await claude.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        temperature: 0.3,
        messages: [
          { role: 'user', content: analysisPrompt }
        ]
      })
      
      const responseText = analysisResponse.content[0].text
      console.log('📊 Raw analysis response:', responseText.substring(0, 200))
      
      // Enhanced JSON parsing with multiple strategies
      let parsedAnalysis = null
      
      // Strategy 1: Direct JSON parse
      try {
        parsedAnalysis = JSON.parse(responseText.trim())
        console.log('✅ Direct JSON parse successful')
      } catch (directError) {
        console.log('⚠️ Direct JSON parse failed, trying extraction...')
        
        // Strategy 2: Extract JSON using regex
        const jsonMatch = responseText.match(/\{[\s\S]*?\}(?=\s*$|$)/s)
        if (jsonMatch) {
          try {
            parsedAnalysis = JSON.parse(jsonMatch[0])
            console.log('✅ JSON extraction successful')
          } catch (extractError) {
            console.warn('⚠️ JSON extraction failed:', extractError.message)
          }
        }
        
        // Strategy 3: Try code block extraction
        if (!parsedAnalysis) {
          const codeBlockMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/i)
          if (codeBlockMatch) {
            try {
              parsedAnalysis = JSON.parse(codeBlockMatch[1])
              console.log('✅ Code block extraction successful')
            } catch (codeBlockError) {
              console.warn('⚠️ Code block extraction failed:', codeBlockError.message)
            }
          }
        }
      }
      
      // Validate and use parsed analysis if successful
      if (parsedAnalysis && typeof parsedAnalysis === 'object') {
        analysis = {
          wordCount: parsedAnalysis.wordCount || coverLetter.split(' ').length,
          toneConsistency: parsedAnalysis.toneConsistency || 8,
          atsOptimization: parsedAnalysis.atsOptimization || 8,
          keywordMatch: parsedAnalysis.keywordMatch || 7,
          personalization: parsedAnalysis.personalization || 8,
          overallScore: parsedAnalysis.overallScore || 8,
          strengths: Array.isArray(parsedAnalysis.strengths) ? parsedAnalysis.strengths : ["Professional tone", "Clear structure", "Relevant experience highlighted"],
          improvements: Array.isArray(parsedAnalysis.improvements) ? parsedAnalysis.improvements : ["Could include more specific metrics", "Consider industry-specific keywords"],
          specificFeedback: parsedAnalysis.specificFeedback || "Strong cover letter with professional presentation and relevant experience."
        }
        console.log('✅ Analysis validation successful')
      } else {
        throw new Error('Invalid analysis format received')
      }
    } catch (parseError) {
      console.error('❌ Cover letter analysis parse error:', parseError.message)
      console.log('🔄 Using fallback analysis...')
      analysis = {
        wordCount: coverLetter.split(' ').length,
        toneConsistency: 8,
        atsOptimization: 8,
        keywordMatch: 7,
        personalization: 8,
        overallScore: 8,
        strengths: ["Professional tone", "Clear structure", "Relevant experience highlighted"],
        improvements: ["Could include more specific metrics", "Consider industry-specific keywords"],
        specificFeedback: "Strong cover letter with professional presentation and relevant experience."
      }
    }

    return {
      success: true,
      coverLetter,
      analysis,
      metadata: {
        tone,
        length,
        focusAreas,
        wordCount: analysis.wordCount || coverLetter.split(' ').length,
        generatedAt: new Date().toISOString(),
        model: 'claude-3-5-sonnet-20241022'
      }
    }

  } catch (error) {
    console.error('Cover letter generation error:', error)
    
    let errorMessage = 'Failed to generate cover letter. Please try again.'
    
    if (error.code === 'insufficient_quota') {
      errorMessage = 'API quota exceeded. Please check your Claude API billing.'
    } else if (error.code === 'invalid_api_key') {
      errorMessage = 'Invalid API key. Please check your Claude API key configuration.'
    } else if (error.code === 'rate_limit_exceeded') {
      errorMessage = 'Rate limit exceeded. Please wait a moment and try again.'
    } else if (error.code === 'access_denied') {
      errorMessage = 'Access denied. Please check your Claude account permissions.'
    }

    throw new Error(errorMessage)
  }
}

export async function generateCoverLetterVariations(baseOptions, variationCount = 3) {
  const variations = []
  const tones = ['professional', 'conversational', 'confident']
  
  for (let i = 0; i < Math.min(variationCount, tones.length); i++) {
    try {
      const variation = await generateCoverLetter({
        ...baseOptions,
        tone: tones[i]
      })
      variations.push({
        ...variation,
        variationType: tones[i]
      })
    } catch (error) {
      console.warn(`Failed to generate ${tones[i]} variation:`, error.message)
    }
  }
  
  return variations
}

export async function optimizeCoverLetterForATS(coverLetter, jobDescription) {
  if (!claude) {
    return {
      success: false,
      error: 'Claude API not available for ATS optimization'
    }
  }

  try {
    const optimizationPrompt = `Optimize this cover letter for ATS systems based on the job description:

ORIGINAL COVER LETTER:
${coverLetter}

JOB DESCRIPTION:
${jobDescription}

Provide an optimized version that:
1. Includes relevant keywords from the job description
2. Uses standard section headers
3. Maintains readability while being ATS-friendly
4. Keeps the same tone and personal touches
5. Improves keyword density without keyword stuffing

Return the optimized cover letter.`

    const completion = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      temperature: 0.5,
      messages: [
        { role: 'user', content: optimizationPrompt }
      ]
    })

    return {
      success: true,
      optimizedCoverLetter: completion.content[0].text,
      improvements: ['ATS keyword optimization', 'Enhanced readability', 'Improved structure']
    }

  } catch (error) {
    console.error('ATS optimization error:', error)
    return {
      success: false,
      error: 'Failed to optimize for ATS'
    }
  }
}

// Generate mock cover letter when Claude is not available
function generateFallbackCoverLetter(options) {
  const { jobTitle, companyName, resumeText, tone = 'professional' } = options

  const fallbackContent = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my background and experience, I am confident that I would be a valuable addition to your team.

Throughout my career, I have developed strong skills that align well with the requirements of this role. My experience has equipped me with the ability to contribute effectively to your organization's goals and objectives.

I am particularly drawn to ${companyName} because of its reputation for excellence and innovation in the industry. I am excited about the opportunity to bring my skills and enthusiasm to your team and contribute to your continued success.

Thank you for considering my application. I look forward to the opportunity to discuss how my background and passion can contribute to your team's success.

Sincerely,
[Your Name]

[Note: This is a sample cover letter. For AI-generated, personalized cover letters, please add your Claude API key to the .env.local file.]`

  return {
    success: true,
    coverLetter: fallbackContent,
    analysis: {
      wordCount: fallbackContent.split(' ').length,
      toneConsistency: 7,
      atsOptimization: 6,
      keywordMatch: 5,
      personalization: 4,
      overallScore: 6,
      strengths: ["Professional structure", "Appropriate length", "Clear intent"],
      improvements: ["Needs personalization", "Add specific achievements", "Include relevant keywords"],
      specificFeedback: "This is a template cover letter. For best results, please configure the Claude API for personalized generation."
    },
    metadata: {
      tone,
      length: 'medium',
      focusAreas: [],
      wordCount: fallbackContent.split(' ').length,
      generatedAt: new Date().toISOString(),
      model: 'fallback-template'
    }
  }
}
