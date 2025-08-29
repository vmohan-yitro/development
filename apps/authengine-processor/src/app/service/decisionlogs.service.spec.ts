import { Test, TestingModule } from '@nestjs/testing';
import { DecisionlogsService } from './decisionlogs.service';

describe('DecisionlogsService', () => {
  let service: DecisionlogsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DecisionlogsService],
    }).compile();

    service = module.get<DecisionlogsService>(DecisionlogsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
