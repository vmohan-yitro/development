import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthengineService } from './service/authengine.service';
import { AuthengineController } from './controllers/authengine.controller';
import { DecisionlogsService } from './service/decisionlogs.service';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { TerminusModule } from '@nestjs/terminus';
import { RedisHealthIndicator } from '@nestjs-redis/health-indicator';
@Module({
  imports: [
    TerminusModule,
    CacheModule.registerAsync({
      useFactory: async() => ({
        store: redisStore, 
        host:  'localhost',
        port:  6379,
        ttl: 60, // seconds
        max: 100, // maximum number of items in cache
      }),
    })
  ],
  controllers: [AppController, AuthengineController],
  providers: [AppService, AuthengineService, DecisionlogsService, RedisHealthIndicator],
})
export class AppModule {}
