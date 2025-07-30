import { forwardRef } from 'react'
import { clsx } from 'clsx'

const Select = forwardRef(({ 
  className, 
  label, 
  error, 
  required = false,
  options = [],
  placeholder = 'Select an option',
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
      <select
        className={clsx(
          'input-field',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
          className
        )}
        ref={ref}
        {...filteredProps}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="form-error">{error}</p>
      )}
    </div>
  )
})

Select.displayName = 'Select'
export default Select