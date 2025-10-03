// Entropy Calculation and Information Theory for SAI Symbol Analysis
import { 
  EntropyCalculation, 
  SymbolInfo, 
  ContextAnalysis, 
  SymbolFrequencyAnalysis 
} from './types';

export class SAIEntropyCalculator {
  
  // Calculate Shannon entropy for a set of symbols
  calculateShannonEntropy(frequencies: Map<string, number>): number {
    const total = Array.from(frequencies.values()).reduce((sum, freq) => sum + freq, 0);
    
    if (total === 0) return 0;
    
    let entropy = 0;
    for (const frequency of frequencies.values()) {
      if (frequency > 0) {
        const probability = frequency / total;
        entropy -= probability * Math.log2(probability);
      }
    }
    
    return entropy;
  }

  // Calculate detailed entropy information for each symbol
  calculateSymbolEntropies(
    symbols: SymbolInfo[], 
    frequencyAnalysis: Map<string, SymbolFrequencyAnalysis>
  ): Map<string, EntropyCalculation> {
    const entropyMap = new Map<string, EntropyCalculation>();
    
    // Calculate total occurrences for probability calculation
    const totalOccurrences = Array.from(frequencyAnalysis.values())
      .reduce((sum, analysis) => sum + analysis.count, 0);
    
    for (const symbol of symbols) {
      const analysis = frequencyAnalysis.get(symbol.symbol);
      if (!analysis) continue;
      
      const probability = analysis.count / totalOccurrences;
      const information = probability > 0 ? -Math.log2(probability) : 0;
      const entropy = probability * information;
      
      // Calculate context-based entropy
      const contextEntropy = this.calculateContextEntropy(symbol);
      
      entropyMap.set(symbol.symbol, {
        symbol: symbol.symbol,
        probability,
        entropy,
        information,
        context: {
          totalOccurrences: analysis.count,
          uniqueContexts: symbol.contexts.length,
          averageContextLength: this.calculateAverageContextLength(symbol.contexts),
          contextEntropy
        }
      });
    }
    
    return entropyMap;
  }

  // Calculate conditional entropy for symbol contexts
  calculateConditionalEntropy(
    contextAnalysis: Map<string, ContextAnalysis>
  ): Map<string, number> {
    const conditionalEntropies = new Map<string, number>();
    
    for (const [symbol, analysis] of contextAnalysis) {
      // Calculate H(Y|X) - entropy of symbol given its context
      let conditionalEntropy = 0;
      const totalContexts = this.getTotalContextCount(analysis);
      
      // For each context, calculate P(context) * H(symbol|context)
      for (const [context, count] of analysis.surroundingContexts) {
        const contextProbability = count / totalContexts;
        const symbolGivenContext = this.calculateSymbolEntropyGivenContext(
          symbol, 
          context, 
          contextAnalysis
        );
        conditionalEntropy += contextProbability * symbolGivenContext;
      }
      
      conditionalEntropies.set(symbol, conditionalEntropy);
    }
    
    return conditionalEntropies;
  }

  // Calculate mutual information between symbols and their contexts
  calculateMutualInformation(
    symbolEntropies: Map<string, EntropyCalculation>,
    conditionalEntropies: Map<string, number>
  ): Map<string, number> {
    const mutualInformation = new Map<string, number>();
    
    for (const [symbol, entropyCalc] of symbolEntropies) {
      const symbolEntropy = entropyCalc.entropy;
      const conditionalEntropy = conditionalEntropies.get(symbol) || 0;
      
      // I(X;Y) = H(X) - H(X|Y)
      const mutualInfo = symbolEntropy - conditionalEntropy;
      mutualInformation.set(symbol, Math.max(0, mutualInfo));
    }
    
    return mutualInformation;
  }

  // Calculate cross-entropy between two probability distributions
  calculateCrossEntropy(
    distribution1: Map<string, number>,
    distribution2: Map<string, number>
  ): number {
    const total1 = Array.from(distribution1.values()).reduce((sum, v) => sum + v, 0);
    const total2 = Array.from(distribution2.values()).reduce((sum, v) => sum + v, 0);
    
    if (total1 === 0 || total2 === 0) return Infinity;
    
    let crossEntropy = 0;
    
    for (const [symbol, count1] of distribution1) {
      const prob1 = count1 / total1;
      const count2 = distribution2.get(symbol) || 0;
      const prob2 = count2 / total2;
      
      if (prob1 > 0 && prob2 > 0) {
        crossEntropy -= prob1 * Math.log2(prob2);
      } else if (prob1 > 0 && prob2 === 0) {
        return Infinity; // Infinite cross-entropy when support differs
      }
    }
    
    return crossEntropy;
  }

  // Calculate Kullback-Leibler divergence
  calculateKLDivergence(
    distribution1: Map<string, number>,
    distribution2: Map<string, number>
  ): number {
    const entropy1 = this.calculateShannonEntropy(distribution1);
    const crossEntropy = this.calculateCrossEntropy(distribution1, distribution2);
    
    if (crossEntropy === Infinity) return Infinity;
    
    return crossEntropy - entropy1;
  }

  // Calculate Jensen-Shannon divergence (symmetric version of KL divergence)
  calculateJSDivergence(
    distribution1: Map<string, number>,
    distribution2: Map<string, number>
  ): number {
    // Create average distribution M = (P + Q) / 2
    const averageDistribution = new Map<string, number>();
    const allSymbols = new Set([...distribution1.keys(), ...distribution2.keys()]);
    
    for (const symbol of allSymbols) {
      const count1 = distribution1.get(symbol) || 0;
      const count2 = distribution2.get(symbol) || 0;
      averageDistribution.set(symbol, (count1 + count2) / 2);
    }
    
    // JS(P,Q) = 1/2 * D(P||M) + 1/2 * D(Q||M)
    const kl1 = this.calculateKLDivergence(distribution1, averageDistribution);
    const kl2 = this.calculateKLDivergence(distribution2, averageDistribution);
    
    if (kl1 === Infinity || kl2 === Infinity) return Infinity;
    
    return 0.5 * kl1 + 0.5 * kl2;
  }

  // Calculate perplexity from entropy
  calculatePerplexity(entropy: number): number {
    return Math.pow(2, entropy);
  }

  // Calculate compression efficiency based on entropy
  calculateCompressionEfficiency(
    originalEntropy: number,
    compressedEntropy: number
  ): number {
    if (originalEntropy === 0) return 1;
    return 1 - (compressedEntropy / originalEntropy);
  }

  // Analyze entropy distribution across symbol categories
  analyzeEntropyDistribution(
    symbolEntropies: Map<string, EntropyCalculation>,
    symbols: SymbolInfo[]
  ): {
    byCategory: Map<string, { mean: number; variance: number; count: number }>;
    overall: { mean: number; variance: number; min: number; max: number };
    quartiles: number[];
  } {
    const byCategory = new Map<string, { mean: number; variance: number; count: number }>();
    const allEntropies: number[] = [];
    
    // Group entropies by symbol category
    const categoryEntropies = new Map<string, number[]>();
    
    for (const symbol of symbols) {
      const entropyCalc = symbolEntropies.get(symbol.symbol);
      if (entropyCalc) {
        const category = symbol.category;
        const entropy = entropyCalc.entropy;
        
        allEntropies.push(entropy);
        
        if (!categoryEntropies.has(category)) {
          categoryEntropies.set(category, []);
        }
        categoryEntropies.get(category)!.push(entropy);
      }
    }
    
    // Calculate statistics for each category
    for (const [category, entropies] of categoryEntropies) {
      const mean = entropies.reduce((sum, e) => sum + e, 0) / entropies.length;
      const variance = entropies.reduce((sum, e) => sum + Math.pow(e - mean, 2), 0) / entropies.length;
      
      byCategory.set(category, {
        mean,
        variance,
        count: entropies.length
      });
    }
    
    // Calculate overall statistics
    const overallMean = allEntropies.reduce((sum, e) => sum + e, 0) / allEntropies.length;
    const overallVariance = allEntropies.reduce((sum, e) => sum + Math.pow(e - overallMean, 2), 0) / allEntropies.length;
    const min = Math.min(...allEntropies);
    const max = Math.max(...allEntropies);
    
    // Calculate quartiles
    const sortedEntropies = [...allEntropies].sort((a, b) => a - b);
    const quartiles = [
      this.calculatePercentile(sortedEntropies, 25),
      this.calculatePercentile(sortedEntropies, 50),
      this.calculatePercentile(sortedEntropies, 75)
    ];
    
    return {
      byCategory,
      overall: {
        mean: overallMean,
        variance: overallVariance,
        min,
        max
      },
      quartiles
    };
  }

  // Calculate optimal bit allocation based on entropy
  calculateOptimalBitAllocation(
    symbolEntropies: Map<string, EntropyCalculation>
  ): Map<string, number> {
    const bitAllocations = new Map<string, number>();
    
    for (const [symbol, entropyCalc] of symbolEntropies) {
      // Optimal bits = -log2(probability), but we use ceiling for practical allocation
      const optimalBits = Math.ceil(entropyCalc.information);
      bitAllocations.set(symbol, optimalBits);
    }
    
    return bitAllocations;
  }

  // Private helper methods
  private calculateContextEntropy(symbol: SymbolInfo): number {
    if (symbol.contexts.length === 0) return 0;
    
    // Calculate frequency of each context
    const contextFrequencies = new Map<string, number>();
    for (const context of symbol.contexts) {
      contextFrequencies.set(context, (contextFrequencies.get(context) || 0) + 1);
    }
    
    return this.calculateShannonEntropy(contextFrequencies);
  }

  private calculateAverageContextLength(contexts: string[]): number {
    if (contexts.length === 0) return 0;
    
    const totalLength = contexts.reduce((sum, context) => sum + context.length, 0);
    return totalLength / contexts.length;
  }

  private getTotalContextCount(analysis: ContextAnalysis): number {
    return Array.from(analysis.surroundingContexts.values())
      .reduce((sum, count) => sum + count, 0);
  }

  private calculateSymbolEntropyGivenContext(
    symbol: string,
    context: string,
    contextAnalysis: Map<string, ContextAnalysis>
  ): number {
    // This is a simplified calculation - in practice you'd need more sophisticated
    // conditional probability estimation
    const analysis = contextAnalysis.get(symbol);
    if (!analysis) return 0;
    
    const contextCount = analysis.surroundingContexts.get(context) || 0;
    const totalInContext = Array.from(analysis.surroundingContexts.values())
      .reduce((sum, count) => sum + count, 0);
    
    if (totalInContext === 0) return 0;
    
    const probability = contextCount / totalInContext;
    return probability > 0 ? -probability * Math.log2(probability) : 0;
  }

  private calculatePercentile(sortedArray: number[], percentile: number): number {
    const index = (percentile / 100) * (sortedArray.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;
    
    if (upper >= sortedArray.length) return sortedArray[sortedArray.length - 1];
    if (lower < 0) return sortedArray[0];
    
    return sortedArray[lower] * (1 - weight) + sortedArray[upper] * weight;
  }
}

// Utility functions for entropy analysis
export function calculateTextEntropy(text: string): number {
  const frequencies = new Map<string, number>();
  
  for (const char of text) {
    frequencies.set(char, (frequencies.get(char) || 0) + 1);
  }
  
  const calculator = new SAIEntropyCalculator();
  return calculator.calculateShannonEntropy(frequencies);
}

export function compareTextEntropies(text1: string, text2: string): {
  entropy1: number;
  entropy2: number;
  jsDivergence: number;
  similarity: number;
} {
  const frequencies1 = new Map<string, number>();
  const frequencies2 = new Map<string, number>();
  
  for (const char of text1) {
    frequencies1.set(char, (frequencies1.get(char) || 0) + 1);
  }
  
  for (const char of text2) {
    frequencies2.set(char, (frequencies2.get(char) || 0) + 1);
  }
  
  const calculator = new SAIEntropyCalculator();
  const entropy1 = calculator.calculateShannonEntropy(frequencies1);
  const entropy2 = calculator.calculateShannonEntropy(frequencies2);
  const jsDivergence = calculator.calculateJSDivergence(frequencies1, frequencies2);
  
  // Similarity based on JS divergence (0 = identical, 1 = completely different)
  const similarity = jsDivergence === Infinity ? 0 : Math.max(0, 1 - jsDivergence);
  
  return {
    entropy1,
    entropy2,
    jsDivergence,
    similarity
  };
}

export function analyzeCompressionPotential(
  text: string,
  symbolMappings?: Map<string, number>
): {
  originalEntropy: number;
  theoreticalMinBits: number;
  compressionRatio: number;
  efficiency: number;
} {
  const frequencies = new Map<string, number>();
  for (const char of text) {
    frequencies.set(char, (frequencies.get(char) || 0) + 1);
  }
  
  const calculator = new SAIEntropyCalculator();
  const originalEntropy = calculator.calculateShannonEntropy(frequencies);
  const theoreticalMinBits = originalEntropy * text.length;
  
  // Calculate actual compression ratio if mappings provided
  let actualBits = text.length * 8; // Assume 8 bits per character originally
  
  if (symbolMappings) {
    actualBits = 0;
    for (const char of text) {
      const mappedValue = symbolMappings.get(char) || char.charCodeAt(0);
      actualBits += Math.ceil(Math.log2(mappedValue + 1)); // +1 to handle 0 values
    }
  }
  
  const compressionRatio = actualBits / (text.length * 8);
  const efficiency = theoreticalMinBits / actualBits;
  
  return {
    originalEntropy,
    theoreticalMinBits,
    compressionRatio,
    efficiency: Math.min(1, efficiency)
  };
}

// Export the main class
// SAIEntropyCalculator is already exported above