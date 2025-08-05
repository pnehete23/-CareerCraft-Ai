import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY
const MODEL_PRIMARY = 'claude-3-5-sonnet-20241022'

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🎯 INTERVIEW COACH: Starting session...')
    
    const { 
      resumeContent, 
      jobDescription, 
      action, 
      questionType, 
      userAnswer, 
      questionId,
      difficulty = 'medium',
      mode = 'practice',
      recordingTime,
      questionContext,
      currentQuestion,
      interviewMode
    } = await request.json()
    
    if (!resumeContent || resumeContent.length < 50) {
      return NextResponse.json({ 
        success: false, 
        error: 'Resume content is required (minimum 50 characters)' 
      }, { status: 400 })
    }
    
    if (!jobDescription || jobDescription.length < 20) {
      return NextResponse.json({ 
        success: false, 
        error: 'Job description is required (minimum 20 characters)' 
      }, { status: 400 })
    }

    if (!CLAUDE_API_KEY) {
      return NextResponse.json({ 
        success: false, 
        error: 'AI service not configured' 
      }, { status: 503 })
    }

    const claude = new Anthropic({ apiKey: CLAUDE_API_KEY })

    switch (action) {
      case 'generate-questions':
        return await generateInterviewQuestions(claude, resumeContent, jobDescription, questionType, difficulty, mode)
      
      case 'evaluate-answer':
        return await evaluateAnswer(claude, resumeContent, jobDescription, userAnswer, questionId, recordingTime, mode)
      
      case 'generate-sample-answer':
        return await generateSampleAnswer(claude, resumeContent, jobDescription, questionId, questionContext)
      
      case 'generate-tips':
        return await generateInterviewTips(claude, resumeContent, jobDescription, currentQuestion, interviewMode)
      
      default:
        return NextResponse.json({ 
          success: false, 
          error: 'Invalid action specified' 
        }, { status: 400 })
    }

  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ INTERVIEW COACH: Error:', error)
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Interview coach service failed',
      processingTime: duration
    }, { status: 500 })
  }
}

async function generateInterviewQuestions(claude, resumeContent, jobDescription, questionType = 'all', difficulty = 'medium', mode = 'practice') {
  console.log('🎤 Generating interview questions...')
  
  const prompt = `You are an expert technical interviewer and career coach. Based on the candidate's resume and the job description, generate relevant interview questions.

RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

QUESTION TYPE: ${questionType}
DIFFICULTY LEVEL: ${difficulty}
INTERVIEW MODE: ${mode}

Generate interview questions in the following categories:
1. Technical Questions (based on skills and experience)
2. Behavioral Questions (STAR method)
3. Situational Questions
4. Company/Role Specific Questions
5. Questions About Gaps or Transitions

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "id": "unique_id",
      "category": "Technical|Behavioral|Situational|Company|General",
      "question": "The interview question",
      "difficulty": "Easy|Medium|Hard",
      "intent": "What the interviewer wants to assess",
      "tips": "Brief tip for answering",
      "keywords": ["key", "concepts", "to", "mention"],
      "followUp": ["Potential follow-up question 1", "Potential follow-up question 2"]
    }
  ],
  "summary": {
    "totalQuestions": number,
    "byCategory": { "Technical": number, "Behavioral": number, etc },
    "byDifficulty": { "Easy": number, "Medium": number, "Hard": number },
    "focusAreas": ["Main areas to prepare"]
  }
}`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }]
  })

  const result = JSON.parse(response.content[0].text)
  
  return NextResponse.json({
    success: true,
    ...result,
    message: 'Interview questions generated successfully'
  })
}

async function evaluateAnswer(claude, resumeContent, jobDescription, userAnswer, questionId, recordingTime = 0, mode = 'practice') {
  console.log('📊 Evaluating answer...')
  
  const prompt = `You are an expert interviewer evaluating a candidate's answer. Provide constructive feedback.

QUESTION ID: ${questionId}
USER ANSWER: ${userAnswer}
ANSWER DURATION: ${recordingTime} seconds
INTERVIEW MODE: ${mode}

CONTEXT:
- Resume: ${resumeContent.substring(0, 1000)}...
- Job Description: ${jobDescription.substring(0, 500)}...

Evaluate the answer and return ONLY valid JSON:
{
  "score": 0-100,
  "strengths": ["What was good about the answer"],
  "improvements": ["What could be better"],
  "suggestions": ["Specific improvements to make"],
  "betterAnswer": "A sample improved version of their answer",
  "missingKeywords": ["Important keywords they missed"],
  "overallFeedback": "Comprehensive feedback paragraph"
}`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  })

  const result = JSON.parse(response.content[0].text)
  
  return NextResponse.json({
    success: true,
    evaluation: result,
    message: 'Answer evaluated successfully'
  })
}

async function generateSampleAnswer(claude, resumeContent, jobDescription, questionId, questionContext = {}) {
  console.log('💡 Generating sample answer...')
  
  const prompt = `You are helping a candidate prepare for an interview. Generate an excellent answer to the interview question.

QUESTION ID: ${questionId}
QUESTION CATEGORY: ${questionContext.category || 'General'}
DIFFICULTY: ${questionContext.difficulty || 'Medium'}

Use the STAR method (Situation, Task, Action, Result) where applicable.
Base the answer on their actual experience from their resume:
${resumeContent}

Target Job:
${jobDescription}

Return ONLY valid JSON:
{
  "sampleAnswer": "The complete sample answer",
  "structure": {
    "situation": "If STAR method applies",
    "task": "If STAR method applies",
    "action": "If STAR method applies", 
    "result": "If STAR method applies"
  },
  "keyPoints": ["Main points covered"],
  "duration": "Recommended answer length (e.g., '2-3 minutes')",
  "tone": "Professional|Conversational|Enthusiastic",
  "customizationTips": ["How to personalize this answer"]
}`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  })

  const result = JSON.parse(response.content[0].text)
  
  return NextResponse.json({
    success: true,
    ...result,
    message: 'Sample answer generated successfully'
  })
}

async function generateInterviewTips(claude, resumeContent, jobDescription, currentQuestion = null, interviewMode = 'practice') {
  console.log('🎓 Generating interview tips...')
  
  const prompt = `You are a career coach preparing a candidate for their interview. Provide personalized tips.

${currentQuestion ? `CURRENT QUESTION: ${currentQuestion.question}
QUESTION CATEGORY: ${currentQuestion.category}
QUESTION DIFFICULTY: ${currentQuestion.difficulty}` : ''}

INTERVIEW MODE: ${interviewMode}

RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON:
{
  "generalTips": ["General interview best practices"],
  "companyResearch": ["What to research about the company"],
  "questionsToAsk": ["Smart questions candidate should ask interviewer"],
  "dresscode": "Recommended attire",
  "technicalPrep": ["Technical areas to review"],
  "behavioralPrep": ["Behavioral aspects to prepare"],
  "redFlags": ["Things to avoid saying/doing"],
  "strengths": ["Key strengths to emphasize from resume"],
  "weaknesses": ["How to address potential weaknesses"],
  "salary": {
    "range": "Expected salary range for this role",
    "negotiationTips": ["Salary negotiation advice"]
  }
}`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  })

  const result = JSON.parse(response.content[0].text)
  
  return NextResponse.json({
    success: true,
    tips: result,
    message: 'Interview tips generated successfully'
  })
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Interview Coach API',
    status: 'active',
    features: [
      'Generate personalized interview questions',
      'Evaluate and score answers',
      'Provide sample STAR method answers',
      'Company-specific preparation tips',
      'Technical and behavioral question practice'
    ],
    endpoints: {
      'generate-questions': 'Generate interview questions based on resume and job description',
      'evaluate-answer': 'Get AI feedback on your answer',
      'generate-sample-answer': 'Get a sample answer using STAR method',
      'generate-tips': 'Get personalized interview preparation tips'
    }
  })
}