import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { CorrelationIdManager } from '../utils/correlation-id';

@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Get or generate correlation ID
    let correlationId = request.headers['x-correlation-id'];

    if (!correlationId) {
      correlationId = CorrelationIdManager.generate();
    }

    // Set correlation ID in storage
    CorrelationIdManager.set(correlationId);

    // Add correlation ID to response headers
    response.setHeader('X-Correlation-Id', correlationId);

    return next.handle();
  }
}

