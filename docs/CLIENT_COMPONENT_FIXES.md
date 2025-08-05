# Client Component Error Fixes

## Issues Found and Fixed

### 1. **Incorrect 'use client' Directive Placement**
- **Files Fixed**: 
  - `src/ui/TextArea.js`
  - `src/ui/Input.js`
- **Issue**: 'use client' directive was placed after imports
- **Fix**: Moved 'use client' to the very first line of the file

### 2. **Incorrect Import Paths**
- **File Fixed**: `src/lib/pdf-generator.js`
- **Issue**: Using absolute paths like `/components/ui/Button`
- **Fix**: Changed to relative paths like `../ui/Button`

### 3. **Server Component Using Client Features**
- **File Fixed**: `src/app/not-found.js`
- **Issue**: Server component using onClick handler
- **Fix**: Added 'use client' directive

### 4. **Toaster Component in Server Layout**
- **File Fixed**: `src/app/layout.js`
- **Issue**: Server component (layout) importing client-only Toaster
- **Fix**: Created `ToasterProvider` client component wrapper

## Prevention Guidelines

### Always Use 'use client' When:
1. Using React hooks (useState, useEffect, etc.)
2. Using event handlers (onClick, onChange, etc.)
3. Using browser-only APIs (window, document, etc.)
4. Using third-party client components

### 'use client' Placement Rules:
1. Must be the FIRST line in the file
2. Before any imports or other code
3. Use single quotes: `'use client'`

### Import Path Rules:
1. Use relative paths for local imports
2. Use @ alias for src directory imports
3. Never use absolute paths starting with /

## Verification Steps

1. Check all UI components have 'use client' at the top
2. Verify all interactive components are client components
3. Ensure server components don't use client features
4. Test the application for hydration errors

## Common Patterns

### Client Component Wrapper
```javascript
'use client'

import { SomeServerComponent } from './server-component'

export default function ClientWrapper({ children }) {
  const [state, setState] = useState()
  
  return (
    <div onClick={() => setState('clicked')}>
      {children}
    </div>
  )
}
```

### Server Component with Client Children
```javascript
// No 'use client' - this is a server component
import ClientButton from './ClientButton'

export default function ServerComponent() {
  return (
    <div>
      <h1>Server Rendered Title</h1>
      <ClientButton onClick={() => console.log('clicked')} />
    </div>
  )
}
```

## Testing

Run the development server and check for:
- No hydration errors
- No "Event handlers cannot be passed to Client Component props" errors
- Proper client-side interactivity

The application should now work without client/server component boundary errors.