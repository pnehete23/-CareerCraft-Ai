// Sample resume data for testing purposes
export const sampleResumeData = {
  personal: {
    name: 'Arjun Sharma',
    email: 'arjun.sharma@email.com',
    phone: '+91-9876543210',
    location: 'Mumbai, Maharashtra',
    linkedin: 'linkedin.com/in/arjunsharma',
    github: 'github.com/arjunsharma'
  },
  summary: 'Experienced Software Developer with 3+ years of expertise in full-stack web development using JavaScript, React, and Node.js. Proven track record of delivering scalable applications and working effectively in agile teams.',
  experience: [
    {
      position: 'Software Developer',
      company: 'TechCorp Solutions',
      location: 'Mumbai, India',
      startDate: '2022',
      endDate: 'Present',
      current: true,
      description: '• Developed and maintained 5+ web applications using React and Node.js\n• Improved application performance by 30% through code optimization\n• Collaborated with cross-functional teams to deliver features on time\n• Mentored 2 junior developers and conducted code reviews'
    },
    {
      position: 'Junior Developer',
      company: 'StartupHub',
      location: 'Pune, India',
      startDate: '2021',
      endDate: '2022',
      current: false,
      description: '• Built responsive web interfaces using HTML, CSS, and JavaScript\n• Integrated REST APIs and implemented user authentication\n• Participated in daily standups and sprint planning meetings\n• Fixed 50+ bugs and improved user experience'
    }
  ],
  education: [
    {
      degree: 'Bachelor of Technology',
      field: 'Computer Science Engineering',
      institution: 'Mumbai University',
      startDate: '2017',
      endDate: '2021',
      gpa: '8.2/10'
    }
  ],
  skills: {
    technical: ['JavaScript', 'React.js', 'Node.js', 'Python', 'MongoDB', 'PostgreSQL'],
    professional: ['Problem Solving', 'Team Collaboration', 'Agile Development', 'Code Review'],
    tools: ['Git', 'Docker', 'AWS', 'Jira', 'VS Code'],
    databases: ['MongoDB', 'PostgreSQL', 'Redis', 'MySQL']
  },
  projects: [
    {
      title: 'E-commerce Platform',
      description: 'Full-stack e-commerce application with user authentication, payment integration, and admin dashboard',
      technologies: ['React', 'Node.js', 'MongoDB', 'Stripe API'],
      startDate: '2023',
      endDate: '2023',
      url: 'https://github.com/arjun/ecommerce-platform'
    },
    {
      title: 'Task Management App',
      description: 'Collaborative task management application with real-time updates and team features',
      technologies: ['Vue.js', 'Express.js', 'Socket.io', 'PostgreSQL'],
      startDate: '2022',
      endDate: '2022',
      url: 'https://github.com/arjun/task-manager'
    }
  ],
  achievements: [
    'Employee of the Month - TechCorp Solutions (March 2023)',
    'Successfully delivered 10+ projects on time and within budget',
    'Increased team productivity by 25% through process improvements',
    'AWS Certified Developer Associate (2023)'
  ],
  template: 'modern'
}

// Function to load sample data for testing
export const loadSampleData = () => {
  try {
    localStorage.setItem('resumeData', JSON.stringify(sampleResumeData))
    return true
  } catch (error) {
    console.error('Failed to load sample data:', error)
    return false
  }
}

// Function to check if resume data exists
export const hasResumeData = () => {
  try {
    const data = localStorage.getItem('resumeData')
    return data && JSON.parse(data)
  } catch {
    return false
  }
}
