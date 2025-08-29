import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthCheckService, HttpHealthIndicator, MemoryHealthIndicator, TypeOrmHealthIndicator } from '@nestjs/terminus';

describe('AppController', () => {
  let app: TestingModule;
  const mockHealth = { check: jest.fn() };
  const mockHttp = { pingCheck: jest.fn() };
  const mockMemory = { checkHeap: jest.fn(), checkRSS: jest.fn() };
  const mockDb = { pingCheck: jest.fn() };
 // const mockRedis = { isHealthy: jest.fn() };
  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService,
        { provide: HealthCheckService, useValue: mockHealth },
        { provide: HttpHealthIndicator, useValue: mockHttp },
        { provide: MemoryHealthIndicator, useValue: mockMemory },
        { provide: TypeOrmHealthIndicator, useValue: mockDb },
      ],
    }).compile();
  });

  describe('getData', () => {
    it('should return "Hello API"', () => {
      const appController = app.get<AppController>(AppController);
      expect(appController.getData()).toEqual({ message: 'Hello API' });
    });
  });
  describe('healthCheck', () => {
    it('should call health.check with indicators', async () => {
      const appController = app.get<AppController>(AppController);
      mockHealth.check.mockResolvedValueOnce({ status: 'ok' });
      const result = await appController.healthCheck();
      expect(mockHealth.check).toHaveBeenCalled();
      expect(result).toEqual({ status: 'ok' });
    });
  });
});
