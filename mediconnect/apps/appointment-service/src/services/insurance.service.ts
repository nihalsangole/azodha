import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import * as CircuitBreaker from 'opossum';
import { PhiSanitizer } from '@app/common';

/**
 * Insurance Service with Circuit Breaker
 * Handles external insurance eligibility API calls
 */
@Injectable()
export class InsuranceService {
  private readonly logger = new Logger(InsuranceService.name);
  private readonly circuitBreaker: CircuitBreaker;
  private readonly insuranceApiUrl: string;
  private readonly insuranceApiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.insuranceApiUrl =
      this.configService.get<string>('INSURANCE_API_URL') ||
      'https://api.insurance-provider.example.com';
    this.insuranceApiKey =
      this.configService.get<string>('INSURANCE_API_KEY') || 'demo-key';

    // Circuit breaker configuration
    const options = {
      timeout: this.configService.get<number>('CIRCUIT_BREAKER_TIMEOUT') || 3000,
      errorThresholdPercentage:
        this.configService.get<number>('CIRCUIT_BREAKER_ERROR_THRESHOLD') || 50,
      resetTimeout:
        this.configService.get<number>('CIRCUIT_BREAKER_RESET_TIMEOUT') || 30000,
    };

    this.circuitBreaker = new CircuitBreaker(
      this.checkEligibilityInternal.bind(this),
      options,
    );

    // Circuit breaker event handlers
    this.circuitBreaker.on('open', () => {
      this.logger.warn('Circuit breaker opened - insurance API is failing');
    });

    this.circuitBreaker.on('halfOpen', () => {
      this.logger.log('Circuit breaker half-open - testing insurance API');
    });

    this.circuitBreaker.on('close', () => {
      this.logger.log('Circuit breaker closed - insurance API is healthy');
    });
  }

  /**
   * Check insurance eligibility with circuit breaker protection
   */
  async checkEligibility(patientId: string): Promise<{
    eligible: boolean;
    coverageDetails?: any;
  }> {
    try {
      return await this.circuitBreaker.fire(patientId);
    } catch (error) {
      this.logger.error(
        `Insurance check failed: ${PhiSanitizer.sanitizeString(error.message)}`,
      );

      // Return default response when circuit is open or service fails
      return {
        eligible: true, // Default to eligible to not block appointments
        coverageDetails: {
          status: 'unavailable',
          message: 'Insurance verification service temporarily unavailable',
        },
      };
    }
  }

  /**
   * Internal method for actual API call (wrapped by circuit breaker)
   */
  private async checkEligibilityInternal(patientId: string): Promise<{
    eligible: boolean;
    coverageDetails?: any;
  }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.insuranceApiUrl}/eligibility/check`,
          { patientId },
          {
            headers: {
              'Authorization': `Bearer ${this.insuranceApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 3000,
          },
        ),
      );

      this.logger.log(
        `Insurance eligibility checked for patient: ${PhiSanitizer.createSafeLogObject({ patientId })}`,
      );

      return {
        eligible: response.data.eligible || true,
        coverageDetails: response.data.coverage,
      };
    } catch (error) {
      this.logger.error(
        `Insurance API error: ${PhiSanitizer.sanitizeString(error.message)}`,
      );
      throw error;
    }
  }

  /**
   * Get circuit breaker statistics for monitoring
   */
  getCircuitBreakerStats() {
    return {
      state: this.circuitBreaker.opened
        ? 'open'
        : this.circuitBreaker.halfOpen
          ? 'half-open'
          : 'closed',
      stats: this.circuitBreaker.stats,
    };
  }
}

