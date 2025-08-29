import { Inject, Injectable } from '@nestjs/common';
import { Review, ScoringResult } from 'types/proto/authengine';
import { DecisionlogsService } from './decisionlogs.service';
import {logger} from '../../logger';

interface AuthServiceResponse {
    txStatus: string;
    txStatusMessage: string;
    txStatusCode: number;
}

@Injectable()
export class AuthengineService {

    constructor(private readonly decsionLogsService: DecisionlogsService) {}

    async authorizeTransaction(review: Review | undefined, scoringResult: ScoringResult | undefined): Promise<AuthServiceResponse | undefined> {
        const authServiceResponse : AuthServiceResponse | undefined = await this.getAuthServiceResponse(review, scoringResult);
        /*try {
        await this.decsionLogsService.putItem('authorize-engine-dev', {
            correlation_id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            auth_result: review?.reviewStatus,
            final_decision: authServiceResponse?.txStatusMessage,
            rule_version: null,   
            rules_applied: scoringResult?.matchedRules ?? [],
            sumsub_result: review ?? {},  
          });
        } catch (error: any) {
            logger.error('Error logging decision: ', error);
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Error logging decision',
                txStatusCode: 500,
            }
        }*/
      
        return authServiceResponse;
    }

    async getAuthServiceResponse(review: Review | undefined, scoringResult: ScoringResult | undefined): Promise<AuthServiceResponse | undefined> {
        if (!review || !scoringResult) {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid review or scoring result',
                txStatusCode: 400,
            };
        }

        if(review && !review?.reviewResult) {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid review result',
                txStatusCode: 400,
            };
        }
        
        if(review && !review?.reviewStatus) {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid review status',
                txStatusCode: 400,
            };
        }

        if(scoringResult?.score < 0) {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid score',
                txStatusCode: 400,
            };
        }

        if(!review?.reviewResult?.reviewAnswer && review?.reviewStatus !== 'onHold') {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid review answer',
                txStatusCode: 400,
            }
        }
        
        if(!scoringResult?.action) {
            return {
                txStatus: 'FAILED',
                txStatusMessage: 'Invalid score action',
                txStatusCode: 400,
            }
        }

        if(review?.reviewResult?.reviewAnswer === 'GREEN' && review?.reviewStatus === 'completed' && scoringResult?.score >= 0 && scoringResult?.score <= 39 && (scoringResult?.action === 'score' || scoringResult?.action === 'approve')) {
            return {
                txStatus: 'PASS',
                txStatusMessage: 'Transaction approved',
                txStatusCode: 200,
            };
        }

        if (review?.reviewResult?.reviewAnswer === 'RED' && review?.reviewStatus === 'completed' && scoringResult?.score >= 100 && (scoringResult?.action === 'reject')) {
            return {
                txStatus: 'FAIL',
                txStatusMessage: 'Transaction rejected due to red review',
                txStatusCode: 200,
            };
        }

        if (review?.reviewStatus === 'onHold' && (scoringResult?.score >= 40 && scoringResult?.score <=99) && (scoringResult?.action === 'onHold')) {
            return {
                txStatus: 'ON-HOLD',
                txStatusMessage: 'Transaction On Hold',
                txStatusCode: 200,
            };
        }

        return {
            txStatus: 'FAILED',
            txStatusMessage: 'No matching rules found for the given review and scoring result',
            txStatusCode: 400,
        }

      //  this.decsionLogsService.putItem('DecisionLogs', {});
    }
}
