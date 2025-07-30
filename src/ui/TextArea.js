import { forwardRef } from 'react'
import { clsx } from 'clsx'

const TextArea = forwardRef(({ 
  className, 
  label, 
  error, 
  required = false,
  rows = 3,
  ...props 
}, ref) => {
  // Filter out unwanted attributes added by browser extensions
  const filteredProps = Object.fromEntries(
    Object.entries(props).filter(([key]) => {
      const lowerKey = key.toLowerCase()
      return !lowerKey.includes('processed') && 
             !lowerKey.includes('fdprocessed') &&
             !key.startsWith('data-bitwarden') &&
             !key.startsWith('data-lastpass') &&
             !key.startsWith('data-1p') &&
             !key.startsWith('data-dashlane') &&
             key !== 'fdprocessedid' &&
             key !== 'data-form-type' &&
             key !== 'data-gtm-form-interact-field-id'
    })
  )

  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        rows={rows}
        className={clsx(
          'input-field resize-none',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
          className
        )}
        ref={ref}
        {...filteredProps}
      />
      {error && (
        <p className="form-error">{error}</p>
      )}
    </div>
  )
})

TextArea.displayName = 'TextArea'
export default TextArea
