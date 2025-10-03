// Dataset Types for SAI Training
import { TrainingExample } from '@/types/sai';

export interface Dataset {
  id: string;
  name: string;
  description?: string;
  type: DatasetType;
  format: DatasetFormat;
  size: number; // bytes
  recordCount: number;
  uploadedAt: string;
  uploadedBy: string;
  status: DatasetStatus;
  metadata: DatasetMetadata;
  examples: TrainingExample[];
  processingResults?: ProcessingResults;
  usedBy: string[]; // engine IDs
  tags: string[];
  validationErrors?: ValidationError[];
}

export type DatasetType = 
  | 'text_pairs'      // Input-output text pairs for training
  | 'text_corpus'     // Raw text for unsupervised learning
  | 'symbolic_pairs'  // Symbol mapping examples
  | 'conversation'    // Chat/dialogue data
  | 'classification'  // Labeled classification data
  | 'generation';     // Text generation prompts

export type DatasetFormat = 
  | 'json'
  | 'jsonl'
  | 'csv'
  | 'txt'
  | 'xml';

export type DatasetStatus = 
  | 'uploading'
  | 'processing'
  | 'ready'
  | 'error'
  | 'validating';

export interface DatasetMetadata {
  originalFilename: string;
  encoding: string;
  language?: string;
  domain?: string;
  averageLength: number;
  vocabularySize: number;
  uniqueSymbols: number;
  entropy: number;
  complexity: DatasetComplexity;
  statistics: DatasetStatistics;
}

export interface DatasetComplexity {
  lexical: number;    // 0-1 vocabulary richness
  syntactic: number;  // 0-1 sentence structure complexity  
  semantic: number;   // 0-1 meaning complexity
  overall: number;    // 0-1 combined complexity
}

export interface DatasetStatistics {
  totalCharacters: number;
  totalWords: number;
  totalSentences: number;
  averageWordsPerSentence: number;
  averageCharactersPerWord: number;
  mostCommonWords: Array<{ word: string; count: number; frequency: number }>;
  characterDistribution: Record<string, number>;
  languageDetection: {
    language: string;
    confidence: number;
  };
}

export interface ProcessingResults {
  symbolMappings: SymbolMappingResult[];
  primeAssignments: PrimeAssignmentResult[];
  entropyAnalysis: EntropyAnalysisResult;
  patternAnalysis: PatternAnalysisResult;
  qualityScore: number; // 0-1
  recommendations: string[];
}

export interface SymbolMappingResult {
  symbol: string;
  unicode: string;
  frequency: number;
  entropy: number;
  contexts: string[];
  suggestedPrime: number;
}

export interface PrimeAssignmentResult {
  symbol: string;
  assignedPrime: number;
  confidence: number;
  alternatives: Array<{
    prime: number;
    score: number;
    reason: string;
  }>;
}

export interface EntropyAnalysisResult {
  overallEntropy: number;
  symbolEntropies: Record<string, number>;
  distribution: {
    low: number;    // symbols with entropy < 0.3
    medium: number; // symbols with entropy 0.3-0.7
    high: number;   // symbols with entropy > 0.7
  };
  recommendations: {
    filterLowEntropy: boolean;
    suggestedThreshold: number;
    qualityIssues: string[];
  };
}

export interface PatternAnalysisResult {
  repeatingPatterns: Array<{
    pattern: string;
    frequency: number;
    examples: string[];
  }>;
  nGramAnalysis: {
    unigrams: Record<string, number>;
    bigrams: Record<string, number>;
    trigrams: Record<string, number>;
  };
  structuralPatterns: {
    avgSentenceLength: number;
    punctuationUsage: Record<string, number>;
    capitalizationPatterns: number;
  };
}

export interface ValidationError {
  type: ValidationErrorType;
  message: string;
  line?: number;
  column?: number;
  field?: string;
  value?: unknown;
  suggestion?: string;
}

export type ValidationErrorType = 
  | 'format_error'
  | 'encoding_error'
  | 'structure_error'
  | 'content_error'
  | 'size_error'
  | 'type_mismatch';

export interface DatasetUploadConfig {
  maxFileSize: number; // bytes
  allowedFormats: DatasetFormat[];
  requiresValidation: boolean;
  autoProcessing: boolean;
  chunkSize: number; // for large file processing
  timeout: number; // processing timeout in ms
}

export interface ProcessingProgress {
  stage: ProcessingStage;
  progress: number; // 0-100
  currentStep: string;
  estimatedTimeRemaining?: number;
  warnings: string[];
  errors: string[];
}

export type ProcessingStage = 
  | 'uploading'
  | 'validating'
  | 'parsing'
  | 'analyzing'
  | 'processing'
  | 'generating_mappings'
  | 'calculating_entropy'
  | 'finalizing'
  | 'complete';

// File processing interfaces
export interface FileParseResult {
  success: boolean;
  data: TrainingExample[];
  errors: ValidationError[];
  warnings: string[];
  metadata: Partial<DatasetMetadata>;
}

export interface CSVParseOptions {
  delimiter: string;
  hasHeader: boolean;
  inputColumn: string | number;
  outputColumn: string | number;
  labelColumn?: string | number;
  contextColumns?: Array<string | number>;
}

export interface JSONParseOptions {
  inputField: string;
  outputField: string;
  labelField?: string;
  contextField?: string;
  isArray: boolean;
}

export interface TextParseOptions {
  splitPattern: RegExp;
  pairSeparator?: string;
  generatePairs: boolean;
  sentenceMode: boolean;
}