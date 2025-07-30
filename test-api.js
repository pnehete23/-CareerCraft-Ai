// Test API endpoint
const testData = {
  resumeData: {
    personal: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+91 9876543210',
      location: 'Mumbai, India',
      linkedin: 'linkedin.com/in/johndoe',
      github: 'github.com/johndoe'
    },
    summary: 'Experienced software developer with 5 years in web development.',
    education: [{
      degree: 'B.Tech Computer Science',
      institution: 'IIT Mumbai',
      year: '2019',
      gpa: '8.5'
    }],
    experience: [{
      title: 'Software Engineer',
      company: 'Tech Corp',
      duration: '2020-2023',
      location: 'Mumbai',
      responsibilities: ['Developed web applications', 'Led team of 3 developers']
    }],
    skills: ['JavaScript', 'React', 'Node.js', 'Python'],
    projects: [{
      name: 'E-commerce Platform',
      description: 'Built full-stack e-commerce solution',
      technologies: ['React', 'Node.js', 'MongoDB'],
      link: 'github.com/johndoe/ecommerce'
    }],
    achievements: ['Employee of the month', 'Led successful product launch']
  },
  template: 'classic'
};

fetch('http://localhost:3000/api/generate-pdf', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testData)
})
.then(response => response.json())
.then(data => {
  console.log('✅ API Response:', data);
  if (data.latexCode) {
    console.log('✅ LaTeX generation successful');
    console.log('LaTeX code length:', data.latexCode.length);
  }
})
.catch(error => {
  console.error('❌ API Error:', error);
});
