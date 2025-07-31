import { forwardRef, useEffect, useRef } from 'react'
import { clsx } from 'clsx'

const Button = forwardRef(({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  children, 
  disabled,
  ...props 
}, ref) => {
  const buttonRef = useRef(null)
  
  // Use client-side effect to clean up browser-injected attributes
  useEffect(() => {
    if (typeof window !== 'undefined' && buttonRef.current) {
      const button = buttonRef.current
      
      // Remove any browser-injected attributes after hydration
      const attributesToRemove = []
      for (let i = 0; i < button.attributes.length; i++) {
        const attr = button.attributes[i]
        if (attr.name.includes('fdprocessed') || 
            attr.name.includes('autofill') || 
            attr.name.includes('_fd') ||
            attr.name.startsWith('data-fdprocessed')) {
          attributesToRemove.push(attr.name)
        }
      }
      
      attributesToRemove.forEach(attrName => {
        button.removeAttribute(attrName)
      })
    }
  }, [])
  
  // Filter out browser-added attributes that cause hydration issues
  const filteredProps = Object.fromEntries(
    Object.entries(props).filter(([key]) => {
      // Filter out all browser-injected attributes
      return !key.startsWith('fdprocessed') && 
             !key.startsWith('data-fdprocessed') &&
             !key.startsWith('_fd') &&
             !key.includes('processed') &&
             !key.includes('autofill')
    })
  )
  
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500 shadow-sm hover:shadow-md active:scale-95',
    secondary: 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 focus:ring-primary-500 shadow-sm hover:shadow-md active:scale-95',
    outline: 'bg-transparent hover:bg-primary-50 text-primary-600 border border-primary-600 focus:ring-primary-500 active:scale-95',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 focus:ring-gray-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 shadow-sm hover:shadow-md active:scale-95'
  }
  
  const sizes = {
    sm: 'px-3 py-2 text-sm rounded-md',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-6 py-3 text-base rounded-lg'
  }

  return (
    <button
      className={clsx(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
      ref={(node) => {
        buttonRef.current = node
        if (typeof ref === 'function') {
          ref(node)
        } else if (ref) {
          ref.current = node
        }
      }}
      disabled={disabled}
      suppressHydrationWarning={true}
      {...filteredProps}
    >
      {children}
    </button>
  )
})

Button.displayName = 'Button'
export default Button