// PDF Extraction Utility - Preserving WORKING backend + ASCII strategy
// This maintains the proven extraction method while removing failed strategies

import { enhancedFetch } from './api-migration-helper'

export class PDFExtractor {
  constructor() {
    this.onProgressUpdate = null
  }

  setProgressCallback(callback) {
    this.onProgressUpdate = callback
  }

  updateProgress(message) {
    if (this.onProgressUpdate) {
      this.onProgressUpdate(message)
    }
    console.log(`🔬 PDF EXTRACTOR: ${message}`)
  }

  /**
   * Extract content from PDF with a robust, non-breaking strategy order:
   * 1. PDF.js client-side extraction (accurate for text PDFs)
   * 2. Backend quick-scan extraction (fast, avoids heavy AI work)
   * 3. ASCII/Binary heuristic fallback
   */
  async extractContent(file) {
    this.updateProgress('Starting PDF extraction...')
    
    try {
      // STRATEGY 1: PDF.js client-side extraction (preferred for accuracy)
      const pdfjsContent = await this.tryPdfJsExtraction(file)
      if (pdfjsContent) {
        this.updateProgress('✅ PDF.js extraction successful!')
        return pdfjsContent
      }

      // STRATEGY 2: Backend extraction (use quick-scan to minimize compute)
      const backendContent = await this.tryBackendExtraction(file)
      if (backendContent) {
        this.updateProgress('✅ Backend extraction successful!')
        return backendContent
      }

      // STRATEGY 3: ASCII/Binary fallback
      this.updateProgress('Backend failed, using ASCII/binary extraction...')
      const binaryContent = await this.tryBinaryExtraction(file)
      if (binaryContent) {
        this.updateProgress('✅ ASCII/binary extraction successful!')
        return binaryContent
      }

      throw new Error('All extraction methods failed')

    } catch (error) {
      console.error('❌ PDF extraction failed:', error)
      throw new Error(`PDF extraction failed: ${error.message}`)
    }
  }

  /**
   * Try extracting text using PDF.js in the browser.
   * Dynamically imported to avoid SSR issues and only used client-side.
   */
  async tryPdfJsExtraction(file) {
    try {
      this.updateProgress('📄 Extracting text with advanced PDF parser...')

      // Read file as ArrayBuffer for pdfjs
      const arrayBuffer = await file.arrayBuffer()

      // Dynamic import to ensure this only runs on client
      const pdfjs = await import('pdfjs-dist')
      const pdfjsLib = pdfjs.default || pdfjs
      // Use worker served from public/ to avoid bundling issues
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise
      let fullText = ''
      const maxPages = Math.min(pdf.numPages, 10)
      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map(item => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        fullText += pageText + '\n\n'
      }

      if (fullText && fullText.length > 100) {
        return fullText.trim()
      }

      // Too short; let caller try next strategy
      return null
    } catch (err) {
      console.warn('⚠️ PDF.js extraction unavailable or failed:', err)
      return null
    }
  }

  /**
   * Backend extraction using upskill API (PRIMARY METHOD - WORKS!)
   */
  async tryBackendExtraction(file) {
    try {
      this.updateProgress('📤 Attempting backend PDF extraction (quick-scan)...')
      
      const formData = new FormData()
      formData.append('resume', file)
      // Hint backend to do a light pass and still return extractedContent
      formData.append('action', 'quick-scan')
      
      const response = await enhancedFetch('/api/upskill', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.extractedContent && data.extractedContent.length > 100) {
          console.log('✅ Backend PDF extraction successful:', { 
            length: data.extractedContent.length, 
            preview: data.extractedContent.substring(0, 200) 
          })
          return data.extractedContent
        }
      }
      
      return null
    } catch (error) {
      console.warn('⚠️ Backend extraction failed:', error)
      return null
    }
  }

  /**
   * ASCII/Binary extraction (SECONDARY METHOD - WORKS!)
   * This is the fallback that actually works when backend fails
   */
  async tryBinaryExtraction(file) {
    try {
      this.updateProgress('🔄 Using enhanced binary text extraction...')
      
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      
      // Try multiple encodings - THIS IS THE WORKING PART!
      const encodings = ['utf-8', 'latin1', 'ascii']
      let bestText = ''
      
      for (const encoding of encodings) {
        try {
          const decoder = new TextDecoder(encoding, { fatal: false, ignoreBOM: true })
          const rawText = decoder.decode(uint8Array)
          
          // Enhanced pattern matching for readable text
          const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{15,}/g) || []
          const extractedText = textPatterns
            .filter(text => {
              const trimmed = text.trim()
              return trimmed.length > 15 && 
                     !/^\d+$/.test(trimmed) && 
                     /[a-zA-Z]/.test(trimmed) &&
                     !trimmed.includes('stream') &&
                     !trimmed.includes('endstream') &&
                     !trimmed.includes('obj') &&
                     !trimmed.includes('endobj')
            })
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim()
          
          if (extractedText.length > bestText.length) {
            bestText = extractedText
          }
        } catch (encodingError) {
          console.warn(`⚠️ Encoding ${encoding} failed:`, encodingError)
        }
      }
      
      if (bestText.length > 200) {
        console.log('✅ Binary extraction successful:', { 
          length: bestText.length, 
          preview: bestText.substring(0, 200),
          wordCount: bestText.split(' ').length
        })
        return bestText.trim()
      }
      
      return null
    } catch (error) {
      console.error('❌ Binary extraction failed:', error)
      return null
    }
  }

  /**
   * Handle other file types (TXT, DOCX) - keeping existing logic
   */
  async extractFileContent(file) {
    const fileName = file.name.toLowerCase()
    
    try {
      if (fileName.endsWith('.pdf')) {
        return await this.extractContent(file)
      } else if (fileName.endsWith('.txt')) {
        this.updateProgress('📝 Reading text file...')
        const text = await file.text()
        return text.trim()
      } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
        this.updateProgress('📄 Processing Word document...')
        // Basic DOCX fallback
        const arrayBuffer = await file.arrayBuffer()
        const uint8Array = new Uint8Array(arrayBuffer)
        const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true })
        const rawText = decoder.decode(uint8Array)
        
        const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{30,}/g) || []
        const extractedText = textPatterns
          .filter(text => text.trim().length > 30 && /[a-zA-Z]/.test(text))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        
        if (extractedText.length > 100) {
          return extractedText
        }
        
        throw new Error('Unable to extract text from Word document')
      } else {
        throw new Error(`Unsupported file type: ${fileName}`)
      }
    } catch (error) {
      console.error(`❌ File extraction failed for ${fileName}:`, error)
      throw new Error(`Failed to extract content from ${fileName}: ${error.message}`)
    }
  }
}

// Export singleton instance
export const pdfExtractor = new PDFExtractor()