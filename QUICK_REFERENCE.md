# QUICK REFERENCE GUIDE: Validation & Error Handling

## 🚀 Quick Start (30 seconds)

```javascript
// 1. Import
const { asyncHandler } = require('../middleware/errorHandler');
const { createValidator } = require('../services/validationService');

// 2. Define schema
const validator = createValidator({
  email: { type: 'email', required: true },
  status: { type: 'enum', required: true, values: ['active', 'inactive'] }
});

// 3. Use in route
router.post('/path', asyncHandler(async (req, res) => {
  const data = validator(req.body);           // Validates or throws
  const result = await service.process(data);
  res.sendSuccess(result, 'Success!');
}));
```

## 📝 Validation Functions

### String
```javascript
validateString('John', 'name', 1, 50)  // length 1-50
```

### Email
```javascript
validateEmail('user@example.com', 'email')
```

### Password
```javascript
validatePassword('Test123', 'password')  // Must have: uppercase, lowercase, number
```

### ID
```javascript
validateId('user-123', 'userId')  // Alphanumeric + underscore/hyphen
```

### Number
```javascript
validateNumber(50, 'age', 0, 120)  // min: 0, max: 120
```

### Enum
```javascript
validateEnum('pending', 'status', ['pending', 'approved', 'rejected'])
```

### Array
```javascript
validateArray(['a', 'b'], 'items', 1)  // min 1 item
```

### Date
```javascript
validateDate('2024-01-15', 'date')  // ISO format
```

## 🛠️ Response Helpers

### Success
```javascript
res.sendSuccess(data, 'Operation successful')      // 200
res.sendCreated(data, 'Resource created')          // 201
```

### Error
```javascript
res.sendError('Message', 400)                      // Custom status
res.sendValidationError([{field, message}])        // 400
res.sendNotFound('User')                           // 404
res.sendForbidden('Access denied')                 // 403
res.sendUnauthorized('Auth required')              // 401
res.sendBadRequest('Invalid', [{field, message}])  // 400
```

## 🔥 Error Classes

```javascript
// Throw in your code
throw new ValidationError('Invalid email', 'email')    // 400
throw new NotFoundError('User')                        // 404
throw new UnauthorizedError('Token invalid')           // 401
throw new ForbiddenError('Admin only')                 // 403
throw new ConflictError('Already exists')             // 409
throw new BadRequestError('Missing field')            // 400
```

## 📋 Schema Format

```javascript
const schema = {
  fieldName: {
    type: 'string',              // 'string', 'email', 'password', 'id', 
                                 // 'number', 'enum', 'array', 'object', 'date'
    required: true,              // true or false (default: true)
    minLength: 3,                // For strings, arrays
    maxLength: 50,               // For strings, arrays
    min: 0,                       // For numbers
    max: 100,                     // For numbers
    values: ['a', 'b'],          // For enums
    custom: (val) => {           // Optional custom validator
      if (!condition) throw new Error('message');
      return true;
    }
  }
};

const validator = createValidator(schema);
const validated = validator(req.body);  // Throws ValidationError if invalid
```

## 📊 Response Formats

### 200 Success
```json
{
  "success": true,
  "message": "Success message",
  "data": { "id": "123" },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 400 Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid format" }
  ],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 🧪 Testing

### Run Validation Tests
```bash
cd backend
node test-validation.js
```

### Run Integration Tests
```bash
npm start                    # Terminal 1
node test-integration.js     # Terminal 2
```

## 📚 Documentation Files

| File | Purpose | Read Time |
|------|---------|-----------|
| VALIDATION_ERROR_HANDLING.md | Complete reference guide | 15 min |
| STEP_6_COMPLETION.md | Implementation details | 10 min |
| PROJECT_STATUS.md | Full project overview | 12 min |
| STEP_6_SUMMARY.md | Summary with examples | 8 min |

## 🔗 Key Files

| File | Purpose |
|------|---------|
| backend/services/validationService.js | Validation functions |
| backend/middleware/errorHandler.js | Error handling |
| backend/utils/responseFormatter.js | Response formatting |
| backend/test-validation.js | Validation tests |
| backend/test-integration.js | Integration tests |

## ✅ Common Tasks

### Validate Single Field
```javascript
validateString(req.body.name, 'name', 1, 50);
validateEmail(req.body.email, 'email');
```

### Validate Multiple Fields
```javascript
const validator = createValidator({
  name: { type: 'string', required: true, minLength: 1 },
  email: { type: 'email', required: true }
});
const data = validator(req.body);
```

### Send Success Response
```javascript
res.sendSuccess({ id: '123' }, 'Operation successful');
```

### Send Error Response
```javascript
res.sendError('Operation failed', 400);
```

### Handle Not Found
```javascript
const user = await getUser(id);
if (!user) return res.sendNotFound('User');
```

### Throw Custom Error
```javascript
if (req.user.role !== 'admin') {
  throw new ForbiddenError('Admin access required');
}
```

## 🎯 Validation Types Reference

```javascript
// String
{ type: 'string', minLength: 1, maxLength: 100 }

// Email
{ type: 'email' }

// Password  
{ type: 'password' }  // uppercase, lowercase, number required

// ID
{ type: 'id' }  // alphanumeric + underscore/hyphen

// Number
{ type: 'number', min: 0, max: 100 }

// Enum
{ type: 'enum', values: ['a', 'b', 'c'] }

// Array
{ type: 'array', minLength: 1 }

// Object
{ type: 'object' }

// Date
{ type: 'date' }  // ISO 8601 format

// Optional String
{ type: 'string', required: false, maxLength: 100 }

// Custom
{ custom: (val) => { if (!valid) throw new Error('msg') } }
```

## 🚨 Error Codes & Status

```
200 ✅ OK
201 ✅ Created
400 ❌ Bad Request (validation, malformed)
401 ❌ Unauthorized (auth failed)
403 ❌ Forbidden (permission denied)
404 ❌ Not Found (resource missing)
409 ❌ Conflict (duplicate)
500 ❌ Server Error
```

## 💡 Pro Tips

1. **Always use asyncHandler** - Catches exceptions automatically
2. **Use schemas for reusability** - Define once, use many times
3. **Provide field names** - Helps client display error on right field
4. **Use proper status codes** - Helps client know what went wrong
5. **Log errors** - Error handler logs automatically
6. **Test validators** - Run test-validation.js to verify
7. **Document schemas** - Add comments to complex schemas
8. **Use custom validation** - For business logic validation

## 🔍 Debugging

### Check Validation Function
```javascript
try {
  validateEmail('invalid', 'email');
} catch (e) {
  console.log(e.message);  // "Invalid email"
}
```

### Check Schema Validator
```javascript
const validator = createValidator({...});
try {
  validator(req.body);
} catch (e) {
  console.log(e.errors);  // Array of errors
}
```

### Check Response Format
```javascript
// All responses should have these fields
{
  success: boolean,
  message: string,
  data?: object,
  errors?: array,
  timestamp: string
}
```

## 📞 Where to Find Help

- **Validation questions?** → See VALIDATION_ERROR_HANDLING.md
- **Error handling questions?** → See errorHandler.js source
- **Usage examples?** → See test-validation.js
- **Integration examples?** → See workflowController.js
- **Complete guide?** → See PROJECT_STATUS.md

---

**Print this guide for quick reference!** 📋
