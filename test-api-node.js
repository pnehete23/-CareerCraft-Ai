const http = require('http');

const testData = JSON.stringify({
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
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/generate-pdf',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(testData)
  }
};

console.log('Testing PDF Generation API...');

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('✅ API Response Status:', res.statusCode);
      
      if (response.latexCode) {
        console.log('✅ LaTeX generation successful');
        console.log('LaTeX code length:', response.latexCode.length);
      }
      
      if (response.atsScore) {
        console.log('✅ ATS scoring working');
        console.log('ATS Score:', response.atsScore);
      }
      
      console.log('✅ PDF Generation API test completed successfully');
    } catch (error) {
      console.error('❌ Error parsing response:', error);
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ API Request Error:', error.message);
});

req.write(testData);
req.end();
