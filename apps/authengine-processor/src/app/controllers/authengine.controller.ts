import { Controller, UseInterceptors } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthRequest, AuthResponse } from 'types/proto/authengine';
import { AuthengineService } from '../service/authengine.service';
import { CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';
import { GrpcLoggingInterceptor } from '../log.interceptor';

@UseInterceptors(GrpcLoggingInterceptor)
@Controller()
// @UseInterceptors(CacheInterceptor)
export class AuthengineController {

    constructor(private readonly authengineService: AuthengineService) {

    }

    @GrpcMethod('AuthEngineService', 'authorizeTransaction')
   // @CacheKey('item_details')
   // @CacheTTL(60)
    async authorizeTransaction(request: AuthRequest): Promise<AuthResponse> {
        const base = await this.authengineService.authorizeTransaction(request?.review, request?.scoringResult);
        return {
            txStatus: base ? base.txStatus : "",                
            txStatusMessage: base ? base.txStatusMessage : "",
            txStatusCode: base ? base.txStatusCode : 0,
            txnId: request.data ? request?.data?.txnId : "",
            reviewFromTransactionOrchestrator: request.review ?? undefined,
            matchedRuleFromTransactionOrchestrator: request.scoringResult?.action !== 'score' ? request.scoringResult?.matchedRules.find(m => m.action === request.scoringResult?.action) : undefined,
        };
    }

}