export interface AuditContext {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  action: string;
  targetEntity?: string;
  targetId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

