export class ApiResponse {
  static success(data, metadata = {}) {
    return {
      success: true,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        ...metadata
      }
    }
  }

  static error(message, code = 'ERROR', status = 400) {
    return {
      success: false,
      error: {
        message,
        code,
        timestamp: new Date().toISOString()
      },
      status
    }
  }

  static validationError(errors) {
    return {
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors,
        timestamp: new Date().toISOString()
      },
      status: 400
    }
  }

  static rateLimitError(remainingRequests, resetTime) {
    return {
      success: false,
      error: {
        message: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        details: {
          remainingRequests,
          resetTime
        },
        timestamp: new Date().toISOString()
      },
      status: 429
    }
  }

  static authenticationError(message = 'Authentication required') {
    return {
      success: false,
      error: {
        message,
        code: 'AUTHENTICATION_ERROR',
        timestamp: new Date().toISOString()
      },
      status: 401
    }
  }

  static permissionError(message = 'Insufficient permissions') {
    return {
      success: false,
      error: {
        message,
        code: 'PERMISSION_ERROR',
        timestamp: new Date().toISOString()
      },
      status: 403
    }
  }

  static notFoundError(resource = 'Resource') {
    return {
      success: false,
      error: {
        message: `${resource} not found`,
        code: 'NOT_FOUND',
        timestamp: new Date().toISOString()
      },
      status: 404
    }
  }

  static serverError(message = 'Internal server error') {
    return {
      success: false,
      error: {
        message,
        code: 'SERVER_ERROR',
        timestamp: new Date().toISOString()
      },
      status: 500
    }
  }
}

// Helper function to send standardized responses
export const sendResponse = (response, data, status = 200) => {
  return response.json(data, { status })
}

// Helper function to send error responses
export const sendErrorResponse = (response, error, status = 400) => {
  const errorResponse = ApiResponse.error(error.message || error, error.code, status)
  return response.json(errorResponse, { status })
} 