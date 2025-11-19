# Security Policy

## Supported Versions

We release patches for security vulnerabilities for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| < 1.1   | :x:                |

## Reporting a Vulnerability

We take the security of type-safe-validator seriously. If you believe you have found a security vulnerability, please report it to us as described below.

### Please do NOT:

- Open a public GitHub issue for security vulnerabilities
- Disclose the vulnerability publicly before it has been addressed

### Please DO:

1. **Report privately** - Email security concerns to the repository maintainer
2. **Include details** - Provide as much information as possible:
   - Type of vulnerability (e.g., prototype pollution, injection, etc.)
   - Steps to reproduce the vulnerability
   - Potential impact of the vulnerability
   - Any suggested fixes (if you have them)

### What to expect:

- **Acknowledgment** - We will acknowledge receipt of your vulnerability report within 48 hours
- **Assessment** - We will assess the vulnerability and determine its impact and severity
- **Fix timeline** - Critical vulnerabilities will be addressed within 7 days, high severity within 14 days
- **Disclosure** - Once a fix is available, we will:
  - Release a patch version
  - Publish a security advisory
  - Credit you for the discovery (unless you prefer to remain anonymous)

## Security Best Practices

When using type-safe-validator in your projects:

### Input Validation

- **Always validate untrusted input** - Use this library to validate data from external sources (APIs, user input, etc.)
- **Don't trust type assertions** - Use parsers to verify runtime types, not just TypeScript compile-time types

### Error Messages

- **Sanitize error messages in production** - Error messages may contain user input values
- **Don't log validation errors with sensitive data** - PII, passwords, tokens, etc. may appear in error messages
- **Consider using generic error messages** - For production environments, avoid exposing detailed validation errors to end users

### Parser Configuration

- **Avoid unsafe RegExp patterns** - Be careful with user-provided regular expressions (potential ReDoS)
- **Limit input size** - Consider wrapping parsers with custom validation to limit:
  - String length
  - Array/object size
  - Nesting depth

### Example: Safe Error Handling

```typescript
import { getValid, ValidationFail } from 'type-safe-validator';

const [value, errors] = getValid(UserParser, untrustedInput);

if (value === ValidationFail) {
  // DON'T: Log full error details in production
  // console.error('Validation failed:', errors);

  // DO: Log sanitized errors
  console.error('Validation failed:', errors.map(e => ({
    path: e.path,
    type: 'validation_error'
  })));

  // DO: Return generic error to client
  return { error: 'Invalid input' };
}
```

## Known Security Considerations

### Prototype Pollution

As of v1.1.1+, we have implemented protections against prototype pollution attacks:
- Object parsers now use `hasOwnProperty` checks
- Properties like `__proto__`, `constructor`, and `prototype` are filtered

### Type Coercion

Type coercion features (e.g., `allowTypeCoercion`, `allowNumeric`) should be used with caution:
- Understand how values are converted
- Be aware of edge cases in JavaScript type coercion
- Consider disabling type coercion for sensitive data

### Regular Expressions

When using `regExp` option with StringParser:
- Be aware of ReDoS (Regular Expression Denial of Service) attacks
- Test regex patterns with various inputs
- Consider setting timeouts for validation operations

## Security Updates

Security updates will be published as patch releases and announced via:
- GitHub Security Advisories
- Release notes
- Package changelog

## Contact

For security-related questions or concerns, please open a discussion in the GitHub repository or contact the maintainers directly.

---

Thank you for helping keep type-safe-validator and its users safe!
