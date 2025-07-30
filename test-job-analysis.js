// Test the Job Analysis API
const testJobDescription = `
We are looking for a Senior Full-Stack Developer with 4+ years of experience.

Requirements:
- Strong experience with React.js and Node.js
- Experience with cloud platforms (AWS preferred)
- Knowledge of microservices architecture
- Experience with Docker and Kubernetes
- Strong problem-solving and communication skills
- Experience with agile development methodologies

Responsibilities:
- Develop and maintain web applications
- Collaborate with cross-functional teams
- Implement CI/CD pipelines
- Optimize application performance
`

fetch('http://localhost:3000/api/analyze-job', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    jobDescription: testJobDescription,
    resumeData: {
      skills: {
        programming: 'JavaScript, Python',
        frameworks: 'React, Express.js'
      },
      experience: [
        {
          position: 'Software Developer',
          company: 'Tech Corp',
          description: 'Built web applications using React'
        }
      ]
    }
  })
})
.then(response => response.json())
.then(data => {
  console.log('✅ Job Analysis API Test Results:')
  console.log('Analysis:', data.analysis)
  console.log('Suggestions:', data.suggestions)
  console.log('Development Mode:', data.isDevelopmentMode)
})
.catch(error => {
  console.error('❌ API Error:', error)
})

console.log('Testing Job Analysis API...')
