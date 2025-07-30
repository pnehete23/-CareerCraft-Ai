import { forwardRef } from 'react'
import { clsx } from 'clsx'

const Input = forwardRef(({ 
  className, 
  type = 'text', 
  label, 
  error, 
  required = false,
  ...props 
}, ref) => {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        className={clsx(
          'input-field',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
          className
        )}
        ref={ref}
        {...props}
      />
      {error && (
        <p className="form-error">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input