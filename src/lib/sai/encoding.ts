// Text Encoding and Decoding using Prime-based Symbol Mapping
import {
  PrimeMapping,
  EncodingResult,
  DecodingResult,
  DecodingIssue,
  StreamingProcessor,
  ProcessingStats,
  SymbolMappingResult
} from './types';

export class SAIEncoder {
  private mappings: Map<string, PrimeMapping> = new Map();
  private reverseMappings: Map<number, PrimeMapping> = new Map();

  constructor(mappings: PrimeMapping[]) {
    this.loadMappings(mappings);
  }

  // Load symbol mappings for encoding/decoding
  loadMappings(mappings: PrimeMapping[]): void {
    this.mappings.clear();
    this.reverseMappings.clear();

    for (const mapping of mappings) {
      this.mappings.set(mapping.symbol, mapping);
      this.reverseMappings.set(mapping.prime, mapping);
    }
  }

  // Encode text to prime-based signature
  encode(text: string): EncodingResult {
    const startTime = Date.now();
    const primeProducts: number[] = [];
    const unmappedSymbols: string[] = [];
    let symbolCount = 0;
    const uniqueSymbols = new Set<string>();

    // Process each character
    for (const char of text) {
      symbolCount++;
      uniqueSymbols.add(char);

      const mapping = this.mappings.get(char);
      if (mapping) {
        primeProducts.push(mapping.prime);
      } else {
        unmappedSymbols.push(char);
        // Use character code as fallback
        primeProducts.push(char.charCodeAt(0));
      }
    }

    // Generate encoded signature
    const encodedSignature = this.generateSignature(primeProducts);
    
    // Calculate compression metrics
    const originalSize = text.length * 2; // Assume 2 bytes per character (UTF-16)
    const encodedSize = encodedSignature.length;
    const compressionRatio = originalSize > 0 ? encodedSize / originalSize : 1;

    const encodingTime = Date.now() - startTime;

    // Calculate statistics
    const primes = primeProducts.filter(p => this.reverseMappings.has(p));
    const averagePrime = primes.reduce((sum, p) => sum + p, 0) / primes.length;
    const maxPrime = Math.max(...primes);

    return {
      originalText: text,
      encodedSignature,
      primeProducts,
      compressionRatio,
      encodingTime,
      metadata: {
        symbolCount,
        uniqueSymbols: uniqueSymbols.size,
        averagePrime: averagePrime || 0,
        maxPrime: maxPrime || 0,
        algorithm: 'SAI-Prime-v1'
      }
    };
  }

  // Decode prime-based signature back to text
  decode(encodedSignature: string): DecodingResult {
    const startTime = Date.now();
    const issues: DecodingIssue[] = [];
    
    try {
      // Parse the encoded signature to extract prime products
      const primeProducts = this.parseSignature(encodedSignature);
      let decodedText = '';
      let successfulMappings = 0;

      // Decode each prime back to its symbol
      for (let i = 0; i < primeProducts.length; i++) {
        const prime = primeProducts[i];
        const mapping = this.reverseMappings.get(prime);

        if (mapping) {
          decodedText += mapping.symbol;
          successfulMappings++;
        } else {
          // Try to decode as character code fallback
          if (prime < 65536) { // Valid Unicode range
            decodedText += String.fromCharCode(prime);
            issues.push({
              type: 'missing_mapping',
              position: i,
              prime,
              message: `No mapping found for prime ${prime}, using character code fallback`,
              suggestions: [`Map prime ${prime} to a symbol`, 'Update mapping dictionary']
            });
          } else {
            decodedText += '?'; // Unknown character placeholder
            issues.push({
              type: 'corruption_detected',
              position: i,
              prime,
              message: `Invalid prime value ${prime} detected`,
              suggestions: ['Check for data corruption', 'Verify encoding integrity']
            });
          }
        }
      }

      const accuracy = successfulMappings / primeProducts.length;
      const confidence = this.calculateConfidence(accuracy, issues.length);
      const decodingTime = Date.now() - startTime;

      return {
        encodedSignature,
        decodedText,
        accuracy,
        decodingTime,
        confidence,
        issues
      };

    } catch (error) {
      return {
        encodedSignature,
        decodedText: '',
        accuracy: 0,
        decodingTime: Date.now() - startTime,
        confidence: 0,
        issues: [{
          type: 'corruption_detected',
          position: 0,
          prime: 0,
          message: `Decoding failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          suggestions: ['Verify signature format', 'Check for corruption']
        }]
      };
    }
  }

  // Verify encoding integrity
  verifyEncoding(originalText: string, encodedSignature: string): {
    isValid: boolean;
    accuracy: number;
    issues: string[];
  } {
    const encoded = this.encode(originalText);
    const decoded = this.decode(encodedSignature);
    
    const isValid = encoded.encodedSignature === encodedSignature;
    const accuracy = decoded.accuracy;
    const issues: string[] = [];

    if (!isValid) {
      issues.push('Encoded signature does not match expected result');
    }

    if (decoded.decodedText !== originalText) {
      issues.push('Decoded text does not match original');
    }

    if (decoded.issues.length > 0) {
      issues.push(`${decoded.issues.length} decoding issues found`);
    }

    return { isValid, accuracy, issues };
  }

  // Get encoding statistics
  getEncodingStats(text: string): {
    mappingCoverage: number;
    unmappedSymbols: string[];
    efficiency: number;
    estimatedCompressionRatio: number;
  } {
    const symbols = Array.from(new Set(text));
    const mappedSymbols = symbols.filter(s => this.mappings.has(s));
    const unmappedSymbols = symbols.filter(s => !this.mappings.has(s));
    
    const mappingCoverage = mappedSymbols.length / symbols.length;
    
    // Calculate efficiency based on prime sizes used
    const primes = mappedSymbols.map(s => this.mappings.get(s)!.prime);
    const averagePrime = primes.reduce((sum, p) => sum + p, 0) / primes.length;
    const efficiency = 1 / Math.log(averagePrime || 2); // Smaller primes = more efficient

    // Estimate compression ratio
    const originalSize = text.length * 2; // UTF-16
    const estimatedEncodedSize = this.estimateEncodedSize(text);
    const estimatedCompressionRatio = estimatedEncodedSize / originalSize;

    return {
      mappingCoverage,
      unmappedSymbols,
      efficiency,
      estimatedCompressionRatio
    };
  }

  // Private helper methods
  private generateSignature(primeProducts: number[]): string {
    // Convert prime products to a compact string representation
    // Using base-64 encoding for efficiency
    const buffer = new ArrayBuffer(primeProducts.length * 4);
    const view = new DataView(buffer);
    
    primeProducts.forEach((prime, index) => {
      view.setUint32(index * 4, prime);
    });

    const uint8Array = new Uint8Array(buffer);
    return btoa(String.fromCharCode(...uint8Array));
  }

  private parseSignature(signature: string): number[] {
    try {
      const binaryString = atob(signature);
      const bytes = new Uint8Array(binaryString.length);
      
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const buffer = bytes.buffer;
      const view = new DataView(buffer);
      const primeProducts: number[] = [];

      for (let i = 0; i < buffer.byteLength; i += 4) {
        if (i + 3 < buffer.byteLength) {
          primeProducts.push(view.getUint32(i));
        }
      }

      return primeProducts;
    } catch (error) {
      throw new Error(`Invalid signature format: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private calculateConfidence(accuracy: number, issueCount: number): number {
    // Base confidence on accuracy and number of issues
    let confidence = accuracy;
    
    // Reduce confidence based on issues
    confidence -= (issueCount * 0.1);
    
    return Math.max(0, Math.min(1, confidence));
  }

  private estimateEncodedSize(text: string): number {
    // Estimate the size of encoded text based on prime distribution
    const symbols = Array.from(text);
    let totalBits = 0;

    for (const symbol of symbols) {
      const mapping = this.mappings.get(symbol);
      if (mapping) {
        // Estimate bits needed for this prime
        totalBits += Math.ceil(Math.log2(mapping.prime));
      } else {
        // Fallback to character code (16 bits)
        totalBits += 16;
      }
    }

    return Math.ceil(totalBits / 8); // Convert to bytes
  }
}

export class SAIStreamingProcessor implements StreamingProcessor {
  private encoder: SAIEncoder;
  private buffer: string = '';
  private partialResults: PrimeMapping[] = [];
  private stats: ProcessingStats;

  constructor(mappings: PrimeMapping[]) {
    this.encoder = new SAIEncoder(mappings);
    this.stats = {
      totalCharacters: 0,
      uniqueSymbols: 0,
      averageEncodingTime: 0,
      throughput: 0,
      memoryUsage: 0,
      cacheHitRate: 0
    };
  }

  async processChunk(chunk: string): Promise<EncodingResult> {
    const startTime = Date.now();
    
    // Add chunk to buffer
    this.buffer += chunk;
    
    // Process complete tokens (words, sentences, etc.)
    const processableText = this.extractProcessableText();
    
    if (processableText) {
      const result = this.encoder.encode(processableText);
      
      // Update statistics
      this.updateStats(result, Date.now() - startTime);
      
      return result;
    }

    // Return empty result if no complete tokens to process
    return {
      originalText: '',
      encodedSignature: '',
      primeProducts: [],
      compressionRatio: 1,
      encodingTime: 0,
      metadata: {
        symbolCount: 0,
        uniqueSymbols: 0,
        averagePrime: 0,
        maxPrime: 0,
        algorithm: 'SAI-Prime-v1'
      }
    };
  }

  getPartialResults(): PrimeMapping[] {
    return [...this.partialResults];
  }

  async flush(): Promise<SymbolMappingResult> {
    // Process any remaining buffer content
    if (this.buffer.trim()) {
      const result = this.encoder.encode(this.buffer);
      this.buffer = '';
      
      // Convert EncodingResult to SymbolMappingResult format
      return {
        success: true,
        totalSymbols: result.metadata.symbolCount,
        mappedSymbols: result.metadata.symbolCount - (result.originalText.length - result.primeProducts.length),
        skippedSymbols: result.originalText.length - result.primeProducts.length,
        mappings: [],
        signatures: [],
        quality: {
          overallScore: result.compressionRatio < 1 ? 0.9 : 0.7,
          distribution: [],
          issues: []
        },
        statistics: {
          primeUsage: new Map(),
          entropyDistribution: [],
          frequencyDistribution: [],
          categoryDistribution: new Map()
        },
        metadata: {
          processingTime: result.encodingTime,
          config: {
            maxSymbols: 10000,
            primeRange: { min: 2, max: 1000000 },
            assignmentWeights: { frequency: 1, entropy: 1, unicode: 1, context: 1 },
            entropyThreshold: 0.5,
            includeWhitespace: true,
            includePunctuation: true,
            includeEmoji: false,
            caseSensitive: true,
            normalizeUnicode: false
          },
          timestamp: new Date().toISOString(),
          version: '1.0.0'
        }
      };
    }
    
    return {
      success: true,
      totalSymbols: 0,
      mappedSymbols: 0,
      skippedSymbols: 0,
      mappings: [],
      signatures: [],
      quality: {
        overallScore: 1.0,
        distribution: [],
        issues: []
      },
      statistics: {
        primeUsage: new Map(),
        entropyDistribution: [],
        frequencyDistribution: [],
        categoryDistribution: new Map()
      },
      metadata: {
        processingTime: 0,
        config: {
          maxSymbols: 10000,
          primeRange: { min: 2, max: 1000000 },
          assignmentWeights: { frequency: 1, entropy: 1, unicode: 1, context: 1 },
          entropyThreshold: 0.5,
          includeWhitespace: true,
          includePunctuation: true,
          includeEmoji: false,
          caseSensitive: true,
          normalizeUnicode: false
        },
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      }
    };
  }

  reset(): void {
    this.buffer = '';
    this.partialResults = [];
    this.stats = {
      totalCharacters: 0,
      uniqueSymbols: 0,
      averageEncodingTime: 0,
      throughput: 0,
      memoryUsage: 0,
      cacheHitRate: 0
    };
  }

  getStats(): ProcessingStats {
    return { ...this.stats };
  }

  // Private methods
  private extractProcessableText(): string {
    // Extract complete sentences or paragraphs for processing
    const sentences = this.buffer.match(/[.!?]+/g);
    
    if (sentences && sentences.length > 0) {
      const lastSentenceIndex = this.buffer.lastIndexOf(sentences[sentences.length - 1]);
      const processableText = this.buffer.substring(0, lastSentenceIndex + sentences[sentences.length - 1].length);
      this.buffer = this.buffer.substring(lastSentenceIndex + sentences[sentences.length - 1].length);
      return processableText;
    }

    return '';
  }

  private updateStats(result: EncodingResult, processingTime: number): void {
    this.stats.totalCharacters += result.metadata.symbolCount;
    this.stats.uniqueSymbols = Math.max(this.stats.uniqueSymbols, result.metadata.uniqueSymbols);
    
    // Update average encoding time (rolling average)
    const alpha = 0.1; // Smoothing factor
    this.stats.averageEncodingTime = alpha * processingTime + (1 - alpha) * this.stats.averageEncodingTime;
    
    // Calculate throughput (characters per second)
    this.stats.throughput = this.stats.totalCharacters / (this.stats.averageEncodingTime / 1000);
    
    // Estimate memory usage (simplified)
    this.stats.memoryUsage = this.buffer.length * 2; // UTF-16 encoding
  }
}

// Utility functions
export function encodeText(text: string, mappings: PrimeMapping[]): EncodingResult {
  const encoder = new SAIEncoder(mappings);
  return encoder.encode(text);
}

export function decodeSignature(signature: string, mappings: PrimeMapping[]): DecodingResult {
  const encoder = new SAIEncoder(mappings);
  return encoder.decode(signature);
}

export function createStreamingProcessor(mappings: PrimeMapping[]): SAIStreamingProcessor {
  return new SAIStreamingProcessor(mappings);
}

// Export classes for direct use
// SAIEncoder is already exported above