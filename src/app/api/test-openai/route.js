import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function GET() {
  try {
    // Check API key
    const apiKey = process.env.CLAUDE_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Claude API key not found in environment variables' },
        { status: 503 }
      )
    }

    console.log('🔑 Claude API Key found:', apiKey.substring(0, 10) + '...')

    // Initialize Claude
    const claude = new Anthropic({
      apiKey: apiKey,
    })

    console.log('🚀 Testing Claude connection...')

    // Test with a simple request
    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 50,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: 'Say "Claude connection successful!" in exactly 5 words.'
      }]
    })

    const responseText = response.content[0]?.text

    console.log('✅ Claude response:', responseText)

    return NextResponse.json({
      success: true,
      message: 'Claude API is working correctly',
      response: responseText,
      model: response.model,
      usage: response.usage
    })

  } catch (error) {
    console.error('❌ Claude test error:', error)
    
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'Claude API quota exceeded. Please check your billing.' },
        { status: 429 }
      )
    }

    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Claude API test failed',
        details: error.message,
        status: error.status
      },
      { status: 500 }
    )
  }
}
