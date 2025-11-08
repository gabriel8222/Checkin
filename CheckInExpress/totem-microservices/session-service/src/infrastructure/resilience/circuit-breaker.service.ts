import { Injectable, Logger } from '@nestjs/common';

export interface CircuitBreakerOptions {
  timeout: number;
  errorThresholdPercentage: number;
  resetTimeout: number;
}

export interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  successCount: number;
  nextAttemptTime?: Date;
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private readonly circuits = new Map<string, CircuitBreakerState>();

  async execute<T>(
    circuitName: string,
    operation: () => Promise<T>,
    options: CircuitBreakerOptions,
    fallback?: () => Promise<T>,
  ): Promise<T> {
    const circuit = this.getOrCreateCircuit(circuitName);
    
    if (circuit.state === 'OPEN') {
      if (this.shouldAttemptReset(circuit, options.resetTimeout)) {
        circuit.state = 'HALF_OPEN';
        this.logger.log(`Circuit ${circuitName} moved to HALF_OPEN state`);
      } else {
        this.logger.warn(`Circuit ${circuitName} is OPEN, using fallback`);
        if (fallback) {
          return await fallback();
        }
        throw new Error(`Circuit ${circuitName} is OPEN and no fallback provided`);
      }
    }

    try {
      const result = await Promise.race([
        operation(),
        this.createTimeoutPromise(options.timeout),
      ]);

      this.onSuccess(circuit);
      return result;
    } catch (error) {
      this.onFailure(circuit, options);
      this.logger.error(`Circuit ${circuitName} operation failed:`, error);
      
      if (fallback) {
        this.logger.log(`Using fallback for circuit ${circuitName}`);
        return await fallback();
      }
      
      throw error;
    }
  }

  private getOrCreateCircuit(circuitName: string): CircuitBreakerState {
    if (!this.circuits.has(circuitName)) {
      this.circuits.set(circuitName, {
        state: 'CLOSED',
        failureCount: 0,
        successCount: 0,
      });
    }
    return this.circuits.get(circuitName)!;
  }

  private shouldAttemptReset(circuit: CircuitBreakerState, resetTimeout: number): boolean {
    if (!circuit.nextAttemptTime) {
      return false;
    }
    return new Date() >= circuit.nextAttemptTime;
  }

  private onSuccess(circuit: CircuitBreakerState): void {
    circuit.successCount++;
    circuit.failureCount = 0;

    if (circuit.state === 'HALF_OPEN') {
      circuit.state = 'CLOSED';
      this.logger.log('Circuit moved to CLOSED state after successful operation');
    }
  }

  private onFailure(circuit: CircuitBreakerState, options: CircuitBreakerOptions): void {
    circuit.failureCount++;
    const totalRequests = circuit.successCount + circuit.failureCount;
    const errorPercentage = (circuit.failureCount / totalRequests) * 100;

    if (errorPercentage >= options.errorThresholdPercentage) {
      circuit.state = 'OPEN';
      circuit.nextAttemptTime = new Date(Date.now() + options.resetTimeout);
      this.logger.warn(`Circuit moved to OPEN state due to ${errorPercentage.toFixed(2)}% error rate`);
    }
  }

  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Operation timed out after ${timeout}ms`));
      }, timeout);
    });
  }

  getCircuitState(circuitName: string): CircuitBreakerState | undefined {
    return this.circuits.get(circuitName);
  }

  getAllCircuitStates(): Record<string, CircuitBreakerState> {
    const states: Record<string, CircuitBreakerState> = {};
    for (const [name, state] of this.circuits.entries()) {
      states[name] = { ...state };
    }
    return states;
  }

  resetCircuit(circuitName: string): void {
    this.circuits.delete(circuitName);
    this.logger.log(`Circuit ${circuitName} has been reset`);
  }
}
