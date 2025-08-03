import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { pdfData, filename = 'resume.pdf' } = await request.json()

    if (!pdfData) {
      return NextResponse.json(
        { error: 'PDF data is required' },
        { status: 400 }
      )
    }

    // Convert base64 to buffer
    let pdfBuffer
    if (typeof pdfData === 'string') {
      // Remove data URL prefix if present
      const base64Data = pdfData.replace(/^data:application\/pdf;base64,/, '')
      pdfBuffer = Buffer.from(base64Data, 'base64')
    } else if (Array.isArray(pdfData)) {
      // Convert array back to buffer
      pdfBuffer = Buffer.from(pdfData)
    } else {
      throw new Error('Invalid PDF data format')
    }

    // Return the PDF as a downloadable file
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    })

  } catch (error) {
    console.error('❌ PDF download error:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to process PDF download',
        details: error.message 
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'PDF Download API',
    status: 'running',
    description: 'Handles PDF file downloads from base64 or buffer data'
  })
} 