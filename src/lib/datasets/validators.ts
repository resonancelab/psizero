// Dataset Validation Library
import { TrainingExample } from '@/types/sai';
import { 
  Dataset, 
  DatasetFormat, 
  DatasetType, 
  ValidationError, 
  ValidationErrorType,
  CSVParseOptions,
  JSONParseOptions,
  TextParseOptions 
} from './types';

export class DatasetValidator {
  private maxFileSize: number;
  private allowedFormats: DatasetFormat[];

  constructor(maxFileSize = 50 * 1024 * 1024, allowedFormats: DatasetFormat[] = ['json', 'jsonl', 'csv', 'txt']) {
    this.maxFileSize = maxFileSize;
    this.allowedFormats = allowedFormats;
  }

  // Main validation entry point
  async validateFile(file: File): Promise<ValidationError[]> {
    const errors: ValidationError[] = [];

    // File size validation
    errors.push(...this.validateFileSize(file));

    // File format validation
    errors.push(...this.validateFileFormat(file));

    // File encoding validation
    try {
      await this.validateEncoding(file);
    } catch (error) {
      errors.push({
        type: 'encoding_error',
        message: `File encoding error: ${error instanceof Error ? error.message : 'Unknown encoding error'}`,
        suggestion: 'Ensure the file is saved in UTF-8 encoding'
      });
    }

    return errors;
  }

  // Validate training examples data structure
  validateTrainingExamples(examples: TrainingExample[]): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Array.isArray(examples)) {
      errors.push({
        type: 'structure_error',
        message: 'Training examples must be an array',
        suggestion: 'Ensure the data is structured as an array of training examples'
      });
      return errors;
    }

    if (examples.length === 0) {
      errors.push({
        type: 'content_error',
        message: 'Dataset contains no training examples',
        suggestion: 'Add training examples to the dataset'
      });
      return errors;
    }

    // Validate each example
    examples.forEach((example, index) => {
      errors.push(...this.validateTrainingExample(example, index));
    });

    // Check for duplicates
    const duplicates = this.findDuplicateExamples(examples);
    if (duplicates.length > 0) {
      errors.push({
        type: 'content_error',
        message: `Found ${duplicates.length} duplicate training examples`,
        suggestion: 'Remove duplicate examples to improve training efficiency'
      });
    }

    return errors;
  }

  // Validate individual training example
  private validateTrainingExample(example: TrainingExample, index: number): ValidationError[] {
    const errors: ValidationError[] = [];

    // Required fields
    if (!example.id) {
      errors.push({
        type: 'structure_error',
        message: `Training example at index ${index} missing required field: id`,
        line: index,
        field: 'id',
        suggestion: 'Add unique ID for each training example'
      });
    }

    if (!example.input || typeof example.input !== 'string') {
      errors.push({
        type: 'structure_error',
        message: `Training example at index ${index} missing or invalid input field`,
        line: index,
        field: 'input',
        value: example.input,
        suggestion: 'Ensure input is a non-empty string'
      });
    }

    if (!example.output || typeof example.output !== 'string') {
      errors.push({
        type: 'structure_error',
        message: `Training example at index ${index} missing or invalid output field`,
        line: index,
        field: 'output',
        value: example.output,
        suggestion: 'Ensure output is a non-empty string'
      });
    }

    // Content validation
    if (example.input && example.input.length > 10000) {
      errors.push({
        type: 'content_error',
        message: `Training example at index ${index} has input text longer than 10,000 characters`,
        line: index,
        field: 'input',
        suggestion: 'Split long texts into smaller segments'
      });
    }

    if (example.output && example.output.length > 10000) {
      errors.push({
        type: 'content_error',
        message: `Training example at index ${index} has output text longer than 10,000 characters`,
        line: index,
        field: 'output',
        suggestion: 'Split long texts into smaller segments'
      });
    }

    // Weight validation
    if (example.weight !== undefined) {
      if (typeof example.weight !== 'number' || example.weight < 0 || example.weight > 10) {
        errors.push({
          type: 'content_error',
          message: `Training example at index ${index} has invalid weight`,
          line: index,
          field: 'weight',
          value: example.weight,
          suggestion: 'Weight should be a number between 0 and 10'
        });
      }
    }

    // Created date validation
    if (example.created_at && !this.isValidISODate(example.created_at)) {
      errors.push({
        type: 'format_error',
        message: `Training example at index ${index} has invalid created_at date format`,
        line: index,
        field: 'created_at',
        value: example.created_at,
        suggestion: 'Use ISO 8601 date format (YYYY-MM-DDTHH:mm:ss.sssZ)'
      });
    }

    return errors;
  }

  // File size validation
  private validateFileSize(file: File): ValidationError[] {
    const errors: ValidationError[] = [];

    if (file.size > this.maxFileSize) {
      errors.push({
        type: 'size_error',
        message: `File size (${this.formatFileSize(file.size)}) exceeds maximum allowed size (${this.formatFileSize(this.maxFileSize)})`,
        suggestion: 'Split the file into smaller chunks or compress the data'
      });
    }

    if (file.size === 0) {
      errors.push({
        type: 'size_error',
        message: 'File is empty',
        suggestion: 'Upload a file with training data'
      });
    }

    return errors;
  }

  // File format validation
  private validateFileFormat(file: File): ValidationError[] {
    const errors: ValidationError[] = [];
    const extension = this.getFileExtension(file.name);

    if (!this.allowedFormats.includes(extension as DatasetFormat)) {
      errors.push({
        type: 'format_error',
        message: `Unsupported file format: .${extension}`,
        suggestion: `Supported formats: ${this.allowedFormats.map(f => `.${f}`).join(', ')}`
      });
    }

    return errors;
  }

  // File encoding validation
  private async validateEncoding(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve();
      reader.onerror = () => reject(new Error('Failed to read file - possible encoding issue'));
      
      // Read first 1KB to check encoding
      const chunk = file.slice(0, 1024);
      reader.readAsText(chunk, 'utf-8');
    });
  }

  // Content quality validation
  validateContentQuality(examples: TrainingExample[]): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check for empty or very short examples
    const shortExamples = examples.filter(ex => 
      (ex.input?.length || 0) < 10 || (ex.output?.length || 0) < 10
    );

    if (shortExamples.length > examples.length * 0.1) {
      errors.push({
        type: 'content_error',
        message: `${shortExamples.length} examples have very short input or output text`,
        suggestion: 'Ensure examples have meaningful content (at least 10 characters)'
      });
    }

    // Check for repetitive content
    const repetitiveCount = this.countRepetitiveExamples(examples);
    if (repetitiveCount > examples.length * 0.2) {
      errors.push({
        type: 'content_error',
        message: `${repetitiveCount} examples appear to be repetitive or templated`,
        suggestion: 'Add more diverse training examples'
      });
    }

    // Check input/output similarity
    const similarityIssues = this.findHighSimilarityPairs(examples);
    if (similarityIssues > examples.length * 0.3) {
      errors.push({
        type: 'content_error',
        message: `${similarityIssues} examples have very similar input and output`,
        suggestion: 'Ensure input and output represent meaningful transformations'
      });
    }

    return errors;
  }

  // Dataset type validation
  validateDatasetType(examples: TrainingExample[], expectedType: DatasetType): ValidationError[] {
    const errors: ValidationError[] = [];

    switch (expectedType) {
      case 'text_pairs':
        if (!this.validateTextPairs(examples)) {
          errors.push({
            type: 'type_mismatch',
            message: 'Data does not match text_pairs format',
            suggestion: 'Ensure each example has meaningful input and output text'
          });
        }
        break;

      case 'conversation':
        if (!this.validateConversationFormat(examples)) {
          errors.push({
            type: 'type_mismatch',
            message: 'Data does not match conversation format',
            suggestion: 'Use alternating turns or structured conversation format'
          });
        }
        break;

      case 'classification':
        if (!this.validateClassificationFormat(examples)) {
          errors.push({
            type: 'type_mismatch',
            message: 'Data does not match classification format',
            suggestion: 'Ensure examples have labels field with classification categories'
          });
        }
        break;
    }

    return errors;
  }

  // Helper methods
  private getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  private formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  private isValidISODate(dateString: string): boolean {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime()) && date.toISOString() === dateString;
  }

  private findDuplicateExamples(examples: TrainingExample[]): number[] {
    const seen = new Set<string>();
    const duplicates: number[] = [];

    examples.forEach((example, index) => {
      const key = `${example.input}:${example.output}`;
      if (seen.has(key)) {
        duplicates.push(index);
      } else {
        seen.add(key);
      }
    });

    return duplicates;
  }

  private countRepetitiveExamples(examples: TrainingExample[]): number {
    let repetitiveCount = 0;

    examples.forEach(example => {
      // Simple repetition detection
      if (this.isRepetitive(example.input) || this.isRepetitive(example.output)) {
        repetitiveCount++;
      }
    });

    return repetitiveCount;
  }

  private isRepetitive(text: string): boolean {
    if (!text || text.length < 20) return false;
    
    // Check for repeated phrases
    const words = text.split(/\s+/);
    if (words.length < 5) return false;

    const phrases = new Set<string>();
    for (let i = 0; i < words.length - 2; i++) {
      const phrase = words.slice(i, i + 3).join(' ');
      if (phrases.has(phrase)) return true;
      phrases.add(phrase);
    }

    return false;
  }

  private findHighSimilarityPairs(examples: TrainingExample[]): number {
    let similarCount = 0;

    examples.forEach(example => {
      const similarity = this.calculateSimilarity(example.input, example.output);
      if (similarity > 0.8) {
        similarCount++;
      }
    });

    return similarCount;
  }

  private calculateSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;
    
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  private validateTextPairs(examples: TrainingExample[]): boolean {
    return examples.every(ex => 
      ex.input && ex.output && 
      ex.input.length > 5 && ex.output.length > 5 &&
      ex.input !== ex.output
    );
  }

  private validateConversationFormat(examples: TrainingExample[]): boolean {
    return examples.every(ex => 
      ex.input && ex.output &&
      (ex.input.includes('User:') || ex.input.includes('Human:') || 
       ex.output.includes('Assistant:') || ex.output.includes('Bot:'))
    );
  }

  private validateClassificationFormat(examples: TrainingExample[]): boolean {
    return examples.every(ex => 
      ex.labels && Array.isArray(ex.labels) && ex.labels.length > 0
    );
  }
}

// Export singleton instance
export const datasetValidator = new DatasetValidator();

// Utility functions
export function createValidationSummary(errors: ValidationError[]): {
  total: number;
  byType: Record<ValidationErrorType, number>;
  critical: ValidationError[];
  warnings: ValidationError[];
} {
  const byType: Record<ValidationErrorType, number> = {
    format_error: 0,
    encoding_error: 0,
    structure_error: 0,
    content_error: 0,
    size_error: 0,
    type_mismatch: 0
  };

  const critical: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  errors.forEach(error => {
    byType[error.type]++;
    
    if (error.type === 'structure_error' || error.type === 'format_error' || error.type === 'encoding_error') {
      critical.push(error);
    } else {
      warnings.push(error);
    }
  });

  return {
    total: errors.length,
    byType,
    critical,
    warnings
  };
}