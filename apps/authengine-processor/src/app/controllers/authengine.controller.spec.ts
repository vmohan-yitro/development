import { Test, TestingModule } from '@nestjs/testing';
import { AuthengineController } from './authengine.controller';
import { AuthengineService } from '../service/authengine.service';
import { AuthRequest, Review, ScoringResult } from 'types/proto/authengine';

describe('AuthengineController', () => {
  let controller: AuthengineController;
  let service: AuthengineService;

  const mockAuthengineService = {
    authorizeTransaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthengineController],
      providers: [
        {
          provide: AuthengineService,
          useValue: mockAuthengineService,
        },
      ],
    }).compile();

    controller = module.get<AuthengineController>(AuthengineController);
    service = module.get<AuthengineService>(AuthengineService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return PASS response when service approves transaction', () => {
    const mockRequest = {
      review: { reviewResult: { reviewAnswer: 'GREEN' }, reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 10, action: 'approve', matchedRules: [] } as unknown as ScoringResult,
      data: { txnId: '123' } as any,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result).toEqual({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
      txnId: '123',
      reviewFromTransactionOrchestrator: mockRequest.review,
      matchedRuleFromTransactionOrchestrator: undefined,
    });
  });

  it('should return FAIL response when service rejects transaction', () => {
    const mockRequest = {
      review: { reviewResult: { reviewAnswer: 'RED' }, reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 150, action: 'reject', matchedRules: [] } as unknown as ScoringResult,
      data: { txnId: '456' } as any,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'FAIL',
      txStatusMessage: 'Transaction rejected due to red review',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txStatus).toBe('FAIL');
    expect(result.txStatusMessage).toContain('rejected');
    expect(result.txnId).toBe('456');
  });

  it('should return ON-HOLD response when service flags transaction on hold', () => {
    const mockRequest = {
      review: { reviewStatus: 'onHold' } as unknown as Review,
      scoringResult: { score: 50, action: 'onHold', matchedRules: [] } as unknown as ScoringResult,
      data: { txnId: '789' } as any,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'ON-HOLD',
      txStatusMessage: 'Transaction On Hold',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txStatus).toBe('ON-HOLD');
    expect(result.txStatusMessage).toContain('On Hold');
    expect(result.txnId).toBe('789');
  });

  it('should handle invalid inputs', () => {
    const mockRequest = {
      review: undefined,
      scoringResult: undefined,
      data: { txnId: '000' } as any,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'FAILED',
      txStatusMessage: 'Invalid review or scoring result',
      txStatusCode: 400,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txStatus).toBe('FAILED');
    expect(result.txStatusCode).toBe(400);
    expect(result.txnId).toBe('000');
  });

  it('should return matchedRuleFromTransactionOrchestrator when scoringResult action matches a rule', () => {
    const matchingRule = { action: 'reject', ruleId: 'R1' } as any;

    const mockRequest = {
      review: { reviewResult: { reviewAnswer: 'RED' }, reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 200, action: 'reject', matchedRules: [matchingRule] } as unknown as ScoringResult,
      data: { txnId: '999' } as any,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'FAIL',
      txStatusMessage: 'Rejected due to matched rule',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txStatus).toBe('FAIL');
    expect(result.txnId).toBe('999');
    expect(result.matchedRuleFromTransactionOrchestrator).toEqual(matchingRule);
  });

  it('should set txnId as empty string when data is missing', () => {
    const mockRequest = {
      review: { reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 10, action: 'approve', matchedRules: [] } as unknown as ScoringResult,
      data: undefined,
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txnId).toBe('');
  });

  it('should set reviewFromTransactionOrchestrator as undefined when review is missing', () => {
    const mockRequest = {
      scoringResult: { score: 20, action: 'approve', matchedRules: [] } as unknown as ScoringResult,
      data: { txnId: 'no-review' },
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.reviewFromTransactionOrchestrator).toBeUndefined();
  });

  it('should set matchedRuleFromTransactionOrchestrator as undefined when action is "score"', () => {
    const mockRequest = {
      review: { reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 30, action: 'score', matchedRules: [{ action: 'score' }] } as unknown as ScoringResult,
      data: { txnId: 'score-case' },
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.matchedRuleFromTransactionOrchestrator).toBeUndefined();
  });

    it('should still return a response when scoringResult is missing', () => {
    const mockRequest = {
      review: { reviewStatus: 'completed' } as unknown as Review,
      scoringResult: undefined,
      data: { txnId: 'no-score' },
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'No scoring result',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.txnId).toBe('no-score');
    expect(result.matchedRuleFromTransactionOrchestrator).toBeUndefined();
  });

  it('should set matchedRuleFromTransactionOrchestrator as undefined when no rule matches action', () => {
    const mockRequest = {
      review: { reviewStatus: 'completed' } as unknown as Review,
      scoringResult: {
        score: 40,
        action: 'approve',
        matchedRules: [{ action: 'reject' }, { action: 'onHold' }],
      } as unknown as ScoringResult,
      data: { txnId: 'no-match' },
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Approved with unmatched rules',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.matchedRuleFromTransactionOrchestrator).toBeUndefined();
  });

  it('should set matchedRuleFromTransactionOrchestrator when scoringResult action matches one of the rules', () => {
    const matchingRule = { action: 'approve', ruleId: 'RULE-123' } as any;
  
    const mockRequest = {
      review: { reviewStatus: 'completed' } as any,
      scoringResult: {
        score: 50,
        action: 'approve',
        matchedRules: [matchingRule],
      } as any,
      data: { txnId: 'branch-test' },
    } as AuthRequest;
  
    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Approved due to matching rule',
      txStatusCode: 200,
    });
  
    const result = controller.authorizeTransaction(mockRequest);
  
    expect(result.matchedRuleFromTransactionOrchestrator).toEqual(matchingRule);
  });

  it('should handle empty matchedRules array gracefully', () => {
    const mockRequest = {
      review: { reviewStatus: 'completed' } as unknown as Review,
      scoringResult: { score: 30, action: 'approve', matchedRules: [] } as unknown as ScoringResult,
      data: { txnId: 'empty-rules' },
    } as AuthRequest;

    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'PASS',
      txStatusMessage: 'Transaction approved with no rules',
      txStatusCode: 200,
    });

    const result = controller.authorizeTransaction(mockRequest);

    expect(result.matchedRuleFromTransactionOrchestrator).toBeUndefined();
  });  

  it('should populate matchedRuleFromTransactionOrchestrator when scoringResult action matches a rule', () => {
    const matchingRule = { action: 'reject', ruleId: 'RULE-999' } as any;
  
    const mockRequest = {
      review: { reviewStatus: 'completed' } as any,
      scoringResult: {
        score: 80,
        action: 'reject',
        matchedRules: [
          { action: 'approve', ruleId: 'RULE-111' },
          matchingRule,
        ],
      } as any,
      data: { txnId: '999' },
    } as Partial<AuthRequest> as AuthRequest;
  
    mockAuthengineService.authorizeTransaction.mockReturnValue({
      txStatus: 'FAIL',
      txStatusMessage: 'Rejected due to matching rule',
      txStatusCode: 200,
    });
  
    const result = controller.authorizeTransaction(mockRequest);
  
    expect(result.txStatus).toBe('FAIL');
    expect(result.matchedRuleFromTransactionOrchestrator).toEqual(matchingRule); 
  });
});