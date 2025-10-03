// Prime-based Symbol Mapping Engine for SAI
import { 
  SymbolInfo, 
  PrimeMapping, 
  SymbolMappingConfig, 
  SymbolMappingResult,
  PrimeMappingEngine,
  OptimizationCriteria,
  ExportFormat,
  QualityIssue,
  MappingQuality,
  AssignmentMethod,
  PrimeMappingMetadata
} from './types';
import { primeGenerator } from './primes';
import { symbolAnalyzer } from './symbols';

export class SAIPrimeMappingEngine implements PrimeMappingEngine {
  private config: SymbolMappingConfig;
  private usedPrimes: Set<number> = new Set();

  constructor(config?: Partial<SymbolMappingConfig>) {
    this.config = {
      maxSymbols: 10000,
      primeRange: { min: 2, max: 100000 },
      assignmentWeights: {
        frequency: 0.3,
        entropy: 0.25,
        unicode: 0.2,
        context: 0.25
      },
      entropyThreshold: 0.1,
      includeWhitespace: true,
      includePunctuation: true,
      includeEmoji: false,
      caseSensitive: true,
      normalizeUnicode: false,
      ...config
    };
  }

  // Main mapping generation method
  generateMappings(symbols: SymbolInfo[], config?: SymbolMappingConfig): SymbolMappingResult {
    const startTime = Date.now();
    
    if (config) {
      this.config = { ...this.config, ...config };
    }

    this.usedPrimes.clear();

    // Filter symbols based on configuration
    const filteredSymbols = this.filterSymbols(symbols);
    
    // Sort symbols by priority (frequency, entropy, etc.)
    const prioritizedSymbols = this.prioritizeSymbols(filteredSymbols);
    
    // Generate prime mappings
    const mappings: PrimeMapping[] = [];
    const skippedSymbols: SymbolInfo[] = [];

    for (const symbolInfo of prioritizedSymbols) {
      if (mappings.length >= this.config.maxSymbols) {
        skippedSymbols.push(symbolInfo);
        continue;
      }

      try {
        const mapping = this.generateMappingForSymbol(symbolInfo);
        if (mapping) {
          mappings.push(mapping);
        } else {
          skippedSymbols.push(symbolInfo);
        }
      } catch (error) {
        console.warn(`Failed to map symbol "${symbolInfo.symbol}":`, error);
        skippedSymbols.push(symbolInfo);
      }
    }

    // Generate signatures
    const signatures = mappings.map(mapping => ({
      symbol: mapping.symbol,
      prime: mapping.prime,
      signature: mapping.signature,
      hash: this.generateHash(mapping),
      verification: {
        isValid: this.verifyMapping(mapping),
        checksum: this.generateChecksum(mapping),
        algorithm: 'SAI-v1'
      }
    }));

    // Calculate quality metrics
    const quality = this.calculateQuality(mappings);

    // Generate statistics
    const statistics = this.generateStatistics(mappings, symbols);

    const processingTime = Date.now() - startTime;

    return {
      success: mappings.length > 0,
      totalSymbols: symbols.length,
      mappedSymbols: mappings.length,
      skippedSymbols: skippedSymbols.length,
      mappings,
      signatures,
      quality,
      statistics,
      metadata: {
        processingTime,
        config: this.config,
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      }
    };
  }

  // Optimize existing mappings
  optimizeMappings(mappings: PrimeMapping[], criteria: OptimizationCriteria): PrimeMapping[] {
    const optimized = [...mappings];

    // Sort by optimization criteria
    optimized.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      if (criteria.prioritizeFrequency) {
        // Higher frequency symbols should get smaller primes
        scoreA += (1 / a.prime) * criteria.weights.frequency;
        scoreB += (1 / b.prime) * criteria.weights.frequency;
      }

      if (criteria.prioritizeEntropy) {
        scoreA += a.metadata.entropyWeight * criteria.weights.entropy;
        scoreB += b.metadata.entropyWeight * criteria.weights.entropy;
      }

      if (criteria.balanceDistribution) {
        // Prefer more evenly distributed primes
        const distributionScoreA = this.calculateDistributionScore(a.prime);
        const distributionScoreB = this.calculateDistributionScore(b.prime);
        scoreA += distributionScoreA * criteria.weights.distribution;
        scoreB += distributionScoreB * criteria.weights.distribution;
      }

      return scoreB - scoreA;
    });

    // Reassign primes if needed for better optimization
    if (criteria.minimizeCollisions) {
      this.resolveCollisions(optimized);
    }

    return optimized;
  }

  // Validate mappings for quality and consistency
  validateMappings(mappings: PrimeMapping[]): QualityIssue[] {
    const issues: QualityIssue[] = [];
    const primeUsage = new Map<number, string[]>();

    // Check for duplicate primes
    for (const mapping of mappings) {
      if (!primeUsage.has(mapping.prime)) {
        primeUsage.set(mapping.prime, []);
      }
      primeUsage.get(mapping.prime)!.push(mapping.symbol);
    }

    // Find duplicate prime assignments
    for (const [prime, symbols] of primeUsage) {
      if (symbols.length > 1) {
        issues.push({
          type: 'duplicate_prime',
          severity: 'critical',
          message: `Prime ${prime} is assigned to multiple symbols: ${symbols.join(', ')}`,
          affectedSymbols: symbols,
          suggestion: 'Reassign symbols to unique primes'
        });
      }
    }

    // Check entropy distribution
    const lowEntropySymbols = mappings.filter(m => m.metadata.entropyWeight < this.config.entropyThreshold);
    if (lowEntropySymbols.length > mappings.length * 0.2) {
      issues.push({
        type: 'low_entropy',
        severity: 'medium',
        message: `${lowEntropySymbols.length} symbols have low entropy`,
        affectedSymbols: lowEntropySymbols.map(m => m.symbol),
        suggestion: 'Consider filtering out low-entropy symbols or adjusting entropy threshold'
      });
    }

    // Check prime distribution
    const primes = mappings.map(m => m.prime).sort((a, b) => a - b);
    const gaps = [];
    for (let i = 1; i < primes.length; i++) {
      gaps.push(primes[i] - primes[i - 1]);
    }
    
    const averageGap = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    const gapVariance = gaps.reduce((sum, gap) => sum + Math.pow(gap - averageGap, 2), 0) / gaps.length;
    
    if (gapVariance > averageGap * 2) {
      issues.push({
        type: 'poor_distribution',
        severity: 'low',
        message: 'Prime distribution is uneven',
        affectedSymbols: [],
        suggestion: 'Consider rebalancing prime assignments for better distribution'
      });
    }

    return issues;
  }

  // Export mappings in various formats
  exportMappings(mappings: PrimeMapping[], format: ExportFormat): string {
    switch (format) {
      case 'json':
        return JSON.stringify(mappings, null, 2);
        
      case 'csv': {
        const headers = 'symbol,prime,signature,confidence,method,timestamp';
        const rows = mappings.map(m =>
          `"${m.symbol}",${m.prime},"${m.signature}",${m.confidence},"${m.metadata.assignmentMethod}","${m.metadata.timestamp}"`
        );
        return [headers, ...rows].join('\n');
      }
        
      case 'xml': {
        const xml = mappings.map(m => `
          <mapping>
            <symbol>${this.escapeXml(m.symbol)}</symbol>
            <prime>${m.prime}</prime>
            <signature>${m.signature}</signature>
            <confidence>${m.confidence}</confidence>
            <method>${m.metadata.assignmentMethod}</method>
            <timestamp>${m.metadata.timestamp}</timestamp>
          </mapping>`
        ).join('');
        return `<?xml version="1.0" encoding="UTF-8"?>\n<mappings>${xml}\n</mappings>`;
      }
        
      case 'yaml':
        return mappings.map(m => `
- symbol: "${m.symbol}"
  prime: ${m.prime}
  signature: "${m.signature}"
  confidence: ${m.confidence}
  metadata:
    method: "${m.metadata.assignmentMethod}"
    timestamp: "${m.metadata.timestamp}"
    score: ${m.metadata.totalScore}`).join('\n');
        
      case 'binary': {
        // Simple binary format for efficient storage
        const buffer = new ArrayBuffer(mappings.length * 16); // 16 bytes per mapping
        const view = new DataView(buffer);
        
        mappings.forEach((mapping, index) => {
          const offset = index * 16;
          view.setUint32(offset, mapping.symbol.charCodeAt(0)); // 4 bytes for unicode
          view.setUint32(offset + 4, mapping.prime); // 4 bytes for prime
          view.setFloat32(offset + 8, mapping.confidence); // 4 bytes for confidence
          view.setUint32(offset + 12, mapping.signature.length); // 4 bytes for signature length
        });
        
        return Array.from(new Uint8Array(buffer)).map(b => String.fromCharCode(b)).join('');
      }
        
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  // Import mappings from various formats
  importMappings(data: string, format: ExportFormat): PrimeMapping[] {
    switch (format) {
      case 'json':
        return JSON.parse(data);
        
      case 'csv': {
        const lines = data.split('\n');
        const headers = lines[0].split(',');
        return lines.slice(1).map(line => {
          const values = this.parseCSVLine(line);
          return {
            symbol: values[0],
            prime: parseInt(values[1]),
            signature: values[2],
            confidence: parseFloat(values[3]),
            alternatives: [],
            metadata: {
              assignmentMethod: values[4] as AssignmentMethod,
              timestamp: values[5],
              contextWeight: 0,
              frequencyWeight: 0,
              entropyWeight: 0,
              unicodeWeight: 0,
              totalScore: 0
            }
          };
        });
      }
        
      default:
        throw new Error(`Unsupported import format: ${format}`);
    }
  }

  // Private helper methods
  private filterSymbols(symbols: SymbolInfo[]): SymbolInfo[] {
    return symbols.filter(symbol => {
      if (!this.config.includeWhitespace && symbol.properties.isWhitespace) return false;
      if (!this.config.includePunctuation && symbol.properties.isPunctuation) return false;
      if (!this.config.includeEmoji && symbol.properties.isEmoji) return false;
      if (symbol.entropy < this.config.entropyThreshold) return false;
      return true;
    });
  }

  private prioritizeSymbols(symbols: SymbolInfo[]): SymbolInfo[] {
    return symbols.sort((a, b) => {
      // Prioritize by frequency and entropy
      const scoreA = (a.frequency * this.config.assignmentWeights.frequency) + 
                     (a.entropy * this.config.assignmentWeights.entropy);
      const scoreB = (b.frequency * this.config.assignmentWeights.frequency) + 
                     (b.entropy * this.config.assignmentWeights.entropy);
      return scoreB - scoreA;
    });
  }

  private generateMappingForSymbol(symbolInfo: SymbolInfo): PrimeMapping | null {
    const alternatives = this.findOptimalPrimes(symbolInfo);
    
    if (alternatives.length === 0) {
      return null;
    }

    const bestPrime = alternatives[0].prime;
    this.usedPrimes.add(bestPrime);

    const signature = this.generateSignature(symbolInfo.symbol, bestPrime);
    const confidence = alternatives[0].score;

    const metadata: PrimeMappingMetadata = {
      assignmentMethod: this.determineAssignmentMethod(symbolInfo, alternatives[0]),
      timestamp: new Date().toISOString(),
      contextWeight: symbolInfo.contexts.length / 10,
      frequencyWeight: symbolInfo.frequency,
      entropyWeight: symbolInfo.entropy,
      unicodeWeight: symbolInfo.unicode / 65536,
      totalScore: alternatives[0].score
    };

    return {
      symbol: symbolInfo.symbol,
      prime: bestPrime,
      signature,
      confidence,
      alternatives: alternatives.slice(1, 4), // Keep top 3 alternatives
      metadata
    };
  }

  private findOptimalPrimes(symbolInfo: SymbolInfo): Array<{ prime: number; score: number; reason: string }> {
    const candidates: Array<{ prime: number; score: number; reason: string }> = [];

    // Frequency-based assignment
    const frequencyPrime = this.getPrimeByFrequency(symbolInfo.frequency);
    if (frequencyPrime && !this.usedPrimes.has(frequencyPrime)) {
      candidates.push({
        prime: frequencyPrime,
        score: symbolInfo.frequency * this.config.assignmentWeights.frequency + 0.1,
        reason: 'Frequency-optimized assignment'
      });
    }

    // Entropy-based assignment
    const entropyPrime = this.getPrimeByEntropy(symbolInfo.entropy);
    if (entropyPrime && !this.usedPrimes.has(entropyPrime)) {
      candidates.push({
        prime: entropyPrime,
        score: symbolInfo.entropy * this.config.assignmentWeights.entropy + 0.1,
        reason: 'Entropy-optimized assignment'
      });
    }

    // Unicode-based assignment
    const unicodePrime = this.getPrimeByUnicode(symbolInfo.unicode);
    if (unicodePrime && !this.usedPrimes.has(unicodePrime)) {
      candidates.push({
        prime: unicodePrime,
        score: (symbolInfo.unicode / 65536) * this.config.assignmentWeights.unicode + 0.1,
        reason: 'Unicode-based assignment'
      });
    }

    // Context-based assignment
    const contextPrime = this.getPrimeByContext(symbolInfo.contexts);
    if (contextPrime && !this.usedPrimes.has(contextPrime)) {
      candidates.push({
        prime: contextPrime,
        score: (symbolInfo.contexts.length / 10) * this.config.assignmentWeights.context + 0.1,
        reason: 'Context-optimized assignment'
      });
    }

    // If no specific candidates, get next available prime
    if (candidates.length === 0) {
      const nextPrime = this.getNextAvailablePrime();
      if (nextPrime) {
        candidates.push({
          prime: nextPrime,
          score: 0.5,
          reason: 'Next available prime'
        });
      }
    }

    // Sort by score (highest first)
    return candidates.sort((a, b) => b.score - a.score);
  }

  private getPrimeByFrequency(frequency: number): number | null {
    // Map frequency to prime range - higher frequency gets smaller primes
    const normalizedFreq = Math.max(0, Math.min(1, frequency * 100)); // Scale frequency
    const primeIndex = Math.floor((1 - normalizedFreq) * 100) + 1; // Invert so high freq = low index
    return primeGenerator.getNthPrime(primeIndex);
  }

  private getPrimeByEntropy(entropy: number): number | null {
    // Map entropy to prime range
    const normalizedEntropy = Math.max(0, Math.min(1, entropy));
    const primeIndex = Math.floor(normalizedEntropy * 200) + 50; // Mid-range primes for entropy
    return primeGenerator.getNthPrime(primeIndex);
  }

  private getPrimeByUnicode(unicode: number): number | null {
    // Map Unicode value to prime
    const primeIndex = (unicode % 1000) + 10; // Modulo to keep in reasonable range
    return primeGenerator.getNthPrime(primeIndex);
  }

  private getPrimeByContext(contexts: string[]): number | null {
    // Use context hash to determine prime
    const contextHash = contexts.join('').split('').reduce((hash, char) => {
      return ((hash << 5) - hash) + char.charCodeAt(0);
    }, 0);
    const primeIndex = Math.abs(contextHash % 500) + 100;
    return primeGenerator.getNthPrime(primeIndex);
  }

  private getNextAvailablePrime(): number | null {
    let candidate = 2;
    while (this.usedPrimes.has(candidate)) {
      candidate = primeGenerator.nextPrime(candidate);
      if (candidate > this.config.primeRange.max) {
        return null;
      }
    }
    return candidate;
  }

  private generateSignature(symbol: string, prime: number): string {
    // Create a signature combining symbol and prime
    const unicode = symbol.charCodeAt(0);
    const signature = (unicode * prime) % 0xFFFFFF; // 24-bit signature
    return signature.toString(16).padStart(6, '0').toUpperCase();
  }

  private determineAssignmentMethod(symbolInfo: SymbolInfo, bestCandidate: { reason: string }): AssignmentMethod {
    if (bestCandidate.reason.includes('Frequency')) return 'frequency_based';
    if (bestCandidate.reason.includes('Entropy')) return 'entropy_based';
    if (bestCandidate.reason.includes('Unicode')) return 'unicode_based';
    if (bestCandidate.reason.includes('Context')) return 'context_based';
    return 'hybrid';
  }

  private calculateQuality(mappings: PrimeMapping[]): {
    overallScore: number;
    distribution: MappingQuality[];
    issues: QualityIssue[];
  } {
    const issues = this.validateMappings(mappings);
    const distribution = mappings.map(mapping => this.calculateMappingQuality(mapping));
    
    const overallScore = distribution.reduce((sum, quality) => sum + quality.qualityScore, 0) / distribution.length;

    return {
      overallScore,
      distribution,
      issues
    };
  }

  private calculateMappingQuality(mapping: PrimeMapping): MappingQuality {
    const uniqueness = this.usedPrimes.has(mapping.prime) ? 0 : 1;
    const consistency = mapping.confidence;
    const efficiency = 1 / Math.log(mapping.prime); // Smaller primes are more efficient
    const distribution = this.calculateDistributionScore(mapping.prime);

    const qualityScore = (uniqueness + consistency + efficiency + distribution) / 4;

    return {
      symbol: mapping.symbol,
      qualityScore,
      metrics: {
        uniqueness,
        consistency,
        efficiency,
        distribution
      },
      issues: [],
      recommendations: []
    };
  }

  private calculateDistributionScore(prime: number): number {
    // Calculate how well distributed this prime is
    const primeIndex = primeGenerator.getNthPrime(0) === prime ? 0 : -1; // Simplified
    return Math.max(0, 1 - Math.abs(primeIndex - 100) / 100);
  }

  private resolveCollisions(mappings: PrimeMapping[]): void {
    const primeUsage = new Map<number, PrimeMapping[]>();
    
    for (const mapping of mappings) {
      if (!primeUsage.has(mapping.prime)) {
        primeUsage.set(mapping.prime, []);
      }
      primeUsage.get(mapping.prime)!.push(mapping);
    }

    for (const [prime, conflictedMappings] of primeUsage) {
      if (conflictedMappings.length > 1) {
        // Keep the highest confidence mapping, reassign others
        conflictedMappings.sort((a, b) => b.confidence - a.confidence);
        
        for (let i = 1; i < conflictedMappings.length; i++) {
          const newPrime = this.getNextAvailablePrime();
          if (newPrime) {
            conflictedMappings[i].prime = newPrime;
            conflictedMappings[i].signature = this.generateSignature(conflictedMappings[i].symbol, newPrime);
            this.usedPrimes.add(newPrime);
          }
        }
      }
    }
  }

  private generateStatistics(mappings: PrimeMapping[], originalSymbols: SymbolInfo[]) {
    const primeUsage = new Map<number, string[]>();
    const categoryDistribution = new Map<string, number>();
    
    for (const mapping of mappings) {
      if (!primeUsage.has(mapping.prime)) {
        primeUsage.set(mapping.prime, []);
      }
      primeUsage.get(mapping.prime)!.push(mapping.symbol);
    }

    for (const symbol of originalSymbols) {
      const category = symbol.category;
      categoryDistribution.set(category, (categoryDistribution.get(category) || 0) + 1);
    }

    return {
      primeUsage,
      entropyDistribution: mappings.map(m => m.metadata.entropyWeight),
      frequencyDistribution: mappings.map(m => m.metadata.frequencyWeight),
      categoryDistribution
    };
  }

  private generateHash(mapping: PrimeMapping): string {
    const data = `${mapping.symbol}:${mapping.prime}:${mapping.signature}`;
    return this.simpleHash(data);
  }

  private generateChecksum(mapping: PrimeMapping): string {
    const data = mapping.symbol.charCodeAt(0) + mapping.prime;
    return (data % 256).toString(16).padStart(2, '0');
  }

  private verifyMapping(mapping: PrimeMapping): boolean {
    // Verify that the mapping is internally consistent
    const expectedSignature = this.generateSignature(mapping.symbol, mapping.prime);
    return mapping.signature === expectedSignature;
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  private escapeXml(str: string): string {
    return str.replace(/[<>&'"]/g, (char) => {
      switch (char) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '"': return '&quot;';
        case "'": return '&#39;';
        default: return char;
      }
    });
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result.map(field => field.trim().replace(/^"|"$/g, ''));
  }
}

// Utility functions
export function createSymbolMappings(text: string, config?: Partial<SymbolMappingConfig>): SymbolMappingResult {
  const symbols = symbolAnalyzer.analyzeText(text);
  const engine = new SAIPrimeMappingEngine(config);
  return engine.generateMappings(symbols);
}

export function optimizeExistingMappings(
  mappings: PrimeMapping[], 
  criteria: OptimizationCriteria
): PrimeMapping[] {
  const engine = new SAIPrimeMappingEngine();
  return engine.optimizeMappings(mappings, criteria);
}

// Export singleton instance
export const mappingEngine = new SAIPrimeMappingEngine();