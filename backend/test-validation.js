/**
 * Validation Service Test Suite
 * Tests all validation functions and error handling
 */

const {
  validateString,
  validateEmail,
  validatePassword,
  validateId,
  validateNumber,
  validateEnum,
  validateArray,
  validateObject,
  validateOptionalString,
  validateDate,
  validateRequired,
  validateRequestBody,
  createValidator,
  ValidationError
} = require('../services/validationService');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

let passCount = 0;
let failCount = 0;

function logTest(name, passed, error = null) {
  if (passed) {
    console.log(`${colors.green}✓${colors.reset} ${name}`);
    passCount++;
  } else {
    console.log(`${colors.red}✗${colors.reset} ${name}`);
    if (error) console.log(`  Error: ${error.message}`);
    failCount++;
  }
}

function testValidateString() {
  console.log(`\n${colors.blue}Testing validateString()${colors.reset}`);

  // Valid strings
  try {
    validateString('hello', 'name', 0, 10);
    logTest('validateString: valid string within bounds', true);
  } catch (e) {
    logTest('validateString: valid string within bounds', false, e);
  }

  // Too short
  try {
    validateString('hi', 'name', 3, 10);
    logTest('validateString: string too short', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateString: string too short (correctly thrown)', true);
  }

  // Too long
  try {
    validateString('verylongstring', 'name', 0, 5);
    logTest('validateString: string too long', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateString: string too long (correctly thrown)', true);
  }

  // Empty string not allowed
  try {
    validateString('', 'name', 1, 10);
    logTest('validateString: empty string rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateString: empty string rejected (correctly thrown)', true);
  }
}

function testValidateEmail() {
  console.log(`\n${colors.blue}Testing validateEmail()${colors.reset}`);

  // Valid emails
  const validEmails = [
    'user@example.com',
    'john.doe@company.co.uk',
    'test+tag@domain.org'
  ];

  validEmails.forEach(email => {
    try {
      validateEmail(email, 'email');
      logTest(`validateEmail: valid email "${email}"`, true);
    } catch (e) {
      logTest(`validateEmail: valid email "${email}"`, false, e);
    }
  });

  // Invalid emails
  const invalidEmails = [
    'notanemail',
    'missing@domain',
    '@nodomain.com',
    'spaces in@email.com'
  ];

  invalidEmails.forEach(email => {
    try {
      validateEmail(email, 'email');
      logTest(`validateEmail: invalid email "${email}" rejected`, false, new Error('Should have thrown'));
    } catch (e) {
      logTest(`validateEmail: invalid email "${email}" rejected (correctly thrown)`, true);
    }
  });
}

function testValidatePassword() {
  console.log(`\n${colors.blue}Testing validatePassword()${colors.reset}`);

  // Valid passwords
  const validPasswords = [
    'SecurePass123',
    'MyPassword99',
    'Test@1234'
  ];

  validPasswords.forEach(pwd => {
    try {
      validatePassword(pwd, 'password');
      logTest(`validatePassword: valid password "${pwd}"`, true);
    } catch (e) {
      logTest(`validatePassword: valid password "${pwd}"`, false, e);
    }
  });

  // Invalid passwords (missing uppercase, lowercase, or number)
  const invalidPasswords = [
    'nouppercasehere1',
    'NOLOWERCASEHERE1',
    'NoNumbersHere',
    'short1'
  ];

  invalidPasswords.forEach(pwd => {
    try {
      validatePassword(pwd, 'password');
      logTest(`validatePassword: weak password "${pwd}" rejected`, false, new Error('Should have thrown'));
    } catch (e) {
      logTest(`validatePassword: weak password "${pwd}" rejected (correctly thrown)`, true);
    }
  });
}

function testValidateId() {
  console.log(`\n${colors.blue}Testing validateId()${colors.reset}`);

  // Valid IDs
  const validIds = [
    'user123',
    'request-456',
    'item_789'
  ];

  validIds.forEach(id => {
    try {
      validateId(id, 'id');
      logTest(`validateId: valid ID "${id}"`, true);
    } catch (e) {
      logTest(`validateId: valid ID "${id}"`, false, e);
    }
  });

  // Invalid IDs
  const invalidIds = [
    'user@123',
    'item!456',
    'no spaces here'
  ];

  invalidIds.forEach(id => {
    try {
      validateId(id, 'id');
      logTest(`validateId: invalid ID "${id}" rejected`, false, new Error('Should have thrown'));
    } catch (e) {
      logTest(`validateId: invalid ID "${id}" rejected (correctly thrown)`, true);
    }
  });
}

function testValidateNumber() {
  console.log(`\n${colors.blue}Testing validateNumber()${colors.reset}`);

  // Valid numbers
  try {
    validateNumber(50, 'age', 0, 100);
    logTest('validateNumber: valid number within range', true);
  } catch (e) {
    logTest('validateNumber: valid number within range', false, e);
  }

  // Too small
  try {
    validateNumber(-5, 'age', 0, 100);
    logTest('validateNumber: number below minimum', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateNumber: number below minimum (correctly thrown)', true);
  }

  // Too large
  try {
    validateNumber(150, 'age', 0, 100);
    logTest('validateNumber: number above maximum', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateNumber: number above maximum (correctly thrown)', true);
  }

  // Not a number
  try {
    validateNumber('not a number', 'age', 0, 100);
    logTest('validateNumber: non-numeric value rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateNumber: non-numeric value rejected (correctly thrown)', true);
  }
}

function testValidateEnum() {
  console.log(`\n${colors.blue}Testing validateEnum()${colors.reset}`);

  const allowedValues = ['pending', 'approved', 'rejected'];

  // Valid enum
  try {
    validateEnum('pending', 'status', allowedValues);
    logTest('validateEnum: valid enum value', true);
  } catch (e) {
    logTest('validateEnum: valid enum value', false, e);
  }

  // Invalid enum
  try {
    validateEnum('invalid', 'status', allowedValues);
    logTest('validateEnum: invalid enum value', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateEnum: invalid enum value (correctly thrown)', true);
  }

  // Case sensitivity
  try {
    validateEnum('PENDING', 'status', allowedValues);
    logTest('validateEnum: case sensitive (PENDING not in pending)', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateEnum: case sensitive (correctly thrown)', true);
  }
}

function testValidateArray() {
  console.log(`\n${colors.blue}Testing validateArray()${colors.reset}`);

  // Valid array
  try {
    validateArray(['item1', 'item2'], 'items', 1);
    logTest('validateArray: valid array with sufficient items', true);
  } catch (e) {
    logTest('validateArray: valid array with sufficient items', false, e);
  }

  // Too few items
  try {
    validateArray(['item1'], 'items', 2);
    logTest('validateArray: array with too few items', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateArray: array with too few items (correctly thrown)', true);
  }

  // Not an array
  try {
    validateArray('not an array', 'items', 0);
    logTest('validateArray: non-array value rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateArray: non-array value rejected (correctly thrown)', true);
  }
}

function testValidateObject() {
  console.log(`\n${colors.blue}Testing validateObject()${colors.reset}`);

  // Valid object
  try {
    validateObject({ key: 'value' }, 'data');
    logTest('validateObject: valid object', true);
  } catch (e) {
    logTest('validateObject: valid object', false, e);
  }

  // Null should fail
  try {
    validateObject(null, 'data');
    logTest('validateObject: null rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateObject: null rejected (correctly thrown)', true);
  }

  // Array should fail
  try {
    validateObject(['item'], 'data');
    logTest('validateObject: array rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateObject: array rejected (correctly thrown)', true);
  }
}

function testValidateDate() {
  console.log(`\n${colors.blue}Testing validateDate()${colors.reset}`);

  // Valid ISO date
  try {
    validateDate('2024-01-15', 'date');
    logTest('validateDate: valid ISO date', true);
  } catch (e) {
    logTest('validateDate: valid ISO date', false, e);
  }

  // Invalid date format
  try {
    validateDate('15-01-2024', 'date');
    logTest('validateDate: invalid date format', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateDate: invalid date format (correctly thrown)', true);
  }

  // Invalid date values
  try {
    validateDate('2024-13-45', 'date');
    logTest('validateDate: invalid date values rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateDate: invalid date values rejected (correctly thrown)', true);
  }
}

function testValidateRequired() {
  console.log(`\n${colors.blue}Testing validateRequired()${colors.reset}`);

  // Valid required
  try {
    validateRequired('value', 'field');
    logTest('validateRequired: valid non-empty value', true);
  } catch (e) {
    logTest('validateRequired: valid non-empty value', false, e);
  }

  // Null
  try {
    validateRequired(null, 'field');
    logTest('validateRequired: null rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateRequired: null rejected (correctly thrown)', true);
  }

  // Undefined
  try {
    validateRequired(undefined, 'field');
    logTest('validateRequired: undefined rejected', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateRequired: undefined rejected (correctly thrown)', true);
  }
}

function testValidateOptionalString() {
  console.log(`\n${colors.blue}Testing validateOptionalString()${colors.reset}`);

  // Valid optional string
  try {
    validateOptionalString('hello', 'note', 10);
    logTest('validateOptionalString: valid string', true);
  } catch (e) {
    logTest('validateOptionalString: valid string', false, e);
  }

  // Null (should be allowed)
  try {
    validateOptionalString(null, 'note', 10);
    logTest('validateOptionalString: null allowed', true);
  } catch (e) {
    logTest('validateOptionalString: null allowed', false, e);
  }

  // Too long
  try {
    validateOptionalString('verylongstring', 'note', 5);
    logTest('validateOptionalString: string too long', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateOptionalString: string too long (correctly thrown)', true);
  }
}

function testValidateRequestBody() {
  console.log(`\n${colors.blue}Testing validateRequestBody()${colors.reset}`);

  const body = {
    username: 'john',
    email: 'john@example.com',
    role: 'student'
  };

  // Valid required fields
  try {
    validateRequestBody(body, ['username', 'email']);
    logTest('validateRequestBody: valid body with required fields', true);
  } catch (e) {
    logTest('validateRequestBody: valid body with required fields', false, e);
  }

  // Missing required field
  try {
    validateRequestBody(body, ['username', 'email', 'password']);
    logTest('validateRequestBody: missing required field', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateRequestBody: missing required field (correctly thrown)', true);
  }

  // Empty body
  try {
    validateRequestBody({}, ['username']);
    logTest('validateRequestBody: empty body missing required field', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('validateRequestBody: empty body missing required field (correctly thrown)', true);
  }
}

function testSchemaValidator() {
  console.log(`\n${colors.blue}Testing createValidator() - Schema-based Validator${colors.reset}`);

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

  // Valid data
  try {
    const result = validator({
      username: 'johndoe',
      email: 'john@example.com',
      role: 'student'
    });
    logTest('createValidator: valid data passes', true);
  } catch (e) {
    logTest('createValidator: valid data passes', false, e);
  }

  // Multiple validation errors
  try {
    validator({
      username: 'ab',  // Too short
      email: 'invalid',  // Invalid email
      role: 'invalid'  // Invalid enum
    });
    logTest('createValidator: multiple errors caught', false, new Error('Should have thrown'));
  } catch (e) {
    if (e instanceof ValidationError && e.errors && e.errors.length >= 3) {
      logTest('createValidator: multiple errors caught (correctly thrown)', true);
    } else {
      logTest('createValidator: multiple errors caught (correctly thrown)', false, new Error('Wrong error type'));
    }
  }

  // Missing required field
  try {
    validator({
      username: 'johndoe',
      email: 'john@example.com'
      // role is missing
    });
    logTest('createValidator: missing required field', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('createValidator: missing required field (correctly thrown)', true);
  }

  // Optional field
  try {
    const result = validator({
      username: 'johndoe',
      email: 'john@example.com',
      role: 'student'
      // age is optional and not provided
    });
    logTest('createValidator: optional field omitted', true);
  } catch (e) {
    logTest('createValidator: optional field omitted', false, e);
  }
}

function testCustomValidation() {
  console.log(`\n${colors.blue}Testing Custom Validation Functions${colors.reset}`);

  const schema = {
    password: {
      type: 'password',
      required: true,
      custom: (value) => {
        if (value.includes('123')) {
          throw new Error('Password cannot contain sequential numbers');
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

  // Valid with custom validation
  try {
    validator({
      password: 'SecurePassword456',
      phoneNumber: '5551234567'
    });
    logTest('createValidator: custom validation passes', true);
  } catch (e) {
    logTest('createValidator: custom validation passes', false, e);
  }

  // Invalid with custom validation
  try {
    validator({
      password: 'BadPassword123',  // Contains 123
      phoneNumber: '5551234567'
    });
    logTest('createValidator: custom validation fails', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('createValidator: custom validation fails (correctly thrown)', true);
  }

  // Invalid phone number
  try {
    validator({
      password: 'SecurePassword456',
      phoneNumber: '555'  // Wrong format
    });
    logTest('createValidator: invalid phone number', false, new Error('Should have thrown'));
  } catch (e) {
    logTest('createValidator: invalid phone number (correctly thrown)', true);
  }
}

async function runAllTests() {
  console.log(`\n${colors.blue}${'='.repeat(60)}`);
  console.log('VALIDATION SERVICE TEST SUITE');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  testValidateString();
  testValidateEmail();
  testValidatePassword();
  testValidateId();
  testValidateNumber();
  testValidateEnum();
  testValidateArray();
  testValidateObject();
  testValidateDate();
  testValidateRequired();
  testValidateOptionalString();
  testValidateRequestBody();
  testSchemaValidator();
  testCustomValidation();

  console.log(`\n${colors.blue}${'='.repeat(60)}`);
  console.log(`${colors.green}PASSED: ${passCount}${colors.reset} | ${colors.red}FAILED: ${failCount}${colors.reset}`);
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  const totalTests = passCount + failCount;
  const successRate = ((passCount / totalTests) * 100).toFixed(2);
  console.log(`Success Rate: ${successRate}% (${passCount}/${totalTests})\n`);

  if (failCount === 0) {
    console.log(`${colors.green}✓ All validation tests passed!${colors.reset}\n`);
  } else {
    console.log(`${colors.red}✗ Some tests failed. Please review the errors above.${colors.reset}\n`);
  }

  process.exit(failCount > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
