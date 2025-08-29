import { Test, TestingModule } from '@nestjs/testing';
import { AuthengineService } from './authengine.service';
import { Review, ScoringResult } from 'types/proto/authengine';

describe('AuthengineService', () => {
  let service: AuthengineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthengineService],
    }).compile();

    service = module.get<AuthengineService>(AuthengineService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return FAILED if review or scoringResult is missing', () => {
    const result = service.authorizeTransaction(undefined, undefined);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid review or scoring result',
      txStatusCode: 400,
    });
  });

  it('should return FAILED if reviewResult is missing', () => {
    const review: Review = { reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 10, action: 'score' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid review result',
      txStatusCode: 400,
    });
  });

  it('should return FAILED if reviewStatus is missing', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'GREEN' } } as any;
    const scoringResult: ScoringResult = { score: 10, action: 'score' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid review status',
      txStatusCode: 400,
    });
  });

  it('should return FAILED if score <= 0', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'GREEN' }, reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 0, action: 'score' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid score',
      txStatusCode: 400,
    });
  });

  it('should return FAILED if reviewAnswer is missing', () => {
    const review: Review = { reviewResult: {}, reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 10, action: 'score' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid review answer',
      txStatusCode: 400,
    });
  });

  it('should return FAILED if scoringResult.action is missing', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'GREEN' }, reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 10 } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid score action',
      txStatusCode: 400,
    });
  });

  it('should return PASS for GREEN review, completed status, score between 1–39, and action = score/approve', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'GREEN' }, reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 25, action: 'approve' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
    });
  });

  it('should return FAIL for RED review, completed status, score >= 100, and action = reject', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'RED' }, reviewStatus: 'completed' } as any;
    const scoringResult: ScoringResult = { score: 100, action: 'reject' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAIL',
      txStatusMessage: 'Transaction rejected due to red review',
      txStatusCode: 200,
    });
  });

  it('should return ON-HOLD for review onHold, score 40–99, and action = onHold', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'GREEN' }, reviewStatus: 'onHold' } as any;
    const scoringResult: ScoringResult = { score: 50, action: 'onHold' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'ON-HOLD',
      txStatusMessage: 'Transaction On Hold',
      txStatusCode: 200,
    });
  });

  it('should return FAILED if reviewAnswer is not GREEN or RED and score/action don’t match any rule', () => {
    const review: Review = { reviewResult: { reviewAnswer: 'YELLOW' }, reviewStatus: 'pending' } as any;
    const scoringResult: ScoringResult = { score: 20, action: 'unknown' } as any;

    const result = service.authorizeTransaction(review, scoringResult);
    expect(result).toEqual({
      txStatus: 'FAILED',
      txStatusMessage: 'No matching rules found for the given review and scoring result',
      txStatusCode: 400,
    });
  });
});