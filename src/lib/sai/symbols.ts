// Symbol Analysis and Categorization for SAI
import { 
  SymbolInfo, 
  SymbolCategory, 
  SymbolProperties, 
  SymbolAnalyzer,
  SymbolFrequencyAnalysis,
  ContextAnalysis 
} from './types';

export class SAISymbolAnalyzer implements SymbolAnalyzer {
  private readonly unicodeCategories: Map<string, SymbolCategory> = new Map();

  constructor() {
    this.initializeUnicodeCategories();
  }

  // Analyze text and extract symbol information
  analyzeText(text: string): SymbolInfo[] {
    const symbolMap = new Map<string, {
      count: number;
      positions: number[];
      contexts: Set<string>;
    }>();

    // First pass: collect symbol occurrences and positions
    for (let i = 0; i < text.length; i++) {
      const symbol = text[i];
      
      if (!symbolMap.has(symbol)) {
        symbolMap.set(symbol, {
          count: 0,
          positions: [],
          contexts: new Set()
        });
      }

      const data = symbolMap.get(symbol)!;
      data.count++;
      data.positions.push(i);

      // Extract context (3 characters before and after)
      const contextStart = Math.max(0, i - 3);
      const contextEnd = Math.min(text.length, i + 4);
      const context = text.slice(contextStart, contextEnd);
      data.contexts.add(context);
    }

    // Second pass: create SymbolInfo objects
    const symbols: SymbolInfo[] = [];
    const totalCharacters = text.length;

    for (const [symbol, data] of symbolMap) {
      const frequency = data.count / totalCharacters;
      const entropy = this.calculateSymbolEntropy(symbol, text);
      const unicode = symbol.charCodeAt(0);
      const unicodeHex = unicode.toString(16).padStart(4, '0').toUpperCase();
      const category = this.categorizeSymbol(symbol);
      const properties = this.getSymbolProperties(symbol);

      symbols.push({
        symbol,
        unicode,
        unicodeHex,
        frequency,
        entropy,
        contexts: Array.from(data.contexts).slice(0, 10), // Limit to 10 contexts
        category,
        properties
      });
    }

    // Sort by frequency (most common first)
    return symbols.sort((a, b) => b.frequency - a.frequency);
  }

  // Calculate frequency of each symbol in text
  calculateFrequencies(text: string): Map<string, number> {
    const frequencies = new Map<string, number>();
    const totalLength = text.length;

    for (const char of text) {
      frequencies.set(char, (frequencies.get(char) || 0) + 1);
    }

    // Convert counts to frequencies
    for (const [symbol, count] of frequencies) {
      frequencies.set(symbol, count / totalLength);
    }

    return frequencies;
  }

  // Calculate entropy for symbols
  calculateEntropy(symbols: string[]): Map<string, number> {
    const frequencies = new Map<string, number>();
    const total = symbols.length;

    // Count occurrences
    for (const symbol of symbols) {
      frequencies.set(symbol, (frequencies.get(symbol) || 0) + 1);
    }

    // Calculate entropy for each symbol
    const entropies = new Map<string, number>();
    
    for (const [symbol, count] of frequencies) {
      const probability = count / total;
      const entropy = -probability * Math.log2(probability);
      entropies.set(symbol, entropy);
    }

    return entropies;
  }

  // Analyze contexts around symbols
  analyzeContexts(text: string, windowSize = 3): Map<string, ContextAnalysis> {
    const contextMap = new Map<string, ContextAnalysis>();

    for (let i = 0; i < text.length; i++) {
      const symbol = text[i];

      if (!contextMap.has(symbol)) {
        contextMap.set(symbol, {
          symbol,
          beforeContexts: new Map(),
          afterContexts: new Map(),
          surroundingContexts: new Map(),
          nGramContexts: {
            bigrams: new Map(),
            trigrams: new Map()
          },
          positionalPatterns: {
            startOfWord: 0,
            endOfWord: 0,
            middleOfWord: 0,
            standalone: 0
          }
        });
      }

      const analysis = contextMap.get(symbol)!;

      // Before context
      if (i > 0) {
        const beforeStart = Math.max(0, i - windowSize);
        const beforeContext = text.slice(beforeStart, i);
        analysis.beforeContexts.set(beforeContext, (analysis.beforeContexts.get(beforeContext) || 0) + 1);
      }

      // After context
      if (i < text.length - 1) {
        const afterEnd = Math.min(text.length, i + windowSize + 1);
        const afterContext = text.slice(i + 1, afterEnd);
        analysis.afterContexts.set(afterContext, (analysis.afterContexts.get(afterContext) || 0) + 1);
      }

      // Surrounding context
      const surroundStart = Math.max(0, i - windowSize);
      const surroundEnd = Math.min(text.length, i + windowSize + 1);
      const surroundContext = text.slice(surroundStart, i) + '*' + text.slice(i + 1, surroundEnd);
      analysis.surroundingContexts.set(surroundContext, (analysis.surroundingContexts.get(surroundContext) || 0) + 1);

      // N-grams
      if (i < text.length - 1) {
        const bigram = text.slice(i, i + 2);
        analysis.nGramContexts.bigrams.set(bigram, (analysis.nGramContexts.bigrams.get(bigram) || 0) + 1);
      }

      if (i < text.length - 2) {
        const trigram = text.slice(i, i + 3);
        analysis.nGramContexts.trigrams.set(trigram, (analysis.nGramContexts.trigrams.get(trigram) || 0) + 1);
      }

      // Positional patterns
      this.analyzePositionalPattern(text, i, analysis);
    }

    return contextMap;
  }

  // Categorize a symbol by Unicode category
  categorizeSymbol(symbol: string): SymbolCategory {
    const code = symbol.charCodeAt(0);

    // Basic ASCII categories
    if (code >= 65 && code <= 90) return 'letter'; // A-Z
    if (code >= 97 && code <= 122) return 'letter'; // a-z
    if (code >= 48 && code <= 57) return 'number'; // 0-9
    if ([32, 9, 10, 13].includes(code)) return 'separator'; // space, tab, newline, carriage return

    // Punctuation
    if ([33, 34, 35, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47, 58, 59, 63, 64, 91, 92, 93, 95, 123, 124, 125].includes(code)) {
      return 'punctuation';
    }

    // Extended Unicode analysis
    if (code > 127) {
      return this.categorizeUnicodeSymbol(symbol);
    }

    return 'symbol';
  }

  // Get detailed symbol properties
  getSymbolProperties(symbol: string): SymbolProperties {
    const code = symbol.charCodeAt(0);
    const isBasicLatin = code <= 127;

    return {
      isAlphabetic: /[a-zA-Z]/.test(symbol) || (!isBasicLatin && this.isUnicodeAlphabetic(symbol)),
      isNumeric: /[0-9]/.test(symbol) || (!isBasicLatin && this.isUnicodeNumeric(symbol)),
      isPunctuation: this.isPunctuation(symbol),
      isWhitespace: /\s/.test(symbol),
      isControl: code < 32 || (code >= 127 && code < 160),
      isEmoji: this.isEmoji(symbol),
      caseType: this.getCaseType(symbol),
      script: this.getUnicodeScript(symbol)
    };
  }

  // Calculate detailed frequency analysis
  getFrequencyAnalysis(text: string): SymbolFrequencyAnalysis[] {
    const symbolData = new Map<string, {
      count: number;
      positions: number[];
    }>();

    // Collect positions for each symbol
    for (let i = 0; i < text.length; i++) {
      const symbol = text[i];
      if (!symbolData.has(symbol)) {
        symbolData.set(symbol, { count: 0, positions: [] });
      }
      const data = symbolData.get(symbol)!;
      data.count++;
      data.positions.push(i);
    }

    // Create analysis objects
    const analyses: SymbolFrequencyAnalysis[] = [];
    const sortedEntries = Array.from(symbolData.entries())
      .sort(([,a], [,b]) => b.count - a.count);

    sortedEntries.forEach(([symbol, data], rank) => {
      const frequency = data.count / text.length;
      const clusters = this.findClusters(data.positions, text.length);
      const patterns = this.findPatterns(symbol, text);

      analyses.push({
        symbol,
        count: data.count,
        frequency,
        rank: rank + 1,
        distribution: {
          positions: data.positions,
          clusters,
          patterns
        }
      });
    });

    return analyses;
  }

  // Private helper methods
  private calculateSymbolEntropy(symbol: string, text: string): number {
    const total = text.length;
    const count = (text.match(new RegExp(this.escapeRegex(symbol), 'g')) || []).length;
    const probability = count / total;
    
    if (probability === 0) return 0;
    return -probability * Math.log2(probability);
  }

  private escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private categorizeUnicodeSymbol(symbol: string): SymbolCategory {
    const code = symbol.charCodeAt(0);
    
    // Latin Extended
    if (code >= 192 && code <= 591) return 'letter';
    
    // Currency symbols
    if (code >= 8352 && code <= 8399) return 'symbol';
    
    // Mathematical operators
    if (code >= 8704 && code <= 8959) return 'symbol';
    
    // General punctuation
    if (code >= 8192 && code <= 8303) return 'punctuation';
    
    // Default for unknown Unicode
    return 'other';
  }

  private isUnicodeAlphabetic(symbol: string): boolean {
    // Simplified Unicode alphabetic detection
    const code = symbol.charCodeAt(0);
    return (code >= 192 && code <= 591) || // Latin Extended
           (code >= 1024 && code <= 1279) || // Cyrillic
           (code >= 1280 && code <= 1327) || // Cyrillic Supplement
           (code >= 7680 && code <= 7935);   // Latin Extended Additional
  }

  private isUnicodeNumeric(symbol: string): boolean {
    // Simplified Unicode numeric detection
    const code = symbol.charCodeAt(0);
    return (code >= 1632 && code <= 1641) || // Arabic-Indic digits
           (code >= 1776 && code <= 1785) || // Extended Arabic-Indic digits
           (code >= 2406 && code <= 2415);   // Devanagari digits
  }

  private isPunctuation(symbol: string): boolean {
    const punctuationRanges = [
      [33, 47],    // ! to /
      [58, 64],    // : to @
      [91, 96],    // [ to `
      [123, 126],  // { to ~
      [8192, 8303] // General Punctuation Unicode block
    ];

    const code = symbol.charCodeAt(0);
    return punctuationRanges.some(([start, end]) => code >= start && code <= end);
  }

  private isEmoji(symbol: string): boolean {
    // Simplified emoji detection
    const code = symbol.charCodeAt(0);
    return (code >= 0x1F600 && code <= 0x1F64F) || // Emoticons
           (code >= 0x1F300 && code <= 0x1F5FF) || // Miscellaneous Symbols
           (code >= 0x1F680 && code <= 0x1F6FF) || // Transport and Map
           (code >= 0x2600 && code <= 0x26FF) ||   // Miscellaneous Symbols
           (code >= 0x2700 && code <= 0x27BF);     // Dingbats
  }

  private getCaseType(symbol: string): 'upper' | 'lower' | 'mixed' | undefined {
    if (!/[a-zA-Z]/.test(symbol)) return undefined;
    
    if (symbol === symbol.toUpperCase()) return 'upper';
    if (symbol === symbol.toLowerCase()) return 'lower';
    return 'mixed';
  }

  private getUnicodeScript(symbol: string): string {
    const code = symbol.charCodeAt(0);
    
    if (code <= 127) return 'Latin';
    if (code >= 192 && code <= 591) return 'Latin';
    if (code >= 1024 && code <= 1279) return 'Cyrillic';
    if (code >= 1280 && code <= 1327) return 'Cyrillic';
    if (code >= 880 && code <= 1023) return 'Greek';
    if (code >= 1536 && code <= 1791) return 'Arabic';
    if (code >= 2304 && code <= 2431) return 'Devanagari';
    
    return 'Unknown';
  }

  private analyzePositionalPattern(text: string, position: number, analysis: ContextAnalysis): void {
    const symbol = text[position];
    
    // Check if at word boundary
    const isWordChar = /\w/.test(symbol);
    const prevChar = position > 0 ? text[position - 1] : '';
    const nextChar = position < text.length - 1 ? text[position + 1] : '';
    
    const prevIsWord = /\w/.test(prevChar);
    const nextIsWord = /\w/.test(nextChar);
    
    if (isWordChar) {
      if (!prevIsWord && nextIsWord) {
        analysis.positionalPatterns.startOfWord++;
      } else if (prevIsWord && !nextIsWord) {
        analysis.positionalPatterns.endOfWord++;
      } else if (prevIsWord && nextIsWord) {
        analysis.positionalPatterns.middleOfWord++;
      } else {
        analysis.positionalPatterns.standalone++;
      }
    } else {
      analysis.positionalPatterns.standalone++;
    }
  }

  private findClusters(positions: number[], textLength: number): Array<{ start: number; end: number; density: number }> {
    if (positions.length < 2) return [];
    
    const clusters: Array<{ start: number; end: number; density: number }> = [];
    const sortedPositions = [...positions].sort((a, b) => a - b);
    
    let clusterStart = sortedPositions[0];
    let clusterEnd = sortedPositions[0];
    
    for (let i = 1; i < sortedPositions.length; i++) {
      const pos = sortedPositions[i];
      const gap = pos - sortedPositions[i - 1];
      
      if (gap <= 10) { // Cluster threshold
        clusterEnd = pos;
      } else {
        if (clusterEnd > clusterStart) {
          const clusterLength = clusterEnd - clusterStart + 1;
          const symbolCount = sortedPositions.filter(p => p >= clusterStart && p <= clusterEnd).length;
          clusters.push({
            start: clusterStart,
            end: clusterEnd,
            density: symbolCount / clusterLength
          });
        }
        clusterStart = pos;
        clusterEnd = pos;
      }
    }
    
    // Don't forget the last cluster
    if (clusterEnd > clusterStart) {
      const clusterLength = clusterEnd - clusterStart + 1;
      const symbolCount = sortedPositions.filter(p => p >= clusterStart && p <= clusterEnd).length;
      clusters.push({
        start: clusterStart,
        end: clusterEnd,
        density: symbolCount / clusterLength
      });
    }
    
    return clusters;
  }

  private findPatterns(symbol: string, text: string): string[] {
    const patterns: string[] = [];
    const escapedSymbol = this.escapeRegex(symbol);
    
    // Look for repeated patterns
    const regex = new RegExp(`${escapedSymbol}{2,}`, 'g');
    let match;
    while ((match = regex.exec(text)) !== null) {
      patterns.push(match[0]);
    }
    
    return [...new Set(patterns)]; // Remove duplicates
  }

  private initializeUnicodeCategories(): void {
    // This would be populated with Unicode category mappings
    // For now, we'll use the simpler categorizeSymbol method
  }
}

// Utility functions
export function analyzeSymbolsInText(text: string): SymbolInfo[] {
  const analyzer = new SAISymbolAnalyzer();
  return analyzer.analyzeText(text);
}

export function getSymbolFrequencies(text: string): Map<string, number> {
  const analyzer = new SAISymbolAnalyzer();
  return analyzer.calculateFrequencies(text);
}

export function categorizeSymbol(symbol: string): SymbolCategory {
  const analyzer = new SAISymbolAnalyzer();
  return analyzer.categorizeSymbol(symbol);
}

// Export singleton instance
export const symbolAnalyzer = new SAISymbolAnalyzer();