import OpenAI from 'openai'

// Check for OpenAI API key with better error handling
const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY

if (!apiKey) {
  console.error('OpenAI API Key not found. Please check your .env.local file.')
  console.error('Looking for: OPENAI_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY')
}

// Only initialize OpenAI on server-side (Node.js environment)
export const openai = typeof window === 'undefined' && apiKey ? new OpenAI({
  apiKey: apiKey,
}) : null

export const MODELS = {
  GPT4: 'gpt-4',
  GPT35_TURBO: 'gpt-3.5-turbo',
}

export const generateResumeContent = async (prompt, model = MODELS.GPT4) => {
  // Check if we're running in browser environment
  if (typeof window !== 'undefined') {
    throw new Error('OpenAI calls must be made from server-side API routes for security reasons.')
  }

  // Check if OpenAI is available
  if (!openai) {
    throw new Error('OpenAI API is not configured. Please check your environment variables.')
  }

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: `You are an expert resume writer specializing in the Indian job market. You understand:
          - ATS optimization requirements for major Indian companies
          - Cultural expectations and communication styles
          - Technical skills prioritization for different industries
          - Regional preferences and hiring patterns
          - Government job application standards
          
          Always provide actionable, results-focused content that highlights achievements with metrics.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0,
    })

    return {
      content: completion.choices[0].message.content,
      usage: completion.usage,
      model: completion.model
    }
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error(`AI generation failed: ${error.message}`)
  }
}