import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditLogService } from './audit-log.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly auditLogService: AuditLogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const userId = req.user?._id || 'anonymous';
    const action = req.method;
    const module = req.baseUrl;
    const details = { body: req.body, params: req.params, query: req.query };

    return next.handle().pipe(
      tap(() => {
        this.auditLogService.create({ userId, action, module, details });
      })
    );
  }
}
