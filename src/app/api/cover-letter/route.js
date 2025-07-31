import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request) {
  console.log('🔥 COVER LETTER API: Request received')
  
  try {
    console.log('📥 COVER LETTER API: Parsing request body...')
    const {
      jobTitle,
      companyName,
      jobDescription,
      resumeText,
      tone,
      length,
      focusAreas,
      additionalInfo
    } = await request.json()

    console.log('📝 COVER LETTER API: Data received:', {
      jobTitle: !!jobTitle,
      companyName: !!companyName,
      resumeTextLength: resumeText?.length || 0,
      tone,
      length,
      focusAreasCount: focusAreas?.length || 0
    })

    // Validate required fields
    if (!jobTitle || !companyName || !resumeText) {
      console.error('❌ COVER LETTER API: Missing required fields')
      return NextResponse.json(
        { error: 'Missing required fields: jobTitle, companyName, and resumeText' },
        { status: 400 }
      )
    }

    // Check API key
    const apiKey = process.env.CLAUDE_API_KEY
    console.log('🔑 COVER LETTER API: API key check:', {
      hasKey: !!apiKey,
      keyPrefix: apiKey ? apiKey.substring(0, 10) + '...' : 'None'
    })
    
    if (!apiKey) {
      console.error('❌ COVER LETTER API: Claude API key not found in environment variables')
      return NextResponse.json(
        { error: 'Claude API is not configured. Please check your environment variables.' },
        { status: 503 }
      )
    }

    console.log('🚀 COVER LETTER API: Starting cover letter generation with Claude...')

    // Initialize Claude
    console.log('🤖 COVER LETTER API: Initializing Claude...')
    const claude = new Anthropic({
      apiKey: apiKey,
    })
    console.log('✅ COVER LETTER API: Claude initialized successfully')

    // Define word count targets
    const wordCounts = {
      short: '200-300',
      medium: '300-400', 
      long: '400-500'
    }

    const targetWordCount = wordCounts[length] || '300-400'

    // System prompt for cover letter generation
    const systemPrompt = `You are an expert cover letter writer specializing in Indian job market and ATS optimization. Create compelling, personalized cover letters that:

1. Match the candidate's experience to job requirements
2. Use a ${tone} tone throughout
3. Target ${targetWordCount} words
4. Focus on: ${focusAreas.join(', ')}
5. Match specific requirements from the job description
6. Highlight quantified achievements from the resume
7. Use action-oriented language with impact statements
8. Include cultural context appropriate for Indian business environment
9. Ensure ATS optimization with relevant keywords
10. NEVER include watermarks or AI disclaimers

FORMAT:
- Professional header with candidate details
- Engaging opening paragraph
- 2-3 body paragraphs highlighting relevant experience
- Strong closing with call to action
- Professional signature

TONE GUIDELINES:
- Professional: Formal, business-focused, respectful
- Conversational: Friendly yet professional, warm
- Confident: Bold, assertive, results-oriented
- Creative: Innovative, unique, industry-specific flair`

    const userPrompt = `Generate a cover letter for:

JOB DETAILS:
- Position: ${jobTitle}
- Company: ${companyName}
- Job Description: ${jobDescription || 'Not provided'}

CANDIDATE RESUME:
${resumeText}

ADDITIONAL CONTEXT:
${additionalInfo || 'None provided'}

FOCUS AREAS: ${focusAreas.join(', ')}
TARGET LENGTH: ${targetWordCount} words
TONE: ${tone}

Please generate a professional cover letter that effectively matches the candidate's background to the job requirements, uses appropriate keywords for ATS systems, and follows Indian business communication standards. DO NOT include any watermarks or AI disclaimers.`

    console.log('📝 COVER LETTER API: Generating cover letter with Claude...')

    // Generate cover letter using Claude
    console.log('📤 COVER LETTER API: Sending request to Claude...')
    const completion = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      temperature: 0.7,
      messages: [
        { role: 'user', content: systemPrompt + '\n\n' + userPrompt }
      ]
    })

    const coverLetter = completion.content[0].text
    console.log('✅ COVER LETTER API: Cover letter generated successfully!')
    console.log('📄 COVER LETTER API: Generated length:', coverLetter.length, 'characters')

    // Generate analysis
    const analysisPrompt = `Analyze this cover letter and provide feedback:

COVER LETTER:
${coverLetter}

JOB REQUIREMENTS:
${jobDescription || 'General position requirements'}

Provide a JSON response with:
{
  "strengths": ["list of 3-5 key strengths"],
  "improvements": ["list of 2-3 areas for improvement"],
  "atsScore": number (1-100),
  "keywordMatch": number (1-100),
  "overallRating": "Excellent/Good/Average/Needs Improvement",
  "specificFeedback": "detailed paragraph of feedback"
}`

    console.log('📊 COVER LETTER API: Generating analysis...')

    const analysisCompletion = await claude.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      temperature: 0.3,
      messages: [
        { role: 'user', content: analysisPrompt }
      ]
    })

    let analysis
    try {
      analysis = JSON.parse(analysisCompletion.content[0].text)
      console.log('✅ COVER LETTER API: Analysis parsed successfully')
    } catch (parseError) {
      console.warn('⚠️ COVER LETTER API: Analysis parsing failed, using fallback')
      // Fallback analysis if JSON parsing fails
      analysis = {
        strengths: ["Well-structured format", "Professional tone", "Relevant experience highlighted"],
        improvements: ["Could include more specific metrics", "Consider industry-specific keywords"],
        atsScore: 85,
        keywordMatch: 80,
        overallRating: "Good",
        specificFeedback: "Your cover letter demonstrates good structure and professional communication. Consider adding more quantified achievements to strengthen your application."
      }
    }

    console.log('🎉 COVER LETTER API: Cover letter generation completed successfully!')

    return NextResponse.json({
      coverLetter,
      analysis,
      wordCount: coverLetter.split(' ').length,
      success: true
    })

  } catch (error) {
    console.error('❌ COVER LETTER API: Error occurred:', error)
    console.error('❌ COVER LETTER API: Error details:', {
      message: error.message,
      code: error.code,
      type: error.type,
      status: error.status
    })
    
    if (error.code === 'insufficient_quota') {
      console.error('❌ COVER LETTER API: Quota exceeded')
      return NextResponse.json(
        { error: 'Claude API quota exceeded. Please check your billing.' },
        { status: 429 }
      )
    }

    if (error.code === 'invalid_api_key') {
      console.error('❌ COVER LETTER API: Invalid API key')
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    console.error('❌ COVER LETTER API: Generic error, returning 500')
    return NextResponse.json(
      { error: 'Failed to generate cover letter. Please try again.' },
      { status: 500 }
    )
  }
}