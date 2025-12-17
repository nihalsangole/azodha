import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { AuditLogService } from '../services/audit-log.service';
import { AUDIT_ACTION_KEY, AUDIT_ENTITY_KEY } from '../decorators/audit.decorator';
import { ActiveUserData, AuditContext } from '@app/shared';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditLogService: AuditLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const action = this.reflector.get<string>(
      AUDIT_ACTION_KEY,
      context.getHandler(),
    );

    if (!action) {
      return next.handle();
    }

    const entity = this.reflector.get<string>(
      AUDIT_ENTITY_KEY,
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest();
    const user: ActiveUserData | undefined = request.user;
    const ip = request.ip || request.connection.remoteAddress;
    const userAgent = request.headers['user-agent'];

    const auditContext: AuditContext = {
      action,
      userId: user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      targetEntity: entity,
      ipAddress: ip,
      userAgent,
      metadata: {
        method: request.method,
        url: request.url,
      },
    };

    return next.handle().pipe(
      tap((response) => {
        // Log successful operation
        if (response?.id) {
          auditContext.targetId = response.id;
        }
        this.auditLogService.log(auditContext);
      }),
      catchError((error) => {
        // Log failed operation
        this.auditLogService.logError(auditContext, error);
        return throwError(() => error);
      }),
    );
  }
}

