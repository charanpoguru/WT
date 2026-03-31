# Validation & Error Handling Guide

## Overview

The Campus TC Approval System implements comprehensive input validation and standardized error handling to ensure data integrity and provide consistent API responses.

## Standardized API Response Format

All API responses follow a consistent format for success and error cases.

### Success Response Format

```json
{
  "success": true,
  "message": "Human-readable success message",
  "data": {
    "id": "123",
    "status": "pending"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "password",
      "message": "Password must contain uppercase letter"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Status Codes

| Status Code | Meaning | Use Case |
|-------------|---------|----------|
| 200 | OK | Successful GET, successful state retrieval |
| 201 | Created | Successful POST creating new resource |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | Authentication required or invalid token |
| 403 | Forbidden | User lacks permission for operation |
| 404 | Not Found | Requested resource doesn't exist |
| 409 | Conflict | Resource already exists (duplicate) |
| 500 | Server Error | Unexpected server error |

## Validation Service

The validation service provides 13+ validation functions and a schema-based validator.

### Location

```
backend/services/validationService.js
```

### Validation Functions

#### 1. `validateString(value, fieldName, minLength, maxLength)`

Validates string fields with length constraints.

```javascript
const { validateString } = require('./services/validationService');

// Valid
validateString('John Doe', 'fullName', 1, 100);

// Throws ValidationError if:
// - Value is empty
// - Length < minLength
// - Length > maxLength
// - Value is not a string
```

#### 2. `validateEmail(email, fieldName)`

Validates email addresses using RFC 5322 compliant regex.

```javascript
const { validateEmail } = require('./services/validationService');

// Valid
validateEmail('user@example.com', 'email');
validateEmail('john.doe+tag@company.co.uk', 'email');

// Invalid
validateEmail('notanemail', 'email');  // Missing @
validateEmail('missing@', 'email');    // Missing domain
```

#### 3. `validatePassword(password, fieldName)`

Validates password strength: requires uppercase, lowercase, and number.

```javascript
const { validatePassword } = require('./services/validationService');

// Valid
validatePassword('SecurePass123', 'password');

// Invalid
validatePassword('lowercase123', 'password');        // No uppercase
validatePassword('UPPERCASE123', 'password');        // No lowercase
validatePassword('NoNumbersHere', 'password');       // No number
validatePassword('short1', 'password');              // Too short
```

#### 4. `validateId(id, fieldName)`

Validates ID format: alphanumeric + underscore/hyphen.

```javascript
const { validateId } = require('./services/validationService');

// Valid
validateId('user_123', 'userId');
validateId('request-456', 'requestId');

// Invalid
validateId('user@123', 'userId');           // Contains @
validateId('item!456', 'itemId');           // Contains !
```

#### 5. `validateNumber(value, fieldName, min, max)`

Validates numeric values within range.

```javascript
const { validateNumber } = require('./services/validationService');

// Valid
validateNumber(50, 'age', 0, 120);

// Invalid
validateNumber(-5, 'age', 0, 120);          // Below minimum
validateNumber(150, 'age', 0, 120);         // Above maximum
validateNumber('fifty', 'age', 0, 120);     // Not a number
```

#### 6. `validateEnum(value, fieldName, allowedValues)`

Validates value is one of allowed options.

```javascript
const { validateEnum } = require('./services/validationService');

const statuses = ['pending', 'approved', 'rejected'];

// Valid
validateEnum('pending', 'status', statuses);

// Invalid
validateEnum('invalid', 'status', statuses);
validateEnum('PENDING', 'status', statuses);  // Case-sensitive
```

#### 7. `validateArray(array, fieldName, minLength)`

Validates array with minimum length check.

```javascript
const { validateArray } = require('./services/validationService');

// Valid
validateArray(['item1', 'item2'], 'items', 1);

// Invalid
validateArray(['item1'], 'items', 2);        // Too few items
validateArray('not an array', 'items', 0);   // Not an array
```

#### 8. `validateObject(obj, fieldName)`

Validates value is a plain object (not null, not array).

```javascript
const { validateObject } = require('./services/validationService');

// Valid
validateObject({ key: 'value' }, 'data');

// Invalid
validateObject(null, 'data');      // Null is not an object
validateObject(['item'], 'data');  // Array is not plain object
```

#### 9. `validateDate(dateString, fieldName)`

Validates ISO 8601 date format (YYYY-MM-DD).

```javascript
const { validateDate } = require('./services/validationService');

// Valid
validateDate('2024-01-15', 'date');

// Invalid
validateDate('15-01-2024', 'date');        // Wrong format
validateDate('2024-13-45', 'date');        // Invalid month/day
validateDate('2024/01/15', 'date');        // Wrong separator
```

#### 10. `validateRequired(value, fieldName)`

Validates value is not null or undefined.

```javascript
const { validateRequired } = require('./services/validationService');

// Valid
validateRequired('value', 'field');
validateRequired(0, 'field');                // 0 is valid

// Invalid
validateRequired(null, 'field');
validateRequired(undefined, 'field');
```

#### 11. `validateOptionalString(value, fieldName, maxLength)`

Validates optional string (can be null).

```javascript
const { validateOptionalString } = require('./services/validationService');

// Valid
validateOptionalString('hello', 'note', 10);
validateOptionalString(null, 'note', 10);   // Null allowed
validateOptionalString(undefined, 'note', 10);  // Undefined allowed

// Invalid
validateOptionalString('verylongstring', 'note', 5);  // Too long
```

#### 12. `validateRequestBody(body, requiredFields)`

Validates request body has all required fields.

```javascript
const { validateRequestBody } = require('./services/validationService');

const body = { username: 'john', email: 'john@example.com' };

// Valid
validateRequestBody(body, ['username', 'email']);

// Invalid
validateRequestBody(body, ['username', 'email', 'password']);  // Missing password
```

#### 13. `createValidator(schema)`

Creates a reusable schema-based validator.

```javascript
const { createValidator } = require('./services/validationService');

const schema = {
  username: {
    type: 'string',
    required: true,
    minLength: 3,
    maxLength: 20
  },
  email: {
    type: 'email',
    required: true
  },
  age: {
    type: 'number',
    required: false,
    min: 0,
    max: 120
  },
  role: {
    type: 'enum',
    required: true,
    values: ['student', 'faculty', 'admin']
  }
};

const validator = createValidator(schema);

// Valid
const data = validator({
  username: 'johndoe',
  email: 'john@example.com',
  role: 'student'
});

// Invalid - throws ValidationError with errors array
validator({
  username: 'ab',           // Too short
  email: 'invalid',         // Invalid email
  role: 'invalid'           // Not in enum
});
```

### Schema Configuration

Schema fields support the following options:

```javascript
{
  fieldName: {
    type: 'string' | 'email' | 'password' | 'id' | 'number' | 'enum' | 'array' | 'object' | 'date',
    required: boolean,                    // Default: true
    minLength: number,                    // For strings, arrays
    maxLength: number,                    // For strings, arrays
    min: number,                          // For numbers
    max: number,                          // For numbers
    values: [],                           // For enums
    default: any,                         // Default value
    custom: (value) => {                  // Custom validator
      if (!condition) throw new Error('message');
      return true;
    }
  }
}
```

## Custom Validation Example

```javascript
const schema = {
  password: {
    type: 'password',
    required: true,
    custom: (value) => {
      if (value.includes('123') || value.includes('password')) {
        throw new Error('Password contains blacklisted patterns');
      }
      return true;
    }
  },
  phoneNumber: {
    type: 'string',
    required: false,
    custom: (value) => {
      if (value && !/^\d{10}$/.test(value)) {
        throw new Error('Phone number must be 10 digits');
      }
      return true;
    }
  }
};

const validator = createValidator(schema);
const data = validator(req.body);  // Throws ValidationError on failure
```

## Error Handler Middleware

The error handler middleware automatically catches and formats all errors.

### Location

```
backend/middleware/errorHandler.js
```

### Features

- **Error Categorization**: Distinguishes between validation, authentication, authorization, and server errors
- **Consistent Response Format**: All errors return standardized format
- **Error Logging**: Logs error details for debugging
- **Database Error Translation**: Converts database errors to user-friendly messages
- **Async Error Handling**: Wraps async route handlers to catch errors

### Custom Error Classes

```javascript
const {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  BadRequestError
} = require('../middleware/errorHandler');
```

#### AppError

Base error class for application errors.

```javascript
throw new AppError('Something went wrong', 500);
```

#### ValidationError

Used for input validation errors.

```javascript
throw new ValidationError('Email is invalid', 'email');
```

#### NotFoundError

Used when resource doesn't exist.

```javascript
throw new NotFoundError('User');  // Returns 404
```

#### UnauthorizedError

Used for authentication failures.

```javascript
throw new UnauthorizedError('Invalid credentials');  // Returns 401
```

#### ForbiddenError

Used for authorization failures.

```javascript
throw new ForbiddenError('Admin access required');  // Returns 403
```

#### ConflictError

Used for duplicate resource errors.

```javascript
throw new ConflictError('Email already in use');  // Returns 409
```

#### BadRequestError

Used for malformed requests.

```javascript
throw new BadRequestError('Missing required fields');  // Returns 400
```

### Async Handler Wrapper

Wraps async route handlers to catch errors automatically.

```javascript
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await userService.getUser(req.params.id);
  if (!user) throw new NotFoundError('User');
  res.sendSuccess(user, 'User retrieved');
}));
```

## Response Formatter Middleware

Provides helper methods for standardized responses.

### Location

```
backend/utils/responseFormatter.js
```

### Available Helper Methods

#### `res.sendSuccess(data, message, statusCode)`

Sends successful response with 200 status (or custom status).

```javascript
router.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await userService.getUser(req.params.id);
  res.sendSuccess(user, 'User retrieved successfully');
}));
```

#### `res.sendCreated(data, message)`

Sends created response with 201 status.

```javascript
router.post('/users', asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.sendCreated(user, 'User created successfully');
}));
```

#### `res.sendError(message, statusCode, errors)`

Sends error response with custom status.

```javascript
res.sendError('Operation failed', 400, [
  { field: 'email', message: 'Email already in use' }
]);
```

#### `res.sendValidationError(errors)`

Sends validation error with 400 status.

```javascript
res.sendValidationError([
  { field: 'email', message: 'Invalid format' },
  { field: 'password', message: 'Too weak' }
]);
```

#### `res.sendNotFound(resource)`

Sends 404 not found response.

```javascript
if (!user) return res.sendNotFound('User');
```

#### `res.sendForbidden(message)`

Sends 403 forbidden response.

```javascript
if (req.user.role !== 'admin') {
  return res.sendForbidden('Admin access required');
}
```

#### `res.sendUnauthorized(message)`

Sends 401 unauthorized response.

```javascript
if (!req.user) {
  return res.sendUnauthorized('Authentication required');
}
```

#### `res.sendBadRequest(message, errors)`

Sends 400 bad request response.

```javascript
res.sendBadRequest('Invalid input', [
  { field: 'username', message: 'Too short' }
]);
```

## Using in Controllers

### Example: Using Validation + Response Formatters

```javascript
const { asyncHandler } = require('../middleware/errorHandler');
const { validateEmail, validatePassword, createValidator } = require('../services/validationService');

// Simple validation
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  validateEmail(email, 'email');
  validatePassword(password, 'password');
  
  const user = await userService.login(email, password);
  if (!user) return res.sendForbidden('Invalid credentials');
  
  res.sendSuccess({ token: user.token }, 'Login successful');
}));

// Schema-based validation
const createUserValidator = createValidator({
  username: {
    type: 'string',
    required: true,
    minLength: 3,
    maxLength: 50
  },
  email: {
    type: 'email',
    required: true
  },
  password: {
    type: 'password',
    required: true
  },
  role: {
    type: 'enum',
    required: true,
    values: ['student', 'faculty', 'admin']
  }
});

router.post('/users', asyncHandler(async (req, res) => {
  const validatedData = createUserValidator(req.body);
  const user = await userService.createUser(validatedData);
  res.sendCreated(user, 'User created successfully');
}));
```

## Testing Validation

Run the validation test suite:

```bash
node backend/test-validation.js
```

Output example:

```
============================================================
VALIDATION SERVICE TEST SUITE
============================================================

Testing validateString()
✓ validateString: valid string within bounds
✓ validateString: string too short (correctly thrown)
✓ validateString: string too long (correctly thrown)
✓ validateString: empty string rejected (correctly thrown)

...

============================================================
PASSED: 85 | FAILED: 0
============================================================

Success Rate: 100% (85/85)

✓ All validation tests passed!
```

## Workflow Controller Example

The workflow controller uses validation and standardized responses:

```javascript
const { asyncHandler } = require('../middleware/errorHandler');
const { validateEnum, validateId } = require('../services/validationService');

// Transition workflow
const transitionWorkflow = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { status, reason } = req.body;
  const { id: userId, role } = req.user;

  // Validate
  validateId(requestId, 'requestId');
  validateEnum(status, 'status', Object.values(WORKFLOW_STATUS));

  // Process
  const validation = await workflowService.validateTransition(requestId, status, role);
  if (!validation.valid) {
    return res.sendForbidden(validation.message);
  }

  const workflow = await workflowService.processTransition({
    requestId,
    newStatus: status,
    userRole: role,
    userId,
    reason
  });

  res.sendSuccess(workflow, `Request transitioned to ${status}`);
});
```

## Database Error Handling

Common database errors are automatically translated:

| Database Error | HTTP Status | Message |
|---|---|---|
| NULL constraint violation | 400 | Required field is missing |
| UNIQUE constraint violation | 409 | This resource already exists |
| FOREIGN KEY constraint violation | 400 | Invalid reference to related resource |
| Table doesn't exist | 500 | Database schema error |

## Best Practices

1. **Always validate input** - Use schema validators for consistency
2. **Use async handlers** - Wrap route handlers with `asyncHandler()`
3. **Use helper methods** - Call `res.sendSuccess()`, `res.sendError()`, etc.
4. **Throw custom errors** - Use appropriate error classes
5. **Provide field names** - Include field in validation errors for client clarity
6. **Log errors** - Error handler automatically logs for debugging
7. **Test validators** - Run validation test suite before deployment
8. **Keep schemas reusable** - Define schema once, reuse across controllers

## Troubleshooting

### "TypeError: res.sendSuccess is not a function"

**Cause**: Response formatter middleware not registered in server.js

**Solution**: Ensure this line is in server.js before route handlers:
```javascript
app.use(responseFormatterMiddleware);
```

### Validation errors not caught

**Cause**: Route handler not wrapped with `asyncHandler()`

**Solution**: Wrap async handlers:
```javascript
router.post('/path', asyncHandler(async (req, res) => {
  // Your code
}));
```

### Errors not returning 400 status

**Cause**: ValidationError not being caught by error handler

**Solution**: Validation errors must be thrown, not returned:
```javascript
// Wrong
if (!email) return res.status(400).json({...});

// Correct
validateEmail(req.body.email, 'email');  // Throws if invalid
```

## Migration Guide

To update existing controllers to use validation:

1. Add imports:
```javascript
const { asyncHandler } = require('../middleware/errorHandler');
const { createValidator } = require('../services/validationService');
```

2. Wrap async route handlers:
```javascript
router.get('/path', asyncHandler(async (req, res) => {
  // Replace try-catch with asyncHandler wrapper
}));
```

3. Define schema validators:
```javascript
const schema = { /* ... */ };
const validator = createValidator(schema);
```

4. Validate input:
```javascript
const validated = validator(req.body);
```

5. Use helper methods:
```javascript
res.sendSuccess(data, 'Success message');
res.sendError('Error message', 400);
```

6. Remove old try-catch:
```javascript
// Remove this entire try-catch block
// ErrorHandler middleware catches exceptions automatically
```
