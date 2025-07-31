import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function GET() {
  try {
    console.log('🔍 DEBUG: Testing Claude API connection...')
    
    const apiKey = process.env.CLAUDE_API_KEY
    console.log('🔑 DEBUG: API Key present:', !!apiKey)
    console.log('🔑 DEBUG: API Key preview:', apiKey ? apiKey.substring(0, 15) + '...' : 'None')

    if (!apiKey) {
      console.error('❌ DEBUG: No Claude API key found')
      return NextResponse.json(
        { error: 'Claude API key not configured' },
        { status: 503 }
      )
    }

    const claude = new Anthropic({
      apiKey: apiKey,
    })

    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 50,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: 'Say "Debug test successful!" in exactly 3 words.'
      }]
    })

    return NextResponse.json({
      success: true,
      message: 'Claude API debug test successful',
      response: response.content[0]?.text,
      model: response.model,
      usage: response.usage
    })

  } catch (error) {
    console.error('❌ DEBUG: Claude test failed:', error)
    return NextResponse.json(
      { 
        error: 'Claude debug test failed', 
        details: error.message 
      },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    console.log('🚀 Testing POST with Claude...')
    
    const { message } = await request.json()

    // Check API key
    const apiKey = process.env.CLAUDE_API_KEY
    if (!apiKey) {
      console.error('❌ No Claude API key found')
      return NextResponse.json(
        { error: 'Claude API key not configured' },
        { status: 503 }
      )
    }

    // Initialize Claude
    const claude = new Anthropic({
      apiKey: apiKey,
    })

    console.log('🤖 Calling Claude...')

    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 100,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: message || 'Say "Hello from Claude!" exactly.'
      }]
    })

    console.log('✅ Claude responded successfully!')

    return NextResponse.json({
      success: true,
      response: response.content[0]?.text,
      model: response.model,
      usage: response.usage
    })

  } catch (error) {
    console.error('❌ Claude test error:', error)
    
    return NextResponse.json(
      { 
        error: 'Claude test failed', 
        details: error.message,
        status: error.status || 'unknown'
      },
      { status: 500 }
    )
  }
}
