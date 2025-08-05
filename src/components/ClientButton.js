'use client'

import Button from '@/ui/Button'

// Client-side wrapper for Button to ensure it's always rendered on client
export default function ClientButton(props) {
  return <Button {...props} />
}