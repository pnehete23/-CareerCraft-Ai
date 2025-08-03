// Simple API test script
const fs = require('fs')

async function testAPI() {
  console.log('🧪 Testing API endpoints...')
  
  // Test 1: Check if analyze-resume endpoint exists
  try {
    const response = await fetch('http://localhost:3000/api/analyze-resume', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ test: true })
    })
    
    console.log('✅ analyze-resume endpoint responds:', response.status)
  } catch (error) {
    console.log('❌ analyze-resume endpoint error:', error.message)
  }
  
  // Test 2: Check if comprehensive-enhance endpoint exists
  try {
    const response = await fetch('http://localhost:3000/api/comprehensive-enhance', {
      method: 'GET'
    })
    
    const data = await response.json()
    console.log('✅ comprehensive-enhance endpoint responds:', response.status)
    console.log('📋 Available features:', data.features)
  } catch (error) {
    console.log('❌ comprehensive-enhance endpoint error:', error.message)
  }
  
  // Test 3: Test with actual file upload
  try {
    const sampleText = `
John Doe
Software Engineer
john.doe@email.com | +91-9876543210 | Bangalore, India

EXPERIENCE
Software Engineer - TechCorp India
2021 - Present
- Developed web applications using React and Node.js
- Improved application performance by 25%

SKILLS
JavaScript, React, Node.js, Python, SQL
    `
    
    const formData = new FormData()
    formData.append('resume', new Blob([sampleText], { type: 'text/plain' }), 'test-resume.txt')
    formData.append('jobDescription', 'We are looking for a Software Engineer with React and Node.js experience.')
    
    console.log('📤 Testing file upload to analyze-resume...')
    
    const response = await fetch('http://localhost:3000/api/analyze-resume', {
      method: 'POST',
      body: formData
    })
    
    if (response.ok) {
      const result = await response.json()
      console.log('✅ File upload test successful!')
      console.log('📊 Analysis score:', result.overallScore || 'N/A')
    } else {
      const error = await response.text()
      console.log('❌ File upload test failed:', response.status, error)
    }
  } catch (error) {
    console.log('❌ File upload test error:', error.message)
  }
}

// Run test
testAPI()
  .then(() => {
    console.log('🎉 API test completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 API test failed:', error)
    process.exit(1)
  }) 