// SAI Core Types for Symbol Mapping and Prime Encoding

export interface PrimeNumber {
  value: number;
  index: number;
  isPrime: boolean;
}

export interface SymbolInfo {
  symbol: string;
  unicode: number;
  unicodeHex: string;
  frequency: number;
  entropy: number;
  contexts: string[];
  category: SymbolCategory;
  properties: SymbolProperties;
}

export interface SymbolProperties {
  isAlphabetic: boolean;
  isNumeric: boolean;
  isPunctuation: boolean;
  isWhitespace: boolean;
  isControl: boolean;
  isEmoji: boolean;
  caseType?: 'upper' | 'lower' | 'mixed';
  script?: string; // Unicode script (Latin, Cyrillic, etc.)
}

export type SymbolCategory = 
  | 'letter'
  | 'number'
  | 'punctuation'
  | 'symbol'
  | 'separator'
  | 'mark'
  | 'other';

export interface PrimeMapping {
  symbol: string;
  prime: number;
  signature: string;
  confidence: number;
  alternatives: Array<{
    prime: number;
    score: number;
    reason: string;
  }>;
  metadata: PrimeMappingMetadata;
}

export interface PrimeMappingMetadata {
  assignmentMethod: AssignmentMethod;
  timestamp: string;
  contextWeight: number;
  frequencyWeight: number;
  entropyWeight: number;
  unicodeWeight: number;
  totalScore: number;
}

export type AssignmentMethod = 
  | 'frequency_based'
  | 'entropy_based'
  | 'unicode_based'
  | 'context_based'
  | 'hybrid'
  | 'manual';

export interface SymbolMappingConfig {
  maxSymbols: number;
  primeRange: {
    min: number;
    max: number;
  };
  assignmentWeights: {
    frequency: number;
    entropy: number;
    unicode: number;
    context: number;
  };
  entropyThreshold: number;
  includeWhitespace: boolean;
  includePunctuation: boolean;
  includeEmoji: boolean;
  caseSensitive: boolean;
  normalizeUnicode: boolean;
}

export interface EntropyCalculation {
  symbol: string;
  probability: number;
  entropy: number;
  information: number; // -log2(probability)
  context: {
    totalOccurrences: number;
    uniqueContexts: number;
    averageContextLength: number;
    contextEntropy: number;
  };
}

export interface PrimeSignature {
  symbol: string;
  prime: number;
  signature: string;
  hash: string;
  verification: {
    isValid: boolean;
    checksum: string;
    algorithm: string;
  };
}

export interface SymbolFrequencyAnalysis {
  symbol: string;
  count: number;
  frequency: number;
  rank: number;
  distribution: {
    positions: number[];
    clusters: Array<{
      start: number;
      end: number;
      density: number;
    }>;
    patterns: string[];
  };
}

export interface ContextAnalysis {
  symbol: string;
  beforeContexts: Map<string, number>;
  afterContexts: Map<string, number>;
  surroundingContexts: Map<string, number>;
  nGramContexts: {
    bigrams: Map<string, number>;
    trigrams: Map<string, number>;
  };
  positionalPatterns: {
    startOfWord: number;
    endOfWord: number;
    middleOfWord: number;
    standalone: number;
  };
}

export interface MappingQuality {
  symbol: string;
  qualityScore: number; // 0-1
  metrics: {
    uniqueness: number;
    consistency: number;
    efficiency: number;
    distribution: number;
  };
  issues: QualityIssue[];
  recommendations: string[];
}

export interface QualityIssue {
  type: QualityIssueType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  affectedSymbols: string[];
  suggestion?: string;
}

export type QualityIssueType = 
  | 'duplicate_prime'
  | 'low_entropy'
  | 'poor_distribution'
  | 'context_conflict'
  | 'frequency_mismatch'
  | 'unicode_overlap';

export interface SymbolMappingResult {
  success: boolean;
  totalSymbols: number;
  mappedSymbols: number;
  skippedSymbols: number;
  mappings: PrimeMapping[];
  signatures: PrimeSignature[];
  quality: {
    overallScore: number;
    distribution: MappingQuality[];
    issues: QualityIssue[];
  };
  statistics: {
    primeUsage: Map<number, string[]>;
    entropyDistribution: number[];
    frequencyDistribution: number[];
    categoryDistribution: Map<SymbolCategory, number>;
  };
  metadata: {
    processingTime: number;
    config: SymbolMappingConfig;
    timestamp: string;
    version: string;
  };
}

export interface PrimeGenerator {
  generatePrimes(limit: number): PrimeNumber[];
  isPrime(n: number): boolean;
  nextPrime(n: number): number;
  primeFactors(n: number): number[];
  sieveOfEratosthenes(limit: number): boolean[];
}

export interface SymbolAnalyzer {
  analyzeText(text: string): SymbolInfo[];
  calculateFrequencies(text: string): Map<string, number>;
  calculateEntropy(symbols: string[]): Map<string, number>;
  analyzeContexts(text: string, windowSize?: number): Map<string, ContextAnalysis>;
  categorizeSymbol(symbol: string): SymbolCategory;
  getSymbolProperties(symbol: string): SymbolProperties;
}

export interface PrimeMappingEngine {
  generateMappings(
    symbols: SymbolInfo[], 
    config: SymbolMappingConfig
  ): SymbolMappingResult;
  
  optimizeMappings(
    mappings: PrimeMapping[], 
    criteria: OptimizationCriteria
  ): PrimeMapping[];
  
  validateMappings(mappings: PrimeMapping[]): QualityIssue[];
  
  exportMappings(
    mappings: PrimeMapping[], 
    format: ExportFormat
  ): string;
  
  importMappings(
    data: string, 
    format: ExportFormat
  ): PrimeMapping[];
}

export interface OptimizationCriteria {
  prioritizeFrequency: boolean;
  prioritizeEntropy: boolean;
  minimizeCollisions: boolean;
  balanceDistribution: boolean;
  preserveContext: boolean;
  weights: {
    frequency: number;
    entropy: number;
    distribution: number;
    context: number;
  };
}

export type ExportFormat = 
  | 'json'
  | 'csv'
  | 'binary'
  | 'xml'
  | 'yaml';

// Training-related types
export interface TrainingContext {
  engineId: string;
  sessionId: string;
  mappings: PrimeMapping[];
  config: SymbolMappingConfig;
  progress: {
    currentEpoch: number;
    totalEpochs: number;
    processedExamples: number;
    totalExamples: number;
  };
  metrics: TrainingMetrics;
}

export interface TrainingMetrics {
  mappingAccuracy: number;
  encodingEfficiency: number;
  entropyReduction: number;
  compressionRatio: number;
  convergenceRate: number;
  stabilityScore: number;
  customMetrics: Record<string, number>;
}

// Encoding/Decoding types
export interface EncodingResult {
  originalText: string;
  encodedSignature: string;
  primeProducts: number[];
  compressionRatio: number;
  encodingTime: number;
  metadata: {
    symbolCount: number;
    uniqueSymbols: number;
    averagePrime: number;
    maxPrime: number;
    algorithm: string;
  };
}

export interface DecodingResult {
  encodedSignature: string;
  decodedText: string;
  accuracy: number;
  decodingTime: number;
  confidence: number;
  issues: DecodingIssue[];
}

export interface DecodingIssue {
  type: 'missing_mapping' | 'ambiguous_prime' | 'corruption_detected';
  position: number;
  prime: number;
  message: string;
  suggestions: string[];
}

// Real-time processing types
export interface StreamingProcessor {
  processChunk(chunk: string): Promise<EncodingResult>;
  getPartialResults(): PrimeMapping[];
  flush(): Promise<SymbolMappingResult>;
  reset(): void;
}

export interface ProcessingStats {
  totalCharacters: number;
  uniqueSymbols: number;
  averageEncodingTime: number;
  throughput: number; // characters per second
  memoryUsage: number;
  cacheHitRate: number;
}