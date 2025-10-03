// Dataset Analytics and Statistics Library
import { TrainingExample } from '@/types/sai';
import { 
  DatasetStatistics, 
  DatasetComplexity, 
  ProcessingResults,
  SymbolMappingResult,
  PrimeAssignmentResult,
  EntropyAnalysisResult,
  PatternAnalysisResult 
} from './types';

export class DatasetAnalyzer {
  // Main analysis entry point
  analyzeDataset(examples: TrainingExample[]): ProcessingResults {
    const text = this.extractText(examples);
    
    return {
      symbolMappings: this.analyzeSymbolMappings(text),
      primeAssignments: this.generatePrimeAssignments(text),
      entropyAnalysis: this.analyzeEntropy(text),
      patternAnalysis: this.analyzePatterns(text),
      qualityScore: this.calculateQualityScore(examples),
      recommendations: this.generateRecommendations(examples, text)
    };
  }

  // Generate comprehensive statistics
  generateStatistics(examples: TrainingExample[]): DatasetStatistics {
    const text = this.extractText(examples);
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    // Word frequency analysis
    const wordCounts = new Map<string, number>();
    words.forEach(word => {
      wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
    });

    const sortedWords = Array.from(wordCounts.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 100);

    const mostCommonWords = sortedWords.map(([word, count]) => ({
      word,
      count,
      frequency: count / words.length
    }));

    // Character distribution
    const charCounts = new Map<string, number>();
    for (const char of text) {
      charCounts.set(char, (charCounts.get(char) || 0) + 1);
    }

    const characterDistribution: Record<string, number> = {};
    charCounts.forEach((count, char) => {
      characterDistribution[char] = count / text.length;
    });

    return {
      totalCharacters: text.length,
      totalWords: words.length,
      totalSentences: sentences.length,
      averageWordsPerSentence: words.length / sentences.length,
      averageCharactersPerWord: text.length / words.length,
      mostCommonWords,
      characterDistribution,
      languageDetection: this.detectLanguage(text)
    };
  }

  // Calculate dataset complexity
  calculateComplexity(examples: TrainingExample[]): DatasetComplexity {
    const text = this.extractText(examples);
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);

    // Lexical complexity (vocabulary richness)
    const uniqueWords = new Set(words);
    const lexical = Math.min(1, uniqueWords.size / words.length * 10);

    // Syntactic complexity (sentence structure variety)
    const avgSentenceLength = words.length / sentences.length;
    const sentenceLengthVariance = this.calculateVariance(
      sentences.map(s => s.split(/\s+/).length)
    );
    const syntactic = Math.min(1, (avgSentenceLength / 20) * (sentenceLengthVariance / 100));

    // Semantic complexity (concept diversity)
    const conceptDiversity = this.calculateConceptDiversity(examples);
    const semantic = Math.min(1, conceptDiversity);

    // Overall complexity
    const overall = (lexical * 0.3) + (syntactic * 0.3) + (semantic * 0.4);

    return {
      lexical,
      syntactic,
      semantic,
      overall
    };
  }

  // Symbol mapping analysis
  private analyzeSymbolMappings(text: string): SymbolMappingResult[] {
    const symbols = new Map<string, { count: number; contexts: Set<string> }>();
    
    // Analyze character frequency and context
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (/[a-zA-Z0-9]/.test(char)) {
        if (!symbols.has(char)) {
          symbols.set(char, { count: 0, contexts: new Set() });
        }
        
        const data = symbols.get(char)!;
        data.count++;
        
        // Extract context (3 chars before and after)
        const context = text.slice(Math.max(0, i - 3), i + 4);
        data.contexts.add(context);
      }
    }

    const totalChars = Array.from(symbols.values()).reduce((sum, data) => sum + data.count, 0);
    const primes = this.generatePrimes(symbols.size);

    return Array.from(symbols.entries()).map(([symbol, data], index) => ({
      symbol,
      unicode: symbol.charCodeAt(0).toString(16).padStart(4, '0'),
      frequency: data.count / totalChars,
      entropy: this.calculateSymbolEntropy(symbol, text),
      contexts: Array.from(data.contexts).slice(0, 10),
      suggestedPrime: primes[index] || 2
    }));
  }

  // Prime assignment generation
  private generatePrimeAssignments(text: string): PrimeAssignmentResult[] {
    const symbolMappings = this.analyzeSymbolMappings(text);
    const primes = this.generatePrimes(symbolMappings.length * 2);

    return symbolMappings.map(mapping => {
      const alternatives = [];
      
      // Primary assignment based on frequency
      const primaryPrime = primes[Math.floor(mapping.frequency * primes.length)];
      
      // Alternative assignments
      alternatives.push({
        prime: primaryPrime,
        score: 0.9,
        reason: 'Frequency-based optimal assignment'
      });

      // Unicode-based assignment
      const unicodePrime = primes[mapping.symbol.charCodeAt(0) % primes.length];
      alternatives.push({
        prime: unicodePrime,
        score: 0.7,
        reason: 'Unicode value correspondence'
      });

      // Entropy-based assignment
      const entropyPrime = primes[Math.floor(mapping.entropy * primes.length)];
      alternatives.push({
        prime: entropyPrime,
        score: 0.8,
        reason: 'Entropy-optimized assignment'
      });

      return {
        symbol: mapping.symbol,
        assignedPrime: primaryPrime,
        confidence: 0.85,
        alternatives: alternatives.slice(0, 3)
      };
    });
  }

  // Entropy analysis
  private analyzeEntropy(text: string): EntropyAnalysisResult {
    const symbols = this.analyzeSymbolMappings(text);
    const symbolEntropies: Record<string, number> = {};
    
    symbols.forEach(mapping => {
      symbolEntropies[mapping.symbol] = mapping.entropy;
    });

    const entropies = Object.values(symbolEntropies);
    const overallEntropy = entropies.reduce((sum, e) => sum + e, 0) / entropies.length;

    const distribution = {
      low: entropies.filter(e => e < 0.3).length,
      medium: entropies.filter(e => e >= 0.3 && e <= 0.7).length,
      high: entropies.filter(e => e > 0.7).length
    };

    const recommendations = {
      filterLowEntropy: distribution.low > entropies.length * 0.3,
      suggestedThreshold: overallEntropy * 0.8,
      qualityIssues: []
    };

    if (overallEntropy < 0.4) {
      recommendations.qualityIssues.push('Low overall entropy suggests repetitive content');
    }
    
    if (distribution.low > entropies.length * 0.5) {
      recommendations.qualityIssues.push('Many low-entropy symbols may indicate poor data quality');
    }

    return {
      overallEntropy,
      symbolEntropies,
      distribution,
      recommendations
    };
  }

  // Pattern analysis
  private analyzePatterns(text: string): PatternAnalysisResult {
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    
    // N-gram analysis
    const unigrams: Record<string, number> = {};
    const bigrams: Record<string, number> = {};
    const trigrams: Record<string, number> = {};

    words.forEach(word => {
      unigrams[word] = (unigrams[word] || 0) + 1;
    });

    for (let i = 0; i < words.length - 1; i++) {
      const bigram = `${words[i]} ${words[i + 1]}`;
      bigrams[bigram] = (bigrams[bigram] || 0) + 1;
    }

    for (let i = 0; i < words.length - 2; i++) {
      const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      trigrams[trigram] = (trigrams[trigram] || 0) + 1;
    }

    // Repeating patterns
    const patterns = this.findRepeatingPatterns(text);

    // Structural patterns
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = words.length / sentences.length;
    
    const punctuationUsage: Record<string, number> = {};
    const punctuation = text.match(/[.!?,:;]/g) || [];
    punctuation.forEach(p => {
      punctuationUsage[p] = (punctuationUsage[p] || 0) + 1;
    });

    const capitalLetters = text.match(/[A-Z]/g) || [];
    const capitalizationPatterns = capitalLetters.length / text.length;

    return {
      repeatingPatterns: patterns,
      nGramAnalysis: { unigrams, bigrams, trigrams },
      structuralPatterns: {
        avgSentenceLength,
        punctuationUsage,
        capitalizationPatterns
      }
    };
  }

  // Helper methods
  private extractText(examples: TrainingExample[]): string {
    return examples.map(ex => `${ex.input} ${ex.output}`).join(' ');
  }

  private calculateSymbolEntropy(symbol: string, text: string): number {
    const occurrences = (text.match(new RegExp(symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    const probability = occurrences / text.length;
    return probability > 0 ? -probability * Math.log2(probability) : 0;
  }

  private generatePrimes(count: number): number[] {
    const primes: number[] = [];
    let num = 2;
    
    while (primes.length < count) {
      if (this.isPrime(num)) {
        primes.push(num);
      }
      num++;
    }
    
    return primes;
  }

  private isPrime(num: number): boolean {
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) return false;
    }
    return true;
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
    const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
    return squaredDiffs.reduce((sum, sq) => sum + sq, 0) / numbers.length;
  }

  private calculateConceptDiversity(examples: TrainingExample[]): number {
    // Simple concept diversity based on unique word pairs and semantic patterns
    const concepts = new Set<string>();
    
    examples.forEach(example => {
      const inputWords = example.input.toLowerCase().match(/\b\w+\b/g) || [];
      const outputWords = example.output.toLowerCase().match(/\b\w+\b/g) || [];
      
      // Add unique word combinations as concepts
      for (let i = 0; i < inputWords.length - 1; i++) {
        concepts.add(`${inputWords[i]}-${inputWords[i + 1]}`);
      }
      
      for (let i = 0; i < outputWords.length - 1; i++) {
        concepts.add(`${outputWords[i]}-${outputWords[i + 1]}`);
      }
    });
    
    return Math.min(1, concepts.size / (examples.length * 5));
  }

  private detectLanguage(text: string): { language: string; confidence: number } {
    // Simple language detection based on character patterns
    const english = /[a-zA-Z]/.test(text);
    const hasCommonEnglishWords = /\b(the|and|or|but|in|on|at|to|for|of|with|by)\b/i.test(text);
    
    if (english && hasCommonEnglishWords) {
      return { language: 'en', confidence: 0.8 };
    } else if (english) {
      return { language: 'en', confidence: 0.6 };
    }
    
    return { language: 'unknown', confidence: 0.1 };
  }

  private findRepeatingPatterns(text: string): Array<{ pattern: string; frequency: number; examples: string[] }> {
    const patterns = new Map<string, { count: number; examples: Set<string> }>();
    const words = text.split(/\s+/);
    
    // Find repeating 2-4 word patterns
    for (let length = 2; length <= 4; length++) {
      for (let i = 0; i <= words.length - length; i++) {
        const pattern = words.slice(i, i + length).join(' ').toLowerCase();
        
        if (!patterns.has(pattern)) {
          patterns.set(pattern, { count: 0, examples: new Set() });
        }
        
        const data = patterns.get(pattern)!;
        data.count++;
        
        // Store context as example
        const context = words.slice(Math.max(0, i - 2), i + length + 2).join(' ');
        data.examples.add(context);
      }
    }
    
    // Return only patterns that appear multiple times
    return Array.from(patterns.entries())
      .filter(([, data]) => data.count > 1)
      .map(([pattern, data]) => ({
        pattern,
        frequency: data.count,
        examples: Array.from(data.examples).slice(0, 3)
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 20);
  }

  calculateQualityScore(examples: TrainingExample[]): number {
    let score = 1.0;
    
    // Penalize for very short examples
    const shortExamples = examples.filter(ex => 
      (ex.input?.length || 0) < 10 || (ex.output?.length || 0) < 10
    );
    score -= (shortExamples.length / examples.length) * 0.3;
    
    // Penalize for duplicates
    const duplicates = this.findDuplicates(examples);
    score -= (duplicates / examples.length) * 0.2;
    
    // Penalize for high input/output similarity
    const highSimilarity = examples.filter(ex => 
      this.calculateSimilarity(ex.input, ex.output) > 0.9
    );
    score -= (highSimilarity.length / examples.length) * 0.2;
    
    // Reward for diversity
    const complexity = this.calculateComplexity(examples);
    score += complexity.overall * 0.3;
    
    return Math.max(0, Math.min(1, score));
  }

  private generateRecommendations(examples: TrainingExample[], text: string): string[] {
    const recommendations: string[] = [];
    const stats = this.generateStatistics(examples);
    const complexity = this.calculateComplexity(examples);
    
    if (examples.length < 100) {
      recommendations.push('Consider adding more training examples for better model performance');
    }
    
    if (complexity.lexical < 0.3) {
      recommendations.push('Increase vocabulary diversity to improve symbolic learning');
    }
    
    if (complexity.syntactic < 0.3) {
      recommendations.push('Add more varied sentence structures for better pattern recognition');
    }
    
    if (stats.averageWordsPerSentence < 5) {
      recommendations.push('Consider longer, more complex examples for richer training data');
    }
    
    const duplicates = this.findDuplicates(examples);
    if (duplicates > examples.length * 0.1) {
      recommendations.push('Remove duplicate examples to improve training efficiency');
    }
    
    return recommendations;
  }

  private findDuplicates(examples: TrainingExample[]): number {
    const seen = new Set<string>();
    let duplicates = 0;
    
    examples.forEach(example => {
      const key = `${example.input}:${example.output}`;
      if (seen.has(key)) {
        duplicates++;
      } else {
        seen.add(key);
      }
    });
    
    return duplicates;
  }

  private calculateSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;
    
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }
}

// Export singleton instance
export const datasetAnalyzer = new DatasetAnalyzer();

// Utility functions
export function calculateDatasetQuality(examples: TrainingExample[]): {
  score: number;
  issues: string[];
  strengths: string[];
} {
  const analyzer = new DatasetAnalyzer();
  const score = analyzer.calculateQualityScore(examples);
  const complexity = analyzer.calculateComplexity(examples);
  const stats = analyzer.generateStatistics(examples);
  
  const issues: string[] = [];
  const strengths: string[] = [];
  
  if (score < 0.6) issues.push('Overall data quality is below recommended threshold');
  if (complexity.lexical < 0.4) issues.push('Limited vocabulary diversity');
  if (complexity.syntactic < 0.4) issues.push('Simple sentence structures');
  if (stats.totalWords < 1000) issues.push('Dataset may be too small for effective training');
  
  if (score > 0.8) strengths.push('High overall data quality');
  if (complexity.lexical > 0.7) strengths.push('Rich vocabulary diversity');
  if (complexity.syntactic > 0.7) strengths.push('Complex sentence structures');
  if (stats.totalWords > 10000) strengths.push('Substantial dataset size');
  
  return { score, issues, strengths };
}