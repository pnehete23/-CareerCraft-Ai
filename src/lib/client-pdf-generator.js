// Client-side HTML to PDF generator for browsers
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export class ClientHTMLToPDFGenerator {
  constructor() {
    this.templates = {
      'ats-optimized': this.getATSTemplate(),
      'creative': this.getCreativeTemplate(),
      'executive': this.getExecutiveTemplate(),
      'minimal': this.getMinimalTemplate()
    }
  }

  // Generate PDF that matches the web preview exactly
  async generatePDF(resumeData, templateId = 'ats-optimized') {
    try {
      // Create a temporary HTML element with the resume content
      const resumeHTML = this.generateResumeHTML(resumeData, templateId)
      
      // Create temporary container
      const container = document.createElement('div')
      container.innerHTML = resumeHTML
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.top = '0'
      container.style.width = '210mm' // A4 width
      container.style.backgroundColor = 'white'
      container.style.zIndex = '-1000'
      document.body.appendChild(container)

      // Wait for fonts to load
      await document.fonts.ready

      // Generate canvas from HTML with better quality settings
      const canvas = await html2canvas(container, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123, // A4 height in pixels at 96 DPI
        scrollX: 0,
        scrollY: 0,
        windowWidth: 794,
        windowHeight: 1123,
        ignoreElements: (element) => {
          // Ignore any elements that might cause issues
          return element.tagName === 'SCRIPT' || element.tagName === 'NOSCRIPT'
        }
      })

      // Remove temporary container
      document.body.removeChild(container)

      // Create PDF with better settings
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgData = canvas.toDataURL('image/png', 1.0) // Maximum quality
      
      // Calculate dimensions to fit A4 properly
      const pdfWidth = 210 // A4 width in mm
      const pdfHeight = 297 // A4 height in mm
      const canvasAspectRatio = canvas.width / canvas.height
      const pdfAspectRatio = pdfWidth / pdfHeight
      
      let imgWidth, imgHeight
      if (canvasAspectRatio > pdfAspectRatio) {
        imgWidth = pdfWidth
        imgHeight = pdfWidth / canvasAspectRatio
      } else {
        imgWidth = pdfHeight * canvasAspectRatio
        imgHeight = pdfHeight
      }
      
      // Center the image on the page
      const xOffset = (pdfWidth - imgWidth) / 2
      const yOffset = (pdfHeight - imgHeight) / 2
      
      // Add image to PDF
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, imgWidth, imgHeight)
      
      return pdf.output('blob')
    } catch (error) {
      console.error('Client PDF generation error:', error)
      throw error
    }
  }

  generateResumeHTML(resumeData, templateId) {
    const style = this.getTemplateStyle(templateId)
    
    return `
      <div style="${style.container}">
        ${this.generateHeader(resumeData, style)}
        ${this.generateSummary(resumeData, style)}
        ${this.generateExperience(resumeData, style)}
        ${this.generateEducation(resumeData, style)}
        ${this.generateSkills(resumeData, style)}
        ${this.generateProjects(resumeData, style)}
        ${this.generateAchievements(resumeData, style)}
      </div>
    `
  }

  getTemplateStyle(templateId) {
    const styles = {
      'ats-optimized': {
        container: 'font-family: Arial, sans-serif; padding: 40px; line-height: 1.4; color: #1e293b; background: white; max-width: 794px; font-size: 14px;',
        header: 'text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px;',
        name: 'font-size: 28px; font-weight: bold; margin-bottom: 8px; color: #1e293b;',
        title: 'font-size: 16px; color: #64748b; margin-bottom: 12px;',
        contact: 'font-size: 14px; color: #64748b;',
        sectionTitle: 'font-size: 18px; font-weight: bold; color: #1e293b; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin: 25px 0 15px 0;',
        content: 'margin-bottom: 20px;'
      },
      'creative': {
        container: 'font-family: Georgia, serif; padding: 40px; line-height: 1.5; color: #374151; background: linear-gradient(135deg, #fef9e7 0%, #f8f4e6 100%); max-width: 794px; font-size: 14px;',
        header: 'text-align: center; border-bottom: 3px solid #7c3aed; padding-bottom: 20px; margin-bottom: 30px; background: rgba(255,255,255,0.8); border-radius: 10px; padding: 25px;',
        name: 'font-size: 30px; font-weight: bold; margin-bottom: 8px; color: #7c3aed; text-shadow: 1px 1px 2px rgba(0,0,0,0.1);',
        title: 'font-size: 18px; color: #8b4513; margin-bottom: 12px; font-style: italic;',
        contact: 'font-size: 14px; color: #6b7280;',
        sectionTitle: 'font-size: 20px; font-weight: bold; color: #7c3aed; border-bottom: 2px solid #7c3aed; padding-bottom: 4px; margin: 25px 0 15px 0; text-transform: uppercase; letter-spacing: 1px;',
        content: 'margin-bottom: 20px; background: rgba(255,255,255,0.6); padding: 15px; border-radius: 8px; border-left: 4px solid #7c3aed;'
      },
      'executive': {
        container: 'font-family: Times, serif; padding: 40px; line-height: 1.4; color: #000000; background: white; max-width: 794px; font-size: 14px;',
        header: 'text-align: center; border-bottom: 3px solid #000000; padding-bottom: 20px; margin-bottom: 30px;',
        name: 'font-size: 32px; font-weight: bold; margin-bottom: 8px; color: #000000; letter-spacing: 2px;',
        title: 'font-size: 18px; color: #374151; margin-bottom: 12px; font-variant: small-caps;',
        contact: 'font-size: 14px; color: #374151;',
        sectionTitle: 'font-size: 20px; font-weight: bold; color: #000000; border-bottom: 2px solid #000000; padding-bottom: 4px; margin: 25px 0 15px 0; text-transform: uppercase; letter-spacing: 1px;',
        content: 'margin-bottom: 20px;'
      },
      'minimal': {
        container: 'font-family: system-ui, sans-serif; padding: 40px; line-height: 1.4; color: #374151; background: white; max-width: 794px; font-size: 14px;',
        header: 'text-align: left; border-bottom: 1px solid #d1d5db; padding-bottom: 20px; margin-bottom: 30px;',
        name: 'font-size: 26px; font-weight: 300; margin-bottom: 8px; color: #374151; letter-spacing: 1px;',
        title: 'font-size: 16px; color: #6b7280; margin-bottom: 12px; font-weight: 300;',
        contact: 'font-size: 14px; color: #6b7280;',
        sectionTitle: 'font-size: 16px; font-weight: 500; color: #374151; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin: 25px 0 15px 0; text-transform: uppercase; letter-spacing: 0.5px;',
        content: 'margin-bottom: 20px;'
      }
    }
    return styles[templateId] || styles['ats-optimized']
  }

  generateHeader(resumeData, style) {
    const personal = resumeData.personal || {}
    return `
      <div style="${style.header}">
        <h1 style="${style.name}">${personal.name || 'Your Name'}</h1>
        <div style="${style.contact}">
          ${personal.phone ? `📞 ${personal.phone}` : ''}
          ${personal.email ? `${personal.phone ? ' • ' : ''}✉️ ${personal.email}` : ''}
          ${personal.location ? `${(personal.phone || personal.email) ? ' • ' : ''}📍 ${personal.location}` : ''}
        </div>
        ${(personal.linkedin || personal.github) ? `
          <div style="${style.contact}; margin-top: 8px;">
            ${personal.linkedin ? '🔗 LinkedIn' : ''}
            ${personal.github ? `${personal.linkedin ? ' • ' : ''}💻 GitHub` : ''}
          </div>
        ` : ''}
      </div>
    `
  }

  generateSummary(resumeData, style) {
    const summary = resumeData.personal?.summary
    if (!summary) return ''
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">PROFESSIONAL SUMMARY</h2>
        <p style="margin: 0; text-align: justify;">${summary}</p>
      </div>
    `
  }

  generateExperience(resumeData, style) {
    const experiences = resumeData.experience
    if (!experiences || experiences.length === 0) return ''
    
    const experienceHTML = experiences.map(exp => `
      <div style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
          <div style="flex: 1;">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0; color: #1e293b;">${exp.position || 'Position'}</h3>
            <p style="margin: 0; font-weight: 500; color: #374151;">${exp.company || 'Company'}${exp.location ? ` • ${exp.location}` : ''}</p>
          </div>
          <div style="text-align: right; font-size: 14px; color: #6b7280; min-width: 120px;">
            ${this.formatDate(exp.startDate)} - ${exp.current ? 'Present' : this.formatDate(exp.endDate)}
          </div>
        </div>
        ${exp.description ? `
          <ul style="margin: 8px 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(exp.description).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        ` : ''}
      </div>
    `).join('')
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">PROFESSIONAL EXPERIENCE</h2>
        ${experienceHTML}
      </div>
    `
  }

  generateEducation(resumeData, style) {
    const education = resumeData.education
    if (!education || education.length === 0) return ''
    
    const educationHTML = education.map(edu => `
      <div style="margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: start;">
          <div style="flex: 1;">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0; color: #1e293b;">
              ${edu.degree || 'Degree'}${edu.field ? ` in ${edu.field}` : ''}
            </h3>
            <p style="margin: 0; color: #374151;">${edu.institution || 'Institution'}${edu.location ? ` • ${edu.location}` : ''}</p>
            ${edu.gpa ? `<p style="margin: 0; font-size: 14px; color: #6b7280;">GPA: ${edu.gpa}</p>` : ''}
          </div>
          <div style="text-align: right; font-size: 14px; color: #6b7280; min-width: 120px;">
            ${this.formatDate(edu.startDate)} - ${this.formatDate(edu.endDate)}
          </div>
        </div>
        ${edu.achievements ? `
          <ul style="margin: 8px 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(edu.achievements).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        ` : ''}
      </div>
    `).join('')
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">EDUCATION</h2>
        ${educationHTML}
      </div>
    `
  }

  generateSkills(resumeData, style) {
    const skills = resumeData.skills
    if (!skills || !Object.values(skills).some(skill => skill)) return ''
    
    const skillsHTML = Object.entries(skills)
      .filter(([key, value]) => value)
      .map(([category, skillList]) => {
        const categoryName = this.formatSkillCategory(category)
        return `
          <div style="margin-bottom: 8px;">
            <span style="font-weight: bold; color: #1e293b;">${categoryName}: </span>
            <span style="color: #374151;">${skillList}</span>
          </div>
        `
      }).join('')
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">TECHNICAL SKILLS</h2>
        ${skillsHTML}
      </div>
    `
  }

  generateProjects(resumeData, style) {
    const projects = resumeData.projects
    if (!projects || projects.length === 0) return ''
    
    const projectsHTML = projects.map(project => `
      <div style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
          <div style="flex: 1;">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0; color: #1e293b;">${project.name || 'Project'}</h3>
            ${project.technologies ? `
              <p style="margin: 0; font-size: 14px; font-style: italic; color: #6b7280;">
                Technologies: ${project.technologies}
              </p>
            ` : ''}
          </div>
          <div style="text-align: right; font-size: 14px; color: #6b7280; min-width: 120px;">
            ${project.duration || ''}
          </div>
        </div>
        ${project.description ? `
          <ul style="margin: 8px 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(project.description).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        ` : ''}
        ${project.link ? `
          <p style="margin: 4px 0 0 20px; font-size: 14px; color: #3b82f6;">
            🔗 Project Link Available
          </p>
        ` : ''}
      </div>
    `).join('')
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">PROJECTS</h2>
        ${projectsHTML}
      </div>
    `
  }

  generateAchievements(resumeData, style) {
    const achievements = resumeData.achievements
    if (!achievements || !Object.values(achievements).some(achievement => achievement && typeof achievement === 'string')) return ''
    
    let achievementsHTML = ''
    
    if (achievements.awards && typeof achievements.awards === 'string') {
      achievementsHTML += `
        <div style="margin-bottom: 16px;">
          <h3 style="font-weight: bold; color: #1e293b; margin-bottom: 4px;">Awards & Honors</h3>
          <ul style="margin: 0 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(achievements.awards).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        </div>
      `
    }
    
    if (achievements.publications && typeof achievements.publications === 'string') {
      achievementsHTML += `
        <div style="margin-bottom: 16px;">
          <h3 style="font-weight: bold; color: #1e293b; margin-bottom: 4px;">Publications & Research</h3>
          <ul style="margin: 0 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(achievements.publications).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        </div>
      `
    }
    
    if (achievements.volunteer && typeof achievements.volunteer === 'string') {
      achievementsHTML += `
        <div style="margin-bottom: 16px;">
          <h3 style="font-weight: bold; color: #1e293b; margin-bottom: 4px;">Leadership & Volunteer Work</h3>
          <ul style="margin: 0 0 0 20px; padding: 0;">
            ${this.formatBulletPoints(achievements.volunteer).map(point => 
              `<li style="margin-bottom: 4px; color: #374151;">${point}</li>`
            ).join('')}
          </ul>
        </div>
      `
    }
    
    if (achievements.languages && typeof achievements.languages === 'string') {
      achievementsHTML += `
        <div style="margin-bottom: 8px;">
          <span style="font-weight: bold; color: #1e293b;">Languages: </span>
          <span style="color: #374151;">${achievements.languages}</span>
        </div>
      `
    }
    
    if (achievements.interests && typeof achievements.interests === 'string') {
      achievementsHTML += `
        <div style="margin-bottom: 8px;">
          <span style="font-weight: bold; color: #1e293b;">Interests: </span>
          <span style="color: #374151;">${achievements.interests}</span>
        </div>
      `
    }
    
    if (!achievementsHTML) return ''
    
    return `
      <div style="${style.content}">
        <h2 style="${style.sectionTitle}">ACHIEVEMENTS & ADDITIONAL INFORMATION</h2>
        ${achievementsHTML}
      </div>
    `
  }

  formatBulletPoints(text) {
    if (!text || typeof text !== 'string') return []
    return text.split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^[•\-\*]\s*/, '').trim())
      .filter(line => line)
  }

  formatDate(dateString) {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short' 
    })
  }

  formatSkillCategory(category) {
    const categoryMap = {
      programming: 'Programming Languages',
      frameworks: 'Frameworks & Libraries',
      databases: 'Databases',
      tools: 'Tools & Technologies',
      certifications: 'Certifications',
      soft: 'Soft Skills'
    }
    return categoryMap[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

  // Template-specific methods (keeping for compatibility)
  getATSTemplate() { return 'ats-optimized' }
  getCreativeTemplate() { return 'creative' }
  getExecutiveTemplate() { return 'executive' }
  getMinimalTemplate() { return 'minimal' }
}
