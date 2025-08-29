import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import { tap } from 'rxjs/operators';

  import { logger } from '../logger';
  
  @Injectable()
  export class GrpcLoggingInterceptor implements NestInterceptor {
    private readonly nestlogger = new Logger(GrpcLoggingInterceptor.name);
  
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
      // gRPC context metadata
      const handler = context.getHandler().name;
      const className = context.getClass().name;
     // this.nestlogger.debug(`➡️ gRPC Request to ${className}.${handler}`);
      logger.info(`➡️ gRPC Request to ${className}.${handler}`);
  
      const now = Date.now();
  
      return next.handle().pipe(
        tap((response) => {
          logger.info(
            `⬅️ gRPC Response from ${className}.${handler} - ${Date.now() - now}ms`,
          );
          logger.info(`Response: ${JSON.stringify(response)}`);
        }),
      );
    }
  }
  