// Test script for Comprehensive Resume Enhancer
const fs = require('fs')
const path = require('path')

async function testComprehensiveEnhancer() {
  console.log('🧪 Testing Comprehensive Resume Enhancer...')
  
  // Create a sample resume text
  const sampleResumeText = `
John Doe
Software Engineer
john.doe@email.com | +91-9876543210 | Bangalore, India

PROFESSIONAL SUMMARY
Experienced software engineer with 3 years of experience in web development.

EXPERIENCE
Software Engineer - TechCorp India
2021 - Present
- Developed web applications using React and Node.js
- Collaborated with cross-functional teams
- Improved application performance by 25%

EDUCATION
Bachelor of Technology in Computer Science
Indian Institute of Technology
2017 - 2021

SKILLS
JavaScript, React, Node.js, Python, SQL
  `

  // Create a sample job description
  const sampleJobDescription = `
We are looking for a Senior Software Engineer with expertise in React and Node.js development. 
The ideal candidate should have 3+ years of experience in full-stack development, 
strong problem-solving skills, and experience with cloud platforms like AWS.
Requirements include JavaScript, React, Node.js, Python, and database technologies.
  `

  // Create a test file
  const testFilePath = path.join(__dirname, 'test-resume.txt')
  fs.writeFileSync(testFilePath, sampleResumeText)

  try {
    // Test the API endpoint
    const formData = new FormData()
    formData.append('file', new Blob([sampleResumeText], { type: 'text/plain' }), 'test-resume.txt')
    formData.append('jobDescription', sampleJobDescription)
    formData.append('enhancements', JSON.stringify(['ats-optimization', 'content-enhancement', 'professional-summary', 'latex-template']))

    console.log('📤 Sending request to /api/comprehensive-enhance...')
    
    const response = await fetch('http://localhost:3000/api/comprehensive-enhance', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    
    console.log('✅ Test completed successfully!')
    console.log('📊 Analysis Results:')
    console.log('- ATS Score:', result.analysis?.atsScore)
    console.log('- Content Score:', result.analysis?.contentScore)
    console.log('- Overall Score:', result.analysis?.overallScore)
    console.log('- Processing Time:', result.processingTime + 'ms')
    
    console.log('🎯 Enhanced Data Structure:')
    console.log('- Personal Info:', result.enhancedData?.personalInfo ? '✓ Present' : '✗ Missing')
    console.log('- Professional Summary:', result.enhancedData?.professionalSummary ? '✓ Present' : '✗ Missing')
    console.log('- Experience:', result.enhancedData?.experience?.length || 0, 'entries')
    console.log('- Skills:', result.enhancedData?.skills ? '✓ Present' : '✗ Missing')
    
    console.log('📄 LaTeX Code:')
    console.log('- Length:', result.latexCode?.length || 0, 'characters')
    console.log('- Contains document class:', result.latexCode?.includes('\\documentclass') ? '✓ Yes' : '✗ No')
    console.log('- Contains sections:', result.latexCode?.includes('\\section') ? '✓ Yes' : '✗ No')
    
    // Save results to files for inspection
    fs.writeFileSync('test-analysis.json', JSON.stringify(result.analysis, null, 2))
    fs.writeFileSync('test-enhanced-data.json', JSON.stringify(result.enhancedData, null, 2))
    fs.writeFileSync('test-latex.tex', result.latexCode || '')
    
    console.log('💾 Results saved to:')
    console.log('- test-analysis.json')
    console.log('- test-enhanced-data.json')
    console.log('- test-latex.tex')
    
    return result
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
    throw error
  } finally {
    // Clean up test file
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath)
    }
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testComprehensiveEnhancer()
    .then(() => {
      console.log('🎉 All tests passed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Test failed:', error)
      process.exit(1)
    })
}

module.exports = { testComprehensiveEnhancer } 