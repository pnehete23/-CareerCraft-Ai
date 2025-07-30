import { NextResponse } from 'next/server'
import { openai, checkAvailableModels, MODELS } from '@/lib/openai'

export async function GET() {
  try {
    // First check if OpenAI is initialized
    if (!openai) {
      return NextResponse.json({
        error: 'OpenAI not initialized - check API key configuration',
        hasApiKey: !!process.env.OPENAI_API_KEY,
        keyPreview: process.env.OPENAI_API_KEY ? 
          process.env.OPENAI_API_KEY.substring(0, 10) + '...' : 
          'Not found'
      }, { status: 500 })
    }

    // Check available models
    const modelCheck = await checkAvailableModels()
    
    if (modelCheck.error) {
      return NextResponse.json({
        error: 'Failed to fetch models',
        details: modelCheck.error
      }, { status: 500 })
    }

    // Test a simple completion
    try {
      const testCompletion = await openai.chat.completions.create({
        model: MODELS.GPT4_MINI,
        messages: [
          {
            role: 'user',
            content: 'Say "Hello, OpenAI connection is working!" in exactly 5 words.'
          }
        ],
        max_tokens: 20
      })

      return NextResponse.json({
        success: true,
        availableModels: modelCheck.models,
        testResponse: testCompletion.choices[0].message.content,
        modelUsed: testCompletion.model,
        usage: testCompletion.usage
      })
    } catch (completionError) {
      return NextResponse.json({
        error: 'Completion test failed',
        details: completionError.message,
        status: completionError.status,
        availableModels: modelCheck.models
      }, { status: 500 })
    }

  } catch (error) {
    return NextResponse.json({
      error: 'OpenAI test failed',
      message: error.message,
      status: error.status
    }, { status: 500 })
  }
}
