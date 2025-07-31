import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { latexCode, fileName = 'resume' } = await request.json()

    if (!latexCode) {
      return NextResponse.json(
        { error: 'LaTeX code is required' },
        { status: 400 }
      )
    }

    console.log('📄 LATEX TO PDF: Converting LaTeX to PDF...')

    // For now, we'll return the LaTeX as a downloadable file
    // In production, you would use a LaTeX compiler service like:
    // - LaTeX.Online API
    // - Overleaf API
    // - Local pdflatex installation
    // - Docker container with LaTeX

    // Create a simple HTML-to-PDF fallback for demonstration
    const htmlContent = convertLatexToHTML(latexCode)
    
    // For now, return the LaTeX code for download
    // The frontend can handle the download
    return NextResponse.json({
      success: true,
      latexCode,
      htmlPreview: htmlContent,
      fileName: `${fileName}.tex`,
      message: 'LaTeX code ready for download. Use Overleaf or local LaTeX compiler to generate PDF.'
    })

  } catch (error) {
    console.error('❌ LATEX TO PDF: Conversion error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to process LaTeX code. Please try again.',
        details: error.message 
      },
      { status: 500 }
    )
  }
}

// Simple LaTeX to HTML converter for preview
function convertLatexToHTML(latexCode) {
  try {
    // Basic LaTeX to HTML conversion for preview
    let html = latexCode
      .replace(/\\documentclass\{[^}]+\}/g, '')
      .replace(/\\usepackage\{[^}]+\}/g, '')
      .replace(/\\begin\{document\}/g, '<div class="latex-document">')
      .replace(/\\end\{document\}/g, '</div>')
      .replace(/\\section\{([^}]+)\}/g, '<h2>$1</h2>')
      .replace(/\\subsection\{([^}]+)\}/g, '<h3>$1</h3>')
      .replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>')
      .replace(/\\textit\{([^}]+)\}/g, '<em>$1</em>')
      .replace(/\\item\s+/g, '<li>')
      .replace(/\\begin\{itemize\}/g, '<ul>')
      .replace(/\\end\{itemize\}/g, '</ul>')
      .replace(/\\begin\{enumerate\}/g, '<ol>')
      .replace(/\\end\{enumerate\}/g, '</ol>')
      .replace(/\\\\/g, '<br>')
      .replace(/\\noindent/g, '')
      .replace(/\\vspace\{[^}]+\}/g, '<div style="margin: 10px 0;"></div>')

    return `
      <html>
        <head>
          <title>Resume Preview</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
            .latex-document { background: white; padding: 40px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
            h2 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }
            h3 { color: #4b5563; margin-top: 20px; }
            ul, ol { margin: 10px 0; }
            li { margin: 5px 0; }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `
  } catch (error) {
    return '<html><body><p>Preview not available</p></body></html>'
  }
}
