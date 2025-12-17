import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { AuditContext } from '@app/shared';
import { PhiSanitizer } from '../utils/phi-sanitizer';
import { CorrelationIdManager } from '../utils/correlation-id';

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(context: AuditContext): Promise<void> {
    try {
      const auditLog = this.auditLogRepository.create({
        action: context.action,
        userId: context.userId,
        userEmail: context.userEmail,
        userRole: context.userRole,
        targetEntity: context.targetEntity,
        targetId: context.targetId,
        oldValues: context.oldValues
          ? PhiSanitizer.sanitizeObject(context.oldValues)
          : null,
        newValues: context.newValues
          ? PhiSanitizer.sanitizeObject(context.newValues)
          : null,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
          ? context.userAgent.substring(0, 500)
          : null,
        status: 'SUCCESS',
        metadata: context.metadata
          ? PhiSanitizer.sanitizeObject(context.metadata)
          : null,
        correlationId: CorrelationIdManager.get(),
      });

      await this.auditLogRepository.save(auditLog);

      // Log to console (sanitized)
      const safeLog = PhiSanitizer.createSafeLogObject({
        action: context.action,
        userId: context.userId,
        targetEntity: context.targetEntity,
        targetId: context.targetId,
      });

      this.logger.log(`Audit: ${JSON.stringify(safeLog)}`);
    } catch (error) {
      // Never fail the main request due to audit logging failure
      this.logger.error(
        `Failed to create audit log: ${PhiSanitizer.sanitizeString(error.message)}`,
      );
    }
  }

  async logError(context: AuditContext, error: Error): Promise<void> {
    try {
      const auditLog = this.auditLogRepository.create({
        action: context.action,
        userId: context.userId,
        userEmail: context.userEmail,
        userRole: context.userRole,
        targetEntity: context.targetEntity,
        targetId: context.targetId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
          ? context.userAgent.substring(0, 500)
          : null,
        status: 'FAILED',
        errorMessage: PhiSanitizer.sanitizeString(error.message),
        metadata: context.metadata
          ? PhiSanitizer.sanitizeObject(context.metadata)
          : null,
        correlationId: CorrelationIdManager.get(),
      });

      await this.auditLogRepository.save(auditLog);
    } catch (auditError) {
      this.logger.error(
        `Failed to log error audit: ${PhiSanitizer.sanitizeString(auditError.message)}`,
      );
    }
  }

  async findByUserId(
    userId: string,
    page = 1,
    limit = 50,
  ): Promise<{ data: AuditLog[]; total: number }> {
    const [data, total] = await this.auditLogRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return { data, total };
  }

  async findByAction(
    action: string,
    page = 1,
    limit = 50,
  ): Promise<{ data: AuditLog[]; total: number }> {
    const [data, total] = await this.auditLogRepository.findAndCount({
      where: { action },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return { data, total };
  }
}

