// Dataset File Processing Library
import { TrainingExample } from '@/types/sai';
import { 
  Dataset, 
  DatasetFormat, 
  DatasetType, 
  FileParseResult,
  CSVParseOptions,
  JSONParseOptions,
  TextParseOptions,
  ProcessingProgress,
  ProcessingStage
} from './types';
import { datasetValidator } from './validators';

export class DatasetProcessor {
  private progressCallback?: (progress: ProcessingProgress) => void;

  constructor(progressCallback?: (progress: ProcessingProgress) => void) {
    this.progressCallback = progressCallback;
  }

  // Main processing entry point
  async processFile(
    file: File, 
    datasetType: DatasetType,
    options: Partial<CSVParseOptions & JSONParseOptions & TextParseOptions> = {}
  ): Promise<FileParseResult> {
    this.updateProgress('uploading', 0, 'Starting file processing...');

    try {
      // Validate file first
      this.updateProgress('validating', 10, 'Validating file...');
      const validationErrors = await datasetValidator.validateFile(file);
      
      if (validationErrors.some(e => e.type === 'format_error' || e.type === 'encoding_error')) {
        return {
          success: false,
          data: [],
          errors: validationErrors,
          warnings: [],
          metadata: {}
        };
      }

      // Parse based on file format
      this.updateProgress('parsing', 30, 'Parsing file content...');
      const format = this.getFileFormat(file.name);
      let parseResult: FileParseResult;

      switch (format) {
        case 'json':
          parseResult = await this.parseJSON(file, options as JSONParseOptions);
          break;
        case 'jsonl':
          parseResult = await this.parseJSONL(file, options as JSONParseOptions);
          break;
        case 'csv':
          parseResult = await this.parseCSV(file, options as CSVParseOptions);
          break;
        case 'txt':
          parseResult = await this.parseText(file, options as TextParseOptions);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }

      if (!parseResult.success) {
        return parseResult;
      }

      // Validate content structure
      this.updateProgress('analyzing', 60, 'Validating training examples...');
      const contentErrors = datasetValidator.validateTrainingExamples(parseResult.data);
      parseResult.errors.push(...contentErrors);

      // Validate dataset type compatibility
      const typeErrors = datasetValidator.validateDatasetType(parseResult.data, datasetType);
      parseResult.errors.push(...typeErrors);

      // Quality validation
      const qualityErrors = datasetValidator.validateContentQuality(parseResult.data);
      parseResult.warnings.push(...qualityErrors.map(e => e.message));

      this.updateProgress('finalizing', 90, 'Finalizing dataset...');

      // Generate metadata
      parseResult.metadata = {
        ...parseResult.metadata,
        ...this.generateMetadata(parseResult.data, file)
      };

      this.updateProgress('complete', 100, 'Processing complete');

      return {
        ...parseResult,
        success: parseResult.errors.filter(e => 
          e.type === 'structure_error' || e.type === 'format_error'
        ).length === 0
      };

    } catch (error) {
      this.updateProgress('complete', 100, 'Processing failed');
      return {
        success: false,
        data: [],
        errors: [{
          type: 'format_error',
          message: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        warnings: [],
        metadata: {}
      };
    }
  }

  // JSON file parser
  private async parseJSON(file: File, options: JSONParseOptions): Promise<FileParseResult> {
    const text = await this.readFileAsText(file);
    const errors = [];
    const warnings = [];

    try {
      const jsonData = JSON.parse(text);
      const examples: TrainingExample[] = [];

      if (options.isArray && Array.isArray(jsonData)) {
        // Array of objects
        jsonData.forEach((item, index) => {
          try {
            const example = this.extractTrainingExample(item, options, `json_${index}`);
            if (example) examples.push(example);
          } catch (error) {
            errors.push({
              type: 'structure_error' as const,
              message: `Error parsing item at index ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`,
              line: index
            });
          }
        });
      } else if (!options.isArray && typeof jsonData === 'object') {
        // Single object or object with data property
        const dataArray = jsonData.data || jsonData.examples || [jsonData];
        
        if (Array.isArray(dataArray)) {
          dataArray.forEach((item, index) => {
            try {
              const example = this.extractTrainingExample(item, options, `json_${index}`);
              if (example) examples.push(example);
            } catch (error) {
              errors.push({
                type: 'structure_error' as const,
                message: `Error parsing item at index ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`,
                line: index
              });
            }
          });
        }
      }

      return {
        success: true,
        data: examples,
        errors,
        warnings,
        metadata: {
          originalFilename: file.name,
          encoding: 'utf-8'
        }
      };

    } catch (error) {
      return {
        success: false,
        data: [],
        errors: [{
          type: 'format_error' as const,
          message: `Invalid JSON format: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        warnings: [],
        metadata: {}
      };
    }
  }

  // JSON Lines parser
  private async parseJSONL(file: File, options: JSONParseOptions): Promise<FileParseResult> {
    const text = await this.readFileAsText(file);
    const lines = text.split('\n').filter(line => line.trim());
    const examples: TrainingExample[] = [];
    const errors = [];
    const warnings = [];

    lines.forEach((line, index) => {
      try {
        const jsonData = JSON.parse(line);
        const example = this.extractTrainingExample(jsonData, options, `jsonl_${index}`);
        if (example) examples.push(example);
      } catch (error) {
        errors.push({
          type: 'format_error' as const,
          message: `Invalid JSON on line ${index + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          line: index + 1
        });
      }
    });

    return {
      success: true,
      data: examples,
      errors,
      warnings,
      metadata: {
        originalFilename: file.name,
        encoding: 'utf-8'
      }
    };
  }

  // CSV parser
  private async parseCSV(file: File, options: CSVParseOptions): Promise<FileParseResult> {
    const text = await this.readFileAsText(file);
    const lines = text.split('\n').filter(line => line.trim());
    const examples: TrainingExample[] = [];
    const errors = [];
    const warnings = [];

    if (lines.length === 0) {
      return {
        success: false,
        data: [],
        errors: [{ type: 'content_error' as const, message: 'CSV file is empty' }],
        warnings: [],
        metadata: {}
      };
    }

    // Parse header
    let startIndex = 0;
    let headers: string[] = [];
    
    if (options.hasHeader) {
      headers = this.parseCSVRow(lines[0], options.delimiter);
      startIndex = 1;
    }

    // Parse data rows
    for (let i = startIndex; i < lines.length; i++) {
      try {
        const row = this.parseCSVRow(lines[i], options.delimiter);
        const example = this.extractTrainingExampleFromCSV(row, headers, options, `csv_${i}`);
        if (example) examples.push(example);
      } catch (error) {
        errors.push({
          type: 'format_error' as const,
          message: `Error parsing CSV row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          line: i + 1
        });
      }
    }

    return {
      success: true,
      data: examples,
      errors,
      warnings,
      metadata: {
        originalFilename: file.name,
        encoding: 'utf-8'
      }
    };
  }

  // Text file parser
  private async parseText(file: File, options: TextParseOptions): Promise<FileParseResult> {
    const text = await this.readFileAsText(file);
    const examples: TrainingExample[] = [];
    const errors = [];
    const warnings = [];

    if (options.generatePairs && options.pairSeparator) {
      // Parse input-output pairs separated by a delimiter
      const sections = text.split(options.splitPattern);
      
      sections.forEach((section, index) => {
        const parts = section.split(options.pairSeparator!);
        if (parts.length >= 2) {
          examples.push({
            id: `text_pair_${index}`,
            input: parts[0].trim(),
            output: parts[1].trim(),
            context: {},
            weight: 1.0,
            labels: [],
            metadata: {},
            created_at: new Date().toISOString()
          });
        }
      });

    } else if (options.sentenceMode) {
      // Parse individual sentences for unsupervised learning
      const sentences = text.split(options.splitPattern).filter(s => s.trim().length > 10);
      
      sentences.forEach((sentence, index) => {
        examples.push({
          id: `text_sentence_${index}`,
          input: sentence.trim(),
          output: sentence.trim(), // For unsupervised learning
          context: {},
          weight: 1.0,
          labels: [],
          metadata: {},
          created_at: new Date().toISOString()
        });
      });

    } else {
      // Treat entire text as one example
      examples.push({
        id: 'text_full',
        input: text.trim(),
        output: text.trim(),
        context: {},
        weight: 1.0,
        labels: [],
        metadata: {},
        created_at: new Date().toISOString()
      });
    }

    return {
      success: true,
      data: examples,
      errors,
      warnings,
      metadata: {
        originalFilename: file.name,
        encoding: 'utf-8'
      }
    };
  }

  // Helper methods
  private extractTrainingExample(
    item: unknown,
    options: JSONParseOptions,
    defaultId: string
  ): TrainingExample | null {
    if (!item || typeof item !== 'object') {
      return null;
    }

    const itemObj = item as Record<string, unknown>;
    const input = this.getFieldValue(item, options.inputField);
    const output = this.getFieldValue(item, options.outputField);

    if (!input || !output) {
      return null;
    }

    const context = options.contextField ? this.getFieldValue(item, options.contextField) : {};
    const contextObj = context && typeof context === 'object' ? context as Record<string, unknown> : {};

    return {
      id: (itemObj.id as string) || defaultId,
      input: String(input),
      output: String(output),
      context: contextObj,
      weight: (itemObj.weight as number) || 1.0,
      labels: options.labelField ? this.getArrayValue(item, options.labelField) : [],
      metadata: (itemObj.metadata as Record<string, unknown>) || {},
      created_at: (itemObj.created_at as string) || new Date().toISOString(),
      validated_at: itemObj.validated_at as string
    };
  }

  private extractTrainingExampleFromCSV(
    row: string[], 
    headers: string[], 
    options: CSVParseOptions, 
    defaultId: string
  ): TrainingExample | null {
    const inputIndex = typeof options.inputColumn === 'number' 
      ? options.inputColumn 
      : headers.indexOf(options.inputColumn as string);
    
    const outputIndex = typeof options.outputColumn === 'number' 
      ? options.outputColumn 
      : headers.indexOf(options.outputColumn as string);

    if (inputIndex === -1 || outputIndex === -1 || !row[inputIndex] || !row[outputIndex]) {
      return null;
    }

    const labels = [];
    if (options.labelColumn !== undefined) {
      const labelIndex = typeof options.labelColumn === 'number' 
        ? options.labelColumn 
        : headers.indexOf(options.labelColumn as string);
      
      if (labelIndex !== -1 && row[labelIndex]) {
        labels.push(row[labelIndex]);
      }
    }

    const context: Record<string, unknown> = {};
    if (options.contextColumns) {
      options.contextColumns.forEach(col => {
        const colIndex = typeof col === 'number' ? col : headers.indexOf(col as string);
        if (colIndex !== -1 && row[colIndex]) {
          const fieldName = typeof col === 'number' ? headers[col] || `field_${col}` : col as string;
          context[fieldName] = row[colIndex];
        }
      });
    }

    return {
      id: defaultId,
      input: row[inputIndex].trim(),
      output: row[outputIndex].trim(),
      context,
      weight: 1.0,
      labels,
      metadata: {},
      created_at: new Date().toISOString()
    };
  }

  private parseCSVRow(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current);
    return result;
  }

  private getFieldValue(obj: unknown, field: string): unknown {
    if (!obj || typeof obj !== 'object') {
      return undefined;
    }

    const parts = field.split('.');
    let current: unknown = obj;
    
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = (current as Record<string, unknown>)[part];
      } else {
        return undefined;
      }
    }
    
    return current;
  }

  private getArrayValue(obj: unknown, field: string): string[] {
    const value = this.getFieldValue(obj, field);
    if (Array.isArray(value)) {
      return value.map(String);
    } else if (typeof value === 'string') {
      return [value];
    }
    return [];
  }

  private getFileFormat(filename: string): DatasetFormat {
    const extension = filename.split('.').pop()?.toLowerCase();
    return (extension as DatasetFormat) || 'txt';
  }

  private async readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file, 'utf-8');
    });
  }

  private generateMetadata(examples: TrainingExample[], file: File) {
    const text = examples.map(e => `${e.input} ${e.output}`).join(' ');
    
    return {
      recordCount: examples.length,
      averageLength: text.length / examples.length,
      vocabularySize: new Set(text.toLowerCase().match(/\w+/g) || []).size,
      uniqueSymbols: new Set(text).size
    };
  }

  private updateProgress(stage: ProcessingStage, progress: number, currentStep: string) {
    if (this.progressCallback) {
      this.progressCallback({
        stage,
        progress,
        currentStep,
        warnings: [],
        errors: []
      });
    }
  }
}

// Utility functions for common parsing scenarios
export const parseDefaultJSON = (file: File): Promise<FileParseResult> => {
  const processor = new DatasetProcessor();
  return processor.processFile(file, 'text_pairs', {
    inputField: 'input',
    outputField: 'output',
    isArray: true
  });
};

export const parseDefaultCSV = (file: File): Promise<FileParseResult> => {
  const processor = new DatasetProcessor();
  return processor.processFile(file, 'text_pairs', {
    delimiter: ',',
    hasHeader: true,
    inputColumn: 'input',
    outputColumn: 'output'
  });
};

export const parseConversationData = (file: File): Promise<FileParseResult> => {
  const processor = new DatasetProcessor();
  return processor.processFile(file, 'conversation', {
    inputField: 'human',
    outputField: 'assistant',
    isArray: true
  });
};

export const parseClassificationData = (file: File): Promise<FileParseResult> => {
  const processor = new DatasetProcessor();
  return processor.processFile(file, 'classification', {
    inputField: 'text',
    outputField: 'text',
    labelField: 'label',
    isArray: true
  });
};