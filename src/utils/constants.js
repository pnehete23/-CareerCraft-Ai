export const APP_CONFIG = {
  name: 'ResumeCraft India',
  description: 'AI-powered resume builder for Indian job market',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://resumecraft.in',
  email: 'support@resumecraft.in',
  phone: '+91 98765 43210',
  address: 'Bangalore, Karnataka, India'
}

export const PRICING = {
  BASIC: 299,
  PREMIUM: 999,
  COVER_LETTER: 99,
  LINKEDIN: 199,
  INTERVIEW_PREP: 299
}

export const JOB_TYPES = {
  SOFTWARE_ENGINEER: 'software-engineer',
  DATA_SCIENTIST: 'data-scientist',
  BUSINESS_ANALYST: 'business-analyst',
  GOVERNMENT: 'government',
  BANKING: 'banking',
  MARKETING: 'marketing',
  HR: 'hr',
  SALES: 'sales'
}

export const INDIAN_COMPANIES = [
  'TCS', 'Infosys', 'Wipro', 'HCL', 'Cognizant', 'Tech Mahindra',
  'Accenture', 'Capgemini', 'IBM', 'Mindtree', 'LTI', 'Mphasis',
  'HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra',
  'Reliance', 'Tata Group', 'Aditya Birla', 'Mahindra', 'Bajaj',
  'Flipkart', 'Amazon India', 'Paytm', 'Ola', 'Zomato', 'Swiggy'
]

export const INDIAN_CITIES = [
  'Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune',
  'Kolkata', 'Ahmedabad', 'Gurgaon', 'Noida', 'Kochi', 'Indore',
  'Bhopal', 'Chandigarh', 'Jaipur', 'Lucknow', 'Nagpur', 'Surat'
]

export const EDUCATION_LEVELS = [
  'High School (10th)',
  'Senior Secondary (12th)',
  'Diploma',
  'B.Tech/B.E.',
  'BCA',
  'B.Sc',
  'B.Com',
  'BA',
  'M.Tech/M.E.',
  'MCA',
  'MBA',
  'M.Sc',
  'M.Com',
  'MA',
  'PhD'
]

export const TECHNICAL_SKILLS = {
  PROGRAMMING: [
    'Java', 'Python', 'JavaScript', 'C++', 'C#', 'PHP', 'Ruby', 'Go',
    'Kotlin', 'Swift', 'Dart', 'TypeScript', 'R', 'MATLAB', 'Scala'
  ],
  WEB_DEVELOPMENT: [
    'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Django',
    'Flask', 'Spring Boot', 'Laravel', 'CodeIgniter', 'ASP.NET'
  ],
  DATABASES: [
    'MySQL', 'PostgreSQL', 'MongoDB', 'Oracle', 'SQL Server', 
    'Redis', 'Cassandra', 'DynamoDB', 'Firebase', 'SQLite'
  ],
  CLOUD_PLATFORMS: [
    'AWS', 'Azure', 'Google Cloud', 'IBM Cloud', 'Oracle Cloud',
    'DigitalOcean', 'Heroku', 'Vercel', 'Netlify'
  ],
  TOOLS: [
    'Git', 'Docker', 'Kubernetes', 'Jenkins', 'JIRA', 'Confluence',
    'Postman', 'VS Code', 'IntelliJ', 'Eclipse', 'Android Studio'
  ]
}

export const SOFT_SKILLS = [
  'Communication', 'Leadership', 'Teamwork', 'Problem Solving',
  'Critical Thinking', 'Time Management', 'Adaptability', 'Creativity',
  'Decision Making', 'Conflict Resolution', 'Presentation', 'Negotiation'
]

export const RESUME_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Professional',
    category: 'IT',
    preview: '/templates/modern.png',
    isPremium: false
  },
  {
    id: 'classic',
    name: 'Classic Corporate',
    category: 'Banking',
    preview: '/templates/classic.png',
    isPremium: false
  },
  {
    id: 'creative',
    name: 'Creative Design',
    category: 'Marketing',
    preview: '/templates/creative.png',
    isPremium: true
  },
  {
    id: 'government',
    name: 'Government Standard',
    category: 'Government',
    preview: '/templates/government.png',
    isPremium: false
  },
  {
    id: 'startup',
    name: 'Startup Friendly',
    category: 'Startup',
    preview: '/templates/startup.png',
    isPremium: true
  }
]