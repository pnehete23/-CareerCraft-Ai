// Test script to verify core functionality
const { LaTeXResumeGenerator } = require('./src/lib/pdf-generator.js');

// Test data
const testResumeData = {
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
};

console.log('Testing PDF Generator...');
try {
  const generator = new LaTeXResumeGenerator();
  const latexCode = generator.generateLatexCode(testResumeData);
  console.log('✅ PDF Generator working correctly');
  console.log('LaTeX code length:', latexCode.length);
} catch (error) {
  console.error('❌ PDF Generator error:', error.message);
}

console.log('Core functionality test complete');
