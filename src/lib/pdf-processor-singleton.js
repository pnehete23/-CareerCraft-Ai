// PDF Processor Singleton
// Optimizes PDF processing by maintaining a single instance

import crypto from 'crypto'

class PDFProcessorSingleton {
  constructor() {
    this.pdfjs = null
    this.initialized = false
    this.initPromise = null
    this.processQueue = []
    this.processing = false
    this.cache = new Map()
    this.maxCacheSize = 50
    this.stats = {
      processed: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0,
      avgProcessTime: 0
    }
  }
  
  async initialize() {
    if (this.initialized) return this.pdfjs
    
    // Prevent multiple initialization
    if (this.initPromise) return this.initPromise
    
    this.initPromise = this._doInitialize()
    return this.initPromise
  }
  
  async _doInitialize() {
    try {
      console.log('🔄 Initializing PDF processor singleton...')
      
      // Use dynamic import for ES modules
      const pdfjsModule = await import('pdfjs-dist/legacy/build/pdf.mjs')
      this.pdfjs = pdfjsModule.default || pdfjsModule
      
      // Configure for Node.js environment
      if (this.pdfjs.GlobalWorkerOptions) {
        this.pdfjs.GlobalWorkerOptions.workerSrc = null
        this.pdfjs.GlobalWorkerOptions.workerPort = null
      }
      this.pdfjs.disableWorker = true
      
      this.initialized = true
      console.log('✅ PDF processor singleton initialized')
      
      return this.pdfjs
    } catch (error) {
      console.error('❌ Failed to initialize PDF processor:', error)
      this.initPromise = null
      throw error
    }
  }
  
  // Generate cache key from file
  generateCacheKey(file) {
    const hash = crypto.createHash('sha256')
    hash.update(`${file.name}-${file.size}-${file.lastModified || Date.now()}`)
    return hash.digest('hex')
  }
  
  // Extract text with caching
  async extractText(file) {
    const startTime = Date.now()
    
    try {
      // Check cache first
      const cacheKey = this.generateCacheKey(file)
      if (this.cache.has(cacheKey)) {
        this.stats.cacheHits++
        console.log('📋 Returning cached PDF text')
        return this.cache.get(cacheKey)
      }
      
      this.stats.cacheMisses++
      
      // Ensure initialized
      await this.initialize()
      
      // Convert file to array buffer
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      
      // Process with queue to prevent overload
      const result = await this.processWithQueue(async () => {
        return await this._extractTextFromPDF(uint8Array)
      })
      
      // Cache the result
      this.cacheResult(cacheKey, result)
      
      // Update stats
      const processTime = Date.now() - startTime
      this.updateStats(processTime)
      
      return result
    } catch (error) {
      this.stats.errors++
      console.error('PDF extraction error:', error)
      
      // Fallback to basic extraction
      return this.fallbackExtraction(file)
    }
  }
  
  async _extractTextFromPDF(uint8Array) {
    if (!this.pdfjs) {
      throw new Error('PDF.js not initialized')
    }
    
    try {
      // Load PDF document
      const loadingTask = this.pdfjs.getDocument({
        data: uint8Array,
        useSystemFonts: true,
        disableFontFace: true,
        cMapUrl: '../node_modules/pdfjs-dist/cmaps/',
        cMapPacked: true
      })
      
      const pdf = await loadingTask.promise
      let fullText = ''
      
      // Extract text from each page
      for (let i = 1; i <= Math.min(pdf.numPages, 20); i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        
        const pageText = textContent.items
          .map(item => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        
        fullText += pageText + '\n\n'
        
        // Clean up page resources
        page.cleanup()
      }
      
      // Clean up document
      await pdf.destroy()
      
      return {
        text: fullText.trim(),
        pageCount: pdf.numPages,
        extractedPages: Math.min(pdf.numPages, 20)
      }
    } catch (error) {
      console.error('PDF.js extraction failed:', error)
      throw error
    }
  }
  
  async processWithQueue(fn) {
    return new Promise((resolve, reject) => {
      this.processQueue.push({ fn, resolve, reject })
      this.processNext()
    })
  }
  
  async processNext() {
    if (this.processing || this.processQueue.length === 0) {
      return
    }
    
    this.processing = true
    const { fn, resolve, reject } = this.processQueue.shift()
    
    try {
      const result = await fn()
      resolve(result)
    } catch (error) {
      reject(error)
    } finally {
      this.processing = false
      // Process next item in queue
      setImmediate(() => this.processNext())
    }
  }
  
  async fallbackExtraction(file) {
    console.log('🔄 Using fallback PDF extraction...')
    
    try {
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true })
      const rawText = decoder.decode(uint8Array)
      
      // Extract readable text patterns
      const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{20,}/g) || []
      const extractedText = textPatterns
        .filter(text => {
          const trimmed = text.trim()
          return trimmed.length > 20 && 
                 /[a-zA-Z]/.test(trimmed) &&
                 !trimmed.includes('stream') &&
                 !trimmed.includes('endstream') &&
                 !trimmed.includes('obj') &&
                 !trimmed.includes('endobj')
        })
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      
      return {
        text: extractedText,
        pageCount: 0,
        extractedPages: 0,
        fallback: true
      }
    } catch (error) {
      console.error('Fallback extraction failed:', error)
      return {
        text: '',
        pageCount: 0,
        extractedPages: 0,
        error: error.message
      }
    }
  }
  
  cacheResult(key, result) {
    // Implement LRU eviction
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
    
    this.cache.set(key, {
      ...result,
      cachedAt: Date.now()
    })
  }
  
  updateStats(processTime) {
    this.stats.processed++
    
    // Update average process time
    const currentAvg = this.stats.avgProcessTime
    const totalProcessed = this.stats.processed
    this.stats.avgProcessTime = ((currentAvg * (totalProcessed - 1)) + processTime) / totalProcessed
  }
  
  getStats() {
    return {
      ...this.stats,
      cacheSize: this.cache.size,
      cacheHitRate: this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses) || 0,
      queueSize: this.processQueue.length,
      initialized: this.initialized
    }
  }
  
  clearCache() {
    const size = this.cache.size
    this.cache.clear()
    return size
  }
  
  // Process multiple PDFs in parallel with controlled concurrency
  async processBatch(files, concurrency = 3) {
    const results = []
    const chunks = []
    
    // Split files into chunks
    for (let i = 0; i < files.length; i += concurrency) {
      chunks.push(files.slice(i, i + concurrency))
    }
    
    // Process each chunk
    for (const chunk of chunks) {
      const chunkResults = await Promise.all(
        chunk.map(file => this.extractText(file).catch(error => ({
          error: error.message,
          file: file.name
        })))
      )
      results.push(...chunkResults)
    }
    
    return results
  }
}

// Create singleton instance
let instance = null

export function getPDFProcessor() {
  if (!instance) {
    instance = new PDFProcessorSingleton()
  }
  return instance
}

// Helper function for easy access
export async function extractPDFText(file) {
  const processor = getPDFProcessor()
  return processor.extractText(file)
}

export default PDFProcessorSingleton