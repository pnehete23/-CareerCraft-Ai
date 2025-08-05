// Test Script for Enhanced APIs
// Run this to test all enhanced API endpoints

import { enhancedFetch } from './api-migration-helper.js'

// Test data
const testData = {
  resume: `John Doe
Software Engineer
john.doe@email.com | +1-234-567-8900

SUMMARY
Experienced software engineer with 5+ years developing web applications using React, Node.js, and cloud technologies.

EXPERIENCE
Senior Software Engineer | Tech Corp | 2020-Present
- Led development of microservices architecture serving 1M+ users
- Implemented CI/CD pipelines reducing deployment time by 60%
- Mentored team of 5 junior developers

SKILLS
JavaScript, React, Node.js, AWS, Docker, Kubernetes, MongoDB, PostgreSQL

EDUCATION
B.S. Computer Science | University of Technology | 2018`,

  jobDescription: `We are looking for a Senior Full Stack Developer to join our team.

Requirements:
- 5+ years of experience with React and Node.js
- Strong knowledge of cloud platforms (AWS/Azure/GCP)
- Experience with microservices architecture
- Excellent problem-solving skills
- Team leadership experience

Responsibilities:
- Design and develop scalable web applications
- Lead technical initiatives
- Mentor junior developers
- Collaborate with product team`,

  coverLetterData: {
    jobTitle: 'Senior Full Stack Developer',
    companyName: 'Tech Innovations Inc',
    tone: 'professional',
    length: 'medium'
  }
}

// Test functions
async function testEnhancedAPI(endpoint, data, description) {
  console.log(`\n🧪 Testing: ${description}`)
  console.log(`📍 Endpoint: ${endpoint}`)
  
  const startTime = Date.now()
  
  try {
    const response = await enhancedFetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    
    const responseTime = Date.now() - startTime
    
    if (!response.ok) {
      const error = await response.json()
      console.error(`❌ Failed (${response.status}):`, error.error || error.message)
      return { success: false, error, responseTime }
    }
    
    const result = await response.json()
    
    // Check response headers
    const cacheControl = response.headers.get('cache-control')
    const contentEncoding = response.headers.get('content-encoding')
    
    console.log(`✅ Success in ${responseTime}ms`)
    console.log(`📊 Cache Control: ${cacheControl || 'none'}`)
    console.log(`🗜️ Compression: ${contentEncoding || 'none'}`)
    
    // Validate response structure
    if (result.success === false) {
      console.warn(`⚠️ API returned success: false`)
    }
    
    return { 
      success: true, 
      result, 
      responseTime,
      headers: {
        cacheControl,
        contentEncoding
      }
    }
    
  } catch (error) {
    console.error(`❌ Error:`, error.message)
    return { success: false, error: error.message }
  }
}

// Run all tests
export async function runAllAPITests() {
  console.log('🚀 Starting Enhanced API Tests\n')
  console.log('=' .repeat(50))
  
  const results = {}
  
  // Test 1: Upskill API (Extract)
  const formData = new FormData()
  formData.append('resume', new Blob([testData.resume], { type: 'text/plain' }), 'resume.txt')
  
  console.log('\n🧪 Testing: Resume PDF Extraction')
  console.log('📍 Endpoint: /api/upskill-enhanced')
  
  try {
    const response = await fetch('/api/upskill-enhanced', {
      method: 'POST',
      body: formData
    })
    
    if (response.ok) {
      const result = await response.json()
      console.log('✅ PDF extraction successful')
      results.pdfExtraction = { success: true, hasContent: !!result.extractedContent }
    } else {
      console.error('❌ PDF extraction failed')
      results.pdfExtraction = { success: false }
    }
  } catch (error) {
    console.error('❌ PDF extraction error:', error.message)
    results.pdfExtraction = { success: false, error: error.message }
  }
  
  // Test 2: Upskill API (Analyze)
  results.upskillAnalyze = await testEnhancedAPI(
    '/api/upskill-enhanced',
    {
      resumeContent: testData.resume,
      targetRole: 'Senior Full Stack Developer',
      jobDescription: testData.jobDescription,
      action: 'analyze'
    },
    'Resume Analysis'
  )
  
  // Test 3: Cover Letter Generation
  results.coverLetter = await testEnhancedAPI(
    '/api/cover-letter-enhanced',
    {
      ...testData.coverLetterData,
      jobDescription: testData.jobDescription,
      resumeData: { summary: testData.resume }
    },
    'Cover Letter Generation'
  )
  
  // Test 4: Job Analysis
  results.jobAnalysis = await testEnhancedAPI(
    '/api/analyze-job-enhanced',
    {
      jobDescription: testData.jobDescription,
      resumeData: { content: testData.resume }
    },
    'Job Analysis with Resume'
  )
  
  // Test 5: ATS Optimization
  results.atsOptimizer = await testEnhancedAPI(
    '/api/ats-optimizer-enhanced',
    {
      resumeContent: testData.resume,
      jobDescription: testData.jobDescription,
      targetCompany: 'Tech Innovations Inc',
      userId: 'test-user-123'
    },
    'ATS Score Optimization'
  )
  
  // Summary
  console.log('\n' + '=' .repeat(50))
  console.log('📊 Test Summary:\n')
  
  let totalTests = 0
  let passedTests = 0
  let totalResponseTime = 0
  
  Object.entries(results).forEach(([test, result]) => {
    totalTests++
    if (result.success) {
      passedTests++
      if (result.responseTime) {
        totalResponseTime += result.responseTime
      }
    }
    
    console.log(`${result.success ? '✅' : '❌'} ${test}: ${result.success ? 'PASSED' : 'FAILED'}${result.responseTime ? ` (${result.responseTime}ms)` : ''}`)
  })
  
  console.log(`\n📈 Results: ${passedTests}/${totalTests} tests passed (${(passedTests/totalTests * 100).toFixed(1)}%)`)
  console.log(`⚡ Average response time: ${Math.round(totalResponseTime / passedTests)}ms`)
  
  // Check for performance improvements
  console.log('\n🔍 Performance Features Detected:')
  
  const hasCompression = Object.values(results).some(r => r.headers?.contentEncoding)
  const hasCaching = Object.values(results).some(r => r.headers?.cacheControl)
  
  console.log(`${hasCompression ? '✅' : '❌'} Response Compression`)
  console.log(`${hasCaching ? '✅' : '❌'} Cache Headers`)
  
  return results
}

// Test caching effectiveness
export async function testCachingEffectiveness() {
  console.log('\n🔄 Testing Cache Effectiveness\n')
  console.log('=' .repeat(50))
  
  const testPayload = {
    resumeContent: testData.resume,
    targetRole: 'Senior Developer',
    jobDescription: 'Test job description for caching',
    action: 'analyze'
  }
  
  // First request (cache miss)
  console.log('📤 First request (expecting cache miss)...')
  const firstStart = Date.now()
  const firstResponse = await enhancedFetch('/api/upskill-enhanced', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testPayload)
  })
  const firstTime = Date.now() - firstStart
  const firstResult = await firstResponse.json()
  
  console.log(`✅ First request completed in ${firstTime}ms`)
  
  // Second request (cache hit)
  console.log('\n📤 Second request (expecting cache hit)...')
  const secondStart = Date.now()
  const secondResponse = await enhancedFetch('/api/upskill-enhanced', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testPayload)
  })
  const secondTime = Date.now() - secondStart
  const secondResult = await secondResponse.json()
  
  console.log(`✅ Second request completed in ${secondTime}ms`)
  
  // Calculate improvement
  const improvement = ((firstTime - secondTime) / firstTime * 100).toFixed(1)
  const speedup = (firstTime / secondTime).toFixed(1)
  
  console.log('\n📊 Cache Performance:')
  console.log(`⏱️ First request: ${firstTime}ms`)
  console.log(`⚡ Cached request: ${secondTime}ms`)
  console.log(`📈 Improvement: ${improvement}% faster`)
  console.log(`🚀 Speedup: ${speedup}x`)
  
  return {
    firstTime,
    secondTime,
    improvement,
    speedup,
    cacheWorking: secondTime < firstTime * 0.5 // Cache should be at least 50% faster
  }
}

// Run tests if called directly
if (typeof window === 'undefined' && process.argv[1] === import.meta.url) {
  runAllAPITests()
    .then(() => testCachingEffectiveness())
    .catch(console.error)
}

export default { runAllAPITests, testCachingEffectiveness }