// Dataset Format Conversion and Export Library
import { TrainingExample } from '@/types/sai';
import { Dataset, DatasetFormat } from './types';

export class DatasetFormatter {
  // Convert training examples to various formats
  toJSON(examples: TrainingExample[], pretty = true): string {
    return JSON.stringify(examples, null, pretty ? 2 : 0);
  }

  toJSONL(examples: TrainingExample[]): string {
    return examples.map(example => JSON.stringify(example)).join('\n');
  }

  toCSV(examples: TrainingExample[], includeMetadata = false): string {
    if (examples.length === 0) return '';

    // Define columns
    const baseColumns = ['id', 'input', 'output', 'weight', 'labels', 'created_at'];
    const metadataColumns = includeMetadata ? this.extractMetadataColumns(examples) : [];
    const contextColumns = this.extractContextColumns(examples);
    
    const allColumns = [...baseColumns, ...contextColumns, ...metadataColumns];
    
    // Create header
    const header = allColumns.join(',');
    
    // Create rows
    const rows = examples.map(example => {
      const row = [
        this.escapeCSV(example.id),
        this.escapeCSV(example.input),
        this.escapeCSV(example.output),
        example.weight || 1.0,
        this.escapeCSV(example.labels.join(';')),
        example.created_at
      ];
      
      // Add context columns
      contextColumns.forEach(col => {
        const value = example.context?.[col] || '';
        row.push(this.escapeCSV(String(value)));
      });
      
      // Add metadata columns
      if (includeMetadata) {
        metadataColumns.forEach(col => {
          const value = example.metadata?.[col] || '';
          row.push(this.escapeCSV(String(value)));
        });
      }
      
      return row.join(',');
    });
    
    return [header, ...rows].join('\n');
  }

  // Convert to plain text format
  toText(examples: TrainingExample[], format: 'pairs' | 'dialogue' | 'simple' = 'pairs'): string {
    switch (format) {
      case 'pairs':
        return examples.map(example => 
          `Input: ${example.input}\nOutput: ${example.output}\n---`
        ).join('\n');
        
      case 'dialogue':
        return examples.map(example => 
          `Human: ${example.input}\nAssistant: ${example.output}\n`
        ).join('\n');
        
      case 'simple':
        return examples.map(example => 
          `${example.input} -> ${example.output}`
        ).join('\n');
        
      default:
        return this.toText(examples, 'pairs');
    }
  }

  // Create downloadable file
  createDownloadableFile(
    examples: TrainingExample[], 
    format: DatasetFormat, 
    filename?: string
  ): { blob: Blob; filename: string } {
    let content: string;
    let mimeType: string;
    let extension: string;

    switch (format) {
      case 'json':
        content = this.toJSON(examples);
        mimeType = 'application/json';
        extension = 'json';
        break;
        
      case 'jsonl':
        content = this.toJSONL(examples);
        mimeType = 'application/jsonl';
        extension = 'jsonl';
        break;
        
      case 'csv':
        content = this.toCSV(examples, true);
        mimeType = 'text/csv';
        extension = 'csv';
        break;
        
      case 'txt':
        content = this.toText(examples, 'pairs');
        mimeType = 'text/plain';
        extension = 'txt';
        break;
        
      default:
        throw new Error(`Unsupported format: ${format}`);
    }

    const blob = new Blob([content], { type: mimeType });
    const finalFilename = filename || `dataset_${new Date().toISOString().split('T')[0]}.${extension}`;
    
    return { blob, filename: finalFilename };
  }

  // Generate training data summary
  generateSummary(dataset: Dataset): string {
    const summary = [
      `Dataset: ${dataset.name}`,
      `Description: ${dataset.description || 'No description provided'}`,
      `Type: ${dataset.type}`,
      `Format: ${dataset.format}`,
      `Records: ${dataset.recordCount.toLocaleString()}`,
      `Size: ${this.formatFileSize(dataset.size)}`,
      `Uploaded: ${new Date(dataset.uploadedAt).toLocaleDateString()}`,
      '',
      'Statistics:',
      `- Average length: ${dataset.metadata.averageLength.toFixed(1)} characters`,
      `- Vocabulary size: ${dataset.metadata.vocabularySize.toLocaleString()} unique words`,
      `- Unique symbols: ${dataset.metadata.uniqueSymbols.toLocaleString()}`,
      `- Entropy: ${dataset.metadata.entropy.toFixed(3)}`,
      ''
    ];

    if (dataset.processingResults) {
      summary.push(
        'Processing Results:',
        `- Quality score: ${(dataset.processingResults.qualityScore * 100).toFixed(1)}%`,
        `- Symbol mappings: ${dataset.processingResults.symbolMappings.length}`,
        `- Overall entropy: ${dataset.processingResults.entropyAnalysis.overallEntropy.toFixed(3)}`,
        ''
      );

      if (dataset.processingResults.recommendations.length > 0) {
        summary.push('Recommendations:');
        dataset.processingResults.recommendations.forEach(rec => {
          summary.push(`- ${rec}`);
        });
      }
    }

    if (dataset.validationErrors && dataset.validationErrors.length > 0) {
      summary.push(
        '',
        'Validation Issues:',
        ...dataset.validationErrors.slice(0, 5).map(error => `- ${error.message}`)
      );
      
      if (dataset.validationErrors.length > 5) {
        summary.push(`- ... and ${dataset.validationErrors.length - 5} more issues`);
      }
    }

    return summary.join('\n');
  }

  // Convert dataset to training format for specific frameworks
  toHuggingFaceFormat(examples: TrainingExample[]): string {
    const formatted = examples.map(example => ({
      text: example.input,
      target: example.output,
      labels: example.labels,
      metadata: {
        id: example.id,
        weight: example.weight,
        created_at: example.created_at
      }
    }));

    return JSON.stringify({ data: formatted }, null, 2);
  }

  toOpenAIFormat(examples: TrainingExample[]): string {
    const formatted = examples.map(example => ({
      prompt: example.input,
      completion: example.output,
      metadata: {
        id: example.id,
        labels: example.labels,
        weight: example.weight
      }
    }));

    return formatted.map(item => JSON.stringify(item)).join('\n');
  }

  toCoTFormat(examples: TrainingExample[]): string {
    // Chain of Thought format
    const formatted = examples.map(example => {
      const reasoning = example.context?.reasoning || 'Let me think step by step.';
      return {
        input: example.input,
        reasoning: reasoning,
        output: example.output
      };
    });

    return JSON.stringify(formatted, null, 2);
  }

  // Import from various formats
  fromHuggingFaceDataset(data: string): TrainingExample[] {
    try {
      const parsed = JSON.parse(data);
      const items = parsed.data || parsed;
      
      if (!Array.isArray(items)) {
        throw new Error('Expected array of training examples');
      }

      return items.map((item, index) => ({
        id: item.metadata?.id || `hf_${index}`,
        input: item.text || item.input || '',
        output: item.target || item.output || '',
        context: {},
        weight: item.metadata?.weight || 1.0,
        labels: item.labels || [],
        metadata: item.metadata || {},
        created_at: item.metadata?.created_at || new Date().toISOString()
      }));
    } catch (error) {
      throw new Error(`Failed to parse HuggingFace format: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  fromOpenAIDataset(data: string): TrainingExample[] {
    try {
      const lines = data.split('\n').filter(line => line.trim());
      
      return lines.map((line, index) => {
        const item = JSON.parse(line);
        return {
          id: item.metadata?.id || `openai_${index}`,
          input: item.prompt || '',
          output: item.completion || '',
          context: {},
          weight: item.metadata?.weight || 1.0,
          labels: item.metadata?.labels || [],
          metadata: item.metadata || {},
          created_at: new Date().toISOString()
        };
      });
    } catch (error) {
      throw new Error(`Failed to parse OpenAI format: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper methods
  private escapeCSV(value: string | number): string {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  private extractMetadataColumns(examples: TrainingExample[]): string[] {
    const columns = new Set<string>();
    
    examples.forEach(example => {
      if (example.metadata) {
        Object.keys(example.metadata).forEach(key => columns.add(key));
      }
    });
    
    return Array.from(columns).sort();
  }

  private extractContextColumns(examples: TrainingExample[]): string[] {
    const columns = new Set<string>();
    
    examples.forEach(example => {
      if (example.context) {
        Object.keys(example.context).forEach(key => columns.add(key));
      }
    });
    
    return Array.from(columns).sort();
  }

  private formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}

// Export singleton instance
export const datasetFormatter = new DatasetFormatter();

// Utility functions for common operations
export function downloadDataset(examples: TrainingExample[], format: DatasetFormat, filename?: string): void {
  const { blob, filename: finalFilename } = datasetFormatter.createDownloadableFile(examples, format, filename);
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(examples: TrainingExample[], format: DatasetFormat): Promise<void> {
  let content: string;
  
  switch (format) {
    case 'json':
      content = datasetFormatter.toJSON(examples);
      break;
    case 'csv':
      content = datasetFormatter.toCSV(examples);
      break;
    case 'txt':
      content = datasetFormatter.toText(examples);
      break;
    default:
      content = datasetFormatter.toJSON(examples);
  }
  
  return navigator.clipboard.writeText(content);
}

export function shareDataset(dataset: Dataset): string {
  // Generate shareable summary
  return datasetFormatter.generateSummary(dataset);
}