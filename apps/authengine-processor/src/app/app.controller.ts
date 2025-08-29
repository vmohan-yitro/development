import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { HealthCheckService,
  HealthCheck,
  HttpHealthIndicator,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { Redis } from 'ioredis';
import { RedisHealthIndicator } from '@nestjs-redis/health-indicator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private health: HealthCheckService,private http: HttpHealthIndicator,
    private memory: MemoryHealthIndicator,
    private db: TypeOrmHealthIndicator,
    // private redis: RedisHealthIndicator,
  ) {}

  @Get()
  getData() {
    return this.appService.getData();
  }

  @Get('health')
  healthCheck() {
    return this.health.check([
      () => this.http.pingCheck('google', 'https://www.google.com'),
      () => this.memory.checkHeap('memory_heap', 300 * 1024 * 1024),
      () => this.memory.checkRSS('memory_rss', 300 * 1024 * 1024), 
    ]);
  }
}
