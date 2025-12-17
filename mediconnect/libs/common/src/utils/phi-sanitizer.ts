/**
 * PHI (Protected Health Information) Sanitizer
 * Removes sensitive healthcare information from logs and error messages
 * to comply with HIPAA and healthcare data protection regulations
 */

const PHI_PATTERNS = {
  // Social Security Numbers
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
  // Email addresses
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  // Phone numbers (various formats)
  phone:
    /\b(?:\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
  // Credit card numbers
  creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
  // Medical record numbers (assumed pattern)
  mrn: /\b[A-Z]{2}\d{6,10}\b/g,
  // Date of birth (various formats)
  dob: /\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/g,
  // Insurance numbers
  insurance: /\b[A-Z]{3}\d{9}\b/g,
};

const SENSITIVE_FIELDS = [
  'password',
  'ssn',
  'socialSecurityNumber',
  'creditCard',
  'dateOfBirth',
  'dob',
  'insuranceNumber',
  'medicalRecordNumber',
  'mrn',
  'diagnosis',
  'prescription',
  'medicalHistory',
  'symptoms',
  'treatmentPlan',
];

export class PhiSanitizer {
  /**
   * Sanitizes a string by replacing PHI patterns with [REDACTED]
   */
  static sanitizeString(text: string): string {
    if (!text || typeof text !== 'string') {
      return text;
    }

    let sanitized = text;

    // Replace all PHI patterns
    Object.values(PHI_PATTERNS).forEach((pattern) => {
      sanitized = sanitized.replace(pattern, '[REDACTED]');
    });

    return sanitized;
  }

  /**
   * Sanitizes an object by removing or redacting sensitive fields
   */
  static sanitizeObject<T extends Record<string, any>>(obj: T): Partial<T> {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.sanitizeObject(item)) as any;
    }

    const sanitized: any = {};

    for (const [key, value] of Object.entries(obj)) {
      // Check if field is sensitive
      if (SENSITIVE_FIELDS.some((field) => key.toLowerCase().includes(field))) {
        sanitized[key] = '[REDACTED]';
        continue;
      }

      // Recursively sanitize nested objects
      if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeObject(value);
      } else if (typeof value === 'string') {
        sanitized[key] = this.sanitizeString(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * Sanitizes error messages to remove PHI
   */
  static sanitizeError(error: Error): Error {
    const sanitizedError = new Error(this.sanitizeString(error.message));
    sanitizedError.name = error.name;
    sanitizedError.stack = error.stack
      ? this.sanitizeString(error.stack)
      : undefined;
    return sanitizedError;
  }

  /**
   * Checks if a string contains potential PHI
   */
  static containsPhi(text: string): boolean {
    if (!text || typeof text !== 'string') {
      return false;
    }

    return Object.values(PHI_PATTERNS).some((pattern) => pattern.test(text));
  }

  /**
   * Creates a safe logging version of an object
   */
  static createSafeLogObject<T>(obj: T, additionalFields: string[] = []): any {
    const fieldsToRedact = [...SENSITIVE_FIELDS, ...additionalFields];

    const sanitize = (value: any): any => {
      if (!value) return value;

      if (Array.isArray(value)) {
        return value.map(sanitize);
      }

      if (typeof value === 'object') {
        const result: any = {};
        for (const [k, v] of Object.entries(value)) {
          if (fieldsToRedact.some((field) => k.toLowerCase().includes(field))) {
            result[k] = '[REDACTED]';
          } else {
            result[k] = sanitize(v);
          }
        }
        return result;
      }

      if (typeof value === 'string') {
        return this.sanitizeString(value);
      }

      return value;
    };

    return sanitize(obj);
  }
}

