import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuditLogService } from './audit-log.service';

const CATEGORY_MAP: Record<string, string> = {
  students: 'students',
  staff: 'staff',
  classes: 'classes',
  subjects: 'subjects',
  attendance: 'attendance',
  performance: 'performance',
  grading: 'grading',
  exams: 'exams',
  timetable: 'timetable',
  timetables: 'timetable',
  payments: 'payments',
  'fee-structures': 'fee-structures',
  approvals: 'approvals',
  discipline: 'discipline',
  leaves: 'leaves',
  events: 'events',
  'academic-years': 'academic-years',
  settings: 'settings',
  maintenance: 'maintenance',
  backup: 'backup',
  notifications: 'notifications',
  users: 'users',
  organizations: 'organizations',
  branches: 'branches',
  auth: 'auth',
  login: 'auth',
  register: 'auth',
  'audit-logs': 'other',
};

const ACTION_LABELS: Record<string, string> = {
  GET: 'Viewed',
  POST: 'Created',
  PUT: 'Updated',
  PATCH: 'Updated',
  DELETE: 'Deleted',
};

// Routes that should not be logged (to avoid noise)
const SKIP_ROUTES = ['/api/health', '/api/audit-logs'];

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly auditLogService: AuditLogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const startTime = Date.now();

    // Skip logging for GET requests on audit-logs to avoid recursion
    const path: string = req.originalUrl || req.url || '';
    if (SKIP_ROUTES.some((r) => path.includes(r) && req.method === 'GET')) {
      return next.handle();
    }

    // Skip logging GET requests entirely to reduce noise (optional — remove if you want read logs too)
    // if (req.method === 'GET') return next.handle();

    const userId = req.user?._id?.toString() || req.user?.id || 'anonymous';
    const userName = req.user?.name || req.user?.firstName
      ? `${req.user?.firstName || ''} ${req.user?.lastName || ''}`.trim()
      : '';
    const userRole = req.user?.role || '';
    const organizationId = req.params?.organizationId || req.user?.organizationId || '';
    const branchId = req.params?.branchId || req.user?.branchId || '';

    if (!organizationId || !branchId) {
      return next.handle();
    }

    const method = req.method;
    const modulePath = path;
    const category = this.resolveCategory(path);
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.connection?.remoteAddress ||
      req.ip ||
      '';
    const userAgent = req.headers['user-agent'] || '';

    const resourceType = this.resolveResourceType(path);
    const resourceId = req.params?.id || '';

    const baseLog: any = {
      organizationId,
      branchId,
      userId,
      userName,
      userRole,
      action: method,
      category,
      module: modulePath,
      resourceType,
      resourceId,
      ipAddress,
      userAgent,
      details: {
        params: req.params,
        query: req.query,
        body: method !== 'GET' ? req.body : undefined,
      },
    };

    return next.handle().pipe(
      tap((response) => {
        const duration = Date.now() - startTime;
        const statusCode = context.switchToHttp().getResponse().statusCode || 200;
        this.auditLogService.create({
          ...baseLog,
          status: 'success',
          statusCode,
          duration,
          description: this.buildDescription(method, resourceType, 'success'),
        });
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const statusCode = error?.status || error?.statusCode || 500;
        this.auditLogService.create({
          ...baseLog,
          status: 'failure',
          statusCode,
          duration,
          errorMessage: error?.message || 'Unknown error',
          description: this.buildDescription(method, resourceType, 'failure'),
        });
        return throwError(() => error);
      }),
    );
  }

  private resolveCategory(path: string): string {
    // Extract the resource segment from paths like /api/organizations/:id/branches/:id/<resource>
    const parts = path.replace(/^\/api\//, '').split('/').filter(Boolean);
    // Try from the end to find a known category (skip IDs)
    for (let i = parts.length - 1; i >= 0; i--) {
      const segment = parts[i].toLowerCase();
      if (CATEGORY_MAP[segment]) return CATEGORY_MAP[segment];
    }
    return 'other';
  }

  private resolveResourceType(path: string): string {
    const parts = path.replace(/^\/api\//, '').split('/').filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const segment = parts[i].toLowerCase();
      if (CATEGORY_MAP[segment] && segment !== 'organizations' && segment !== 'branches') {
        return segment.charAt(0).toUpperCase() + segment.slice(1);
      }
    }
    return '';
  }

  private buildDescription(method: string, resourceType: string, status: string): string {
    const action = ACTION_LABELS[method] || method;
    const resource = resourceType || 'resource';
    const statusLabel = status === 'success' ? 'successfully' : '(failed)';
    return `${action} ${resource} ${statusLabel}`;
  }
}
