'use client'

import { useState } from 'react'
import LaTeXResumeGenerator from '../../components/LaTeXResumeGenerator'

export default function ResumeBuilder() {
  const [isOpen, setIsOpen] = useState(true)
  
  const handleClose = () => {
    setIsOpen(false)
    // Could redirect to home page if needed
    window.location.href = '/'
  }

  return <LaTeXResumeGenerator isOpen={isOpen} onClose={handleClose} />
}