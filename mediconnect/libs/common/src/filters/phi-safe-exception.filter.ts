import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { PhiSanitizer } from '../utils/phi-sanitizer';
import { CorrelationIdManager } from '../utils/correlation-id';
import { ERROR_CODES } from '@app/shared';

/**
 * PHI-Safe Global Exception Filter
 * Ensures no Protected Health Information is exposed in error responses
 */
@Catch()
export class PhiSafeExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PhiSafeExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const correlationId = CorrelationIdManager.get();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = ERROR_CODES.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred';
    let details: any = null;

    // Handle TypeORM Database Errors
    if (exception instanceof QueryFailedError) {
      status = HttpStatus.BAD_REQUEST;
      errorCode = ERROR_CODES.DATABASE_ERROR;

      const dbError = exception as any;
      if (dbError.code === '23505') {
        // Unique constraint violation
        status = HttpStatus.CONFLICT;
        errorCode = ERROR_CODES.RESOURCE_ALREADY_EXISTS;
        message = 'Resource with this value already exists';
      } else if (dbError.code === '23503') {
        // Foreign key violation
        message = 'Referenced resource does not exist';
      } else if (dbError.code === '23502') {
        // Not null violation
        message = 'Required field is missing';
        errorCode = ERROR_CODES.MISSING_REQUIRED_FIELD;
      } else if (dbError.code === '22P02') {
        // Invalid UUID
        message = 'Invalid identifier format provided';
        errorCode = ERROR_CODES.INVALID_INPUT;
      } else {
        message = 'Database operation failed';
      }

      // Log sanitized error
      this.logger.error(
        `Database error: ${PhiSanitizer.sanitizeString(dbError.message)}`,
      );
    }
    // Handle NestJS HTTP Exceptions
    else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as any;

        // Handle validation errors
        if (Array.isArray(responseObj.message)) {
          message = 'Validation failed';
          errorCode = ERROR_CODES.VALIDATION_FAILED;
          details = responseObj.message.map((msg: string) =>
            PhiSanitizer.sanitizeString(msg),
          );
        } else {
          message = PhiSanitizer.sanitizeString(
            responseObj.message || exception.message,
          );
        }

        // Map error code based on status
        switch (status) {
          case HttpStatus.UNAUTHORIZED:
            errorCode = ERROR_CODES.UNAUTHORIZED;
            break;
          case HttpStatus.FORBIDDEN:
            errorCode = ERROR_CODES.FORBIDDEN;
            break;
          case HttpStatus.NOT_FOUND:
            errorCode = ERROR_CODES.RESOURCE_NOT_FOUND;
            break;
          case HttpStatus.CONFLICT:
            errorCode = ERROR_CODES.RESOURCE_CONFLICT;
            break;
          case HttpStatus.BAD_REQUEST:
            errorCode = details
              ? ERROR_CODES.VALIDATION_FAILED
              : ERROR_CODES.INVALID_INPUT;
            break;
        }
      } else {
        message = PhiSanitizer.sanitizeString(exception.message);
      }
    }
    // Handle unknown errors
    else if (exception instanceof Error) {
      message = PhiSanitizer.sanitizeString(exception.message);

      // Log full error for debugging (sanitized)
      this.logger.error(
        `Unhandled error: ${PhiSanitizer.sanitizeString(exception.message)}`,
        PhiSanitizer.sanitizeString(exception.stack || ''),
      );
    }

    // Create PHI-safe error response
    const errorResponse = {
      success: false,
      error: {
        code: errorCode,
        message: message,
        ...(details && { details }),
      },
      meta: {
        timestamp: new Date().toISOString(),
        correlationId: correlationId || 'unknown',
        path: request.url,
      },
    };

    // Log the error (sanitized)
    const logMessage = `${request.method} ${request.url} - ${status} - ${message}`;
    this.logger.error(PhiSanitizer.sanitizeString(logMessage));

    // Send response
    response.status(status).json(errorResponse);
  }
}

