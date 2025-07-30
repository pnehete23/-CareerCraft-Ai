export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (date, format = 'short') => {
  const options = {
    short: { month: 'short', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
    full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
  }

  return new Intl.DateTimeFormat('en-IN', options[format]).format(new Date(date))
}

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

export const validatePhone = (phone) => {
  const regex = /^[+]?[\d\s\-\(\)]{10,}$/
  return regex.test(phone)
}

export const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
}

export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

export const capitalizeFirstLetter = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

export const generateRandomId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

export const parseResumeData = (formData) => {
  return {
    personal: {
      name: formData.name || '',
      email: formData.email || '',
      phone: formData.phone || '',
      location: formData.location || '',
      linkedin: formData.linkedin || '',
      github: formData.github || ''
    },
    summary: formData.summary || '',
    experience: formData.experience || [],
    education: formData.education || [],
    skills: Array.isArray(formData.skills) ? formData.skills : 
            (formData.skills ? formData.skills.split(',').map(s => s.trim()) : []),
    projects: formData.projects || [],
    achievements: formData.achievements || [],
    certifications: formData.certifications || [],
    template: formData.template || 'modern',
    jobType: formData.jobType || 'software-engineer'
  }
}

export const calculateATSScore = (resumeData) => {
  let score = 0
  const maxScore = 100

  // Contact information (20 points)
  if (resumeData.personal?.name) score += 5
  if (resumeData.personal?.email) score += 5
  if (resumeData.personal?.phone) score += 5
  if (resumeData.personal?.location) score += 5

  // Summary (15 points)
  if (resumeData.summary && resumeData.summary.length > 50) score += 15

  // Experience (25 points)
  if (resumeData.experience && resumeData.experience.length > 0) {
    score += Math.min(resumeData.experience.length * 8, 25)
  }

  // Education (15 points)
  if (resumeData.education && resumeData.education.length > 0) score += 15

  // Skills (20 points)
  if (resumeData.skills && resumeData.skills.length > 0) {
    score += Math.min(resumeData.skills.length * 2, 20)
  }

  // Projects (5 points)
  if (resumeData.projects && resumeData.projects.length > 0) score += 5

  return Math.min(score, maxScore)
}

export const extractKeywords = (text) => {
  if (!text) return []
  
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should']
  
  return text
    .toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.includes(word))
    .filter((word, index, arr) => arr.indexOf(word) === index) // Remove duplicates
    .slice(0, 20) // Take top 20 keywords
}

export const generateFileName = (name, type = 'resume') => {
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, '_')
  const timestamp = new Date().toISOString().split('T')[0]
  return `${cleanName}_${type}_${timestamp}.pdf`
}

export const isValidIndianPincode = (pincode) => {
  const regex = /^[1-9][0-9]{5}$/
  return regex.test(pincode)
}

export const formatIndianPhone = (phone) => {
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '')
  
  // Add +91 if not present and number is 10 digits
  if (cleaned.length === 10) {
    return `+91 ${cleaned.substring(0, 5)} ${cleaned.substring(5)}`
  }
  
  // Format if already has country code
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned.substring(0, 2)} ${cleaned.substring(2, 7)} ${cleaned.substring(7)}`
  }
  
  return phone // Return original if can't format
}