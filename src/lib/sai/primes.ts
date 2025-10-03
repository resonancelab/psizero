// Prime Number Generation and Management for SAI
import { PrimeNumber, PrimeGenerator } from './types';

export class SAIPrimeGenerator implements PrimeGenerator {
  private primeCache: Map<number, boolean> = new Map();
  private primeList: number[] = [];
  private maxCached = 0;

  constructor(initialLimit = 10000) {
    this.generatePrimesUpTo(initialLimit);
  }

  // Generate all primes up to a given limit using Sieve of Eratosthenes
  generatePrimes(limit: number): PrimeNumber[] {
    if (limit > this.maxCached) {
      this.generatePrimesUpTo(limit);
    }

    return this.primeList
      .filter(prime => prime <= limit)
      .map((value, index) => ({
        value,
        index,
        isPrime: true
      }));
  }

  // Check if a number is prime
  isPrime(n: number): boolean {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;

    // Check cache first
    if (this.primeCache.has(n)) {
      return this.primeCache.get(n)!;
    }

    // If n is beyond our cache, extend it
    if (n > this.maxCached) {
      this.generatePrimesUpTo(n);
      return this.primeCache.get(n) || false;
    }

    return false;
  }

  // Find the next prime number after n
  nextPrime(n: number): number {
    let candidate = n + 1;
    
    // Extend cache if needed
    if (candidate > this.maxCached) {
      this.generatePrimesUpTo(candidate * 2);
    }

    while (!this.isPrime(candidate)) {
      candidate++;
      
      // Extend cache if we go beyond it
      if (candidate > this.maxCached) {
        this.generatePrimesUpTo(candidate * 2);
      }
    }

    return candidate;
  }

  // Get prime factors of a number
  primeFactors(n: number): number[] {
    const factors: number[] = [];
    let num = n;

    // Handle factor of 2
    while (num % 2 === 0) {
      factors.push(2);
      num = num / 2;
    }

    // Check odd factors
    for (let i = 3; i * i <= num; i += 2) {
      while (num % i === 0) {
        factors.push(i);
        num = num / i;
      }
    }

    // If num is still greater than 2, then it's a prime
    if (num > 2) {
      factors.push(num);
    }

    return factors;
  }

  // Sieve of Eratosthenes implementation
  sieveOfEratosthenes(limit: number): boolean[] {
    const sieve = new Array(limit + 1).fill(true);
    sieve[0] = sieve[1] = false;

    for (let i = 2; i * i <= limit; i++) {
      if (sieve[i]) {
        for (let j = i * i; j <= limit; j += i) {
          sieve[j] = false;
        }
      }
    }

    return sieve;
  }

  // Get nth prime number (0-indexed)
  getNthPrime(n: number): number {
    // Estimate upper bound for nth prime using prime number theorem approximation
    const estimate = n < 6 ? 12 : Math.ceil(n * (Math.log(n) + Math.log(Math.log(n))));
    
    if (estimate > this.maxCached) {
      this.generatePrimesUpTo(estimate);
    }

    // If we still don't have enough primes, keep extending
    while (this.primeList.length <= n) {
      this.generatePrimesUpTo(this.maxCached * 2);
    }

    return this.primeList[n];
  }

  // Get primes in a specific range
  getPrimesInRange(start: number, end: number): number[] {
    if (end > this.maxCached) {
      this.generatePrimesUpTo(end);
    }

    return this.primeList.filter(prime => prime >= start && prime <= end);
  }

  // Get the largest prime less than or equal to n
  getLargestPrimeLTE(n: number): number {
    if (n > this.maxCached) {
      this.generatePrimesUpTo(n);
    }

    // Binary search for the largest prime <= n
    let left = 0;
    let right = this.primeList.length - 1;
    let result = -1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      
      if (this.primeList[mid] <= n) {
        result = this.primeList[mid];
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return result;
  }

  // Prime gap analysis
  getPrimeGaps(limit: number): Array<{ prime: number; gap: number; nextPrime: number }> {
    if (limit > this.maxCached) {
      this.generatePrimesUpTo(limit);
    }

    const gaps: Array<{ prime: number; gap: number; nextPrime: number }> = [];
    const relevantPrimes = this.primeList.filter(p => p <= limit);

    for (let i = 0; i < relevantPrimes.length - 1; i++) {
      const current = relevantPrimes[i];
      const next = relevantPrimes[i + 1];
      gaps.push({
        prime: current,
        gap: next - current,
        nextPrime: next
      });
    }

    return gaps;
  }

  // Generate twin primes (primes that differ by 2)
  getTwinPrimes(limit: number): Array<[number, number]> {
    const gaps = this.getPrimeGaps(limit);
    return gaps
      .filter(gap => gap.gap === 2)
      .map(gap => [gap.prime, gap.nextPrime] as [number, number]);
  }

  // Check if a number is a safe prime (a prime p where (p-1)/2 is also prime)
  isSafePrime(p: number): boolean {
    if (!this.isPrime(p)) return false;
    if (p === 2) return false;
    return this.isPrime((p - 1) / 2);
  }

  // Get safe primes up to limit
  getSafePrimes(limit: number): number[] {
    if (limit > this.maxCached) {
      this.generatePrimesUpTo(limit);
    }

    return this.primeList
      .filter(p => p <= limit && this.isSafePrime(p));
  }

  // Generate primes optimized for SAI symbol mapping
  generateOptimalPrimesForSymbols(symbolCount: number): number[] {
    // Use a strategy that provides good distribution and minimal collisions
    const targetPrimes = Math.max(symbolCount * 2, 1000); // Ensure we have enough primes
    
    if (targetPrimes > this.primeList.length) {
      // Estimate the nth prime and generate up to that point
      const estimate = targetPrimes * (Math.log(targetPrimes) + Math.log(Math.log(Math.max(targetPrimes, 3))));
      this.generatePrimesUpTo(Math.ceil(estimate));
    }

    // For SAI, we want primes that are:
    // 1. Well distributed
    // 2. Not too large (for computational efficiency)
    // 3. Have good mathematical properties

    const optimalPrimes: number[] = [];
    const maxPrime = Math.min(100000, this.primeList[Math.min(targetPrimes - 1, this.primeList.length - 1)]);
    
    // Use a selection strategy that balances size and distribution
    for (let i = 0; i < Math.min(targetPrimes, this.primeList.length); i++) {
      const prime = this.primeList[i];
      if (prime <= maxPrime) {
        optimalPrimes.push(prime);
      }
    }

    return optimalPrimes.slice(0, symbolCount);
  }

  // Private method to extend the prime cache
  private generatePrimesUpTo(limit: number): void {
    if (limit <= this.maxCached) return;

    const sieve = this.sieveOfEratosthenes(limit);
    
    // Clear existing cache and rebuild
    this.primeCache.clear();
    this.primeList = [];

    for (let i = 2; i <= limit; i++) {
      this.primeCache.set(i, sieve[i]);
      if (sieve[i]) {
        this.primeList.push(i);
      }
    }

    this.maxCached = limit;
  }

  // Get statistics about the prime cache
  getCacheStats(): {
    cachedUpTo: number;
    primeCount: number;
    density: number;
    largestPrime: number;
    averageGap: number;
  } {
    const primeCount = this.primeList.length;
    const density = primeCount / this.maxCached;
    const largestPrime = this.primeList[primeCount - 1] || 0;
    
    let totalGaps = 0;
    for (let i = 1; i < primeCount; i++) {
      totalGaps += this.primeList[i] - this.primeList[i - 1];
    }
    const averageGap = primeCount > 1 ? totalGaps / (primeCount - 1) : 0;

    return {
      cachedUpTo: this.maxCached,
      primeCount,
      density,
      largestPrime,
      averageGap
    };
  }

  // Export primes for persistence
  exportPrimes(format: 'json' | 'binary' = 'json'): string | Uint8Array {
    if (format === 'json') {
      return JSON.stringify({
        primes: this.primeList,
        maxCached: this.maxCached,
        version: '1.0'
      });
    } else {
      // Binary format for efficiency
      const buffer = new ArrayBuffer(4 + this.primeList.length * 4);
      const view = new DataView(buffer);
      
      view.setUint32(0, this.primeList.length);
      for (let i = 0; i < this.primeList.length; i++) {
        view.setUint32(4 + i * 4, this.primeList[i]);
      }
      
      return new Uint8Array(buffer);
    }
  }

  // Import primes from persistence
  importPrimes(data: string | Uint8Array): void {
    if (typeof data === 'string') {
      const parsed = JSON.parse(data);
      this.primeList = parsed.primes;
      this.maxCached = parsed.maxCached;
      
      // Rebuild cache
      this.primeCache.clear();
      for (const prime of this.primeList) {
        this.primeCache.set(prime, true);
      }
    } else {
      // Binary format
      const view = new DataView(data.buffer);
      const length = view.getUint32(0);
      
      this.primeList = [];
      for (let i = 0; i < length; i++) {
        const prime = view.getUint32(4 + i * 4);
        this.primeList.push(prime);
        this.primeCache.set(prime, true);
      }
      
      this.maxCached = this.primeList[this.primeList.length - 1] || 0;
    }
  }
}

// Utility functions
export function isPrimeNumber(n: number): boolean {
  const generator = new SAIPrimeGenerator();
  return generator.isPrime(n);
}

export function generatePrimeSequence(count: number): number[] {
  const generator = new SAIPrimeGenerator();
  const primes: number[] = [];
  
  for (let i = 0; i < count; i++) {
    primes.push(generator.getNthPrime(i));
  }
  
  return primes;
}

export function findOptimalPrimeForValue(value: number, existingPrimes: Set<number> = new Set()): number {
  const generator = new SAIPrimeGenerator();
  
  // Start with a prime close to the value
  let candidate = generator.getLargestPrimeLTE(value);
  
  // If that prime is already used, find the next available one
  while (existingPrimes.has(candidate)) {
    candidate = generator.nextPrime(candidate);
  }
  
  return candidate;
}

// Export singleton instance for efficiency
export const primeGenerator = new SAIPrimeGenerator();