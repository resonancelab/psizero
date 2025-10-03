import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, X, Download, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TrainingExample } from '@/types/sai';
import { 
  Dataset, 
  DatasetType, 
  DatasetFormat, 
  ProcessingProgress,
  ValidationError,
  FileParseResult 
} from '@/lib/datasets/types';
import { DatasetProcessor } from '@/lib/datasets/processors';
import { createValidationSummary } from '@/lib/datasets/validators';
import { datasetAnalyzer, calculateDatasetQuality } from '@/lib/datasets/analytics';
import { datasetFormatter, downloadDataset } from '@/lib/datasets/formatters';

interface DatasetUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDatasetCreated: (dataset: Dataset) => void;
}

export const DatasetUploadDialog: React.FC<DatasetUploadDialogProps> = ({
  open,
  onOpenChange,
  onDatasetCreated
}) => {
  const [currentStep, setCurrentStep] = useState<'upload' | 'configure' | 'processing' | 'review' | 'complete'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [datasetName, setDatasetName] = useState('');
  const [datasetDescription, setDatasetDescription] = useState('');
  const [datasetType, setDatasetType] = useState<DatasetType>('text_pairs');
  const [processingProgress, setProcessingProgress] = useState<ProcessingProgress | null>(null);
  const [parseResult, setParseResult] = useState<FileParseResult | null>(null);
  const [validationSummary, setValidationSummary] = useState<ReturnType<typeof createValidationSummary> | null>(null);
  const [previewData, setPreviewData] = useState<TrainingExample[]>([]);
  const [qualityReport, setQualityReport] = useState<ReturnType<typeof calculateDatasetQuality> | null>(null);

  const resetDialog = useCallback(() => {
    setCurrentStep('upload');
    setSelectedFile(null);
    setDatasetName('');
    setDatasetDescription('');
    setDatasetType('text_pairs');
    setProcessingProgress(null);
    setParseResult(null);
    setValidationSummary(null);
    setPreviewData([]);
    setQualityReport(null);
  }, []);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setDatasetName(file.name.replace(/\.[^/.]+$/, ''));
    setCurrentStep('configure');
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, []);

  const handleProcessFile = async () => {
    if (!selectedFile) return;

    setCurrentStep('processing');
    
    const processor = new DatasetProcessor((progress) => {
      setProcessingProgress(progress);
    });

    try {
      const result = await processor.processFile(selectedFile, datasetType);
      setParseResult(result);
      
      if (result.success && result.data.length > 0) {
        // Generate validation summary
        const summary = createValidationSummary(result.errors);
        setValidationSummary(summary);
        
        // Set preview data (first 10 examples)
        setPreviewData(result.data.slice(0, 10));
        
        // Calculate quality metrics
        const quality = calculateDatasetQuality(result.data);
        setQualityReport(quality);
        
        setCurrentStep('review');
      } else {
        // Show errors
        const summary = createValidationSummary(result.errors);
        setValidationSummary(summary);
        setCurrentStep('review');
      }
    } catch (error) {
      console.error('Processing failed:', error);
      setParseResult({
        success: false,
        data: [],
        errors: [{
          type: 'format_error',
          message: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        warnings: [],
        metadata: {}
      });
      setCurrentStep('review');
    }
  };

  const handleCreateDataset = async () => {
    if (!parseResult?.success || !selectedFile) return;

    // Create dataset object
    const processingResults = datasetAnalyzer.analyzeDataset(parseResult.data);
    
    const dataset: Dataset = {
      id: `dataset_${Date.now()}`,
      name: datasetName,
      description: datasetDescription,
      type: datasetType,
      format: getFileFormat(selectedFile.name),
      size: selectedFile.size,
      recordCount: parseResult.data.length,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'current_user', // Should come from auth context
      status: 'ready',
      metadata: {
        originalFilename: selectedFile.name,
        encoding: 'utf-8',
        averageLength: parseResult.metadata.averageLength || 0,
        vocabularySize: parseResult.metadata.vocabularySize || 0,
        uniqueSymbols: parseResult.metadata.uniqueSymbols || 0,
        entropy: processingResults.entropyAnalysis.overallEntropy,
        complexity: datasetAnalyzer.calculateComplexity(parseResult.data),
        statistics: datasetAnalyzer.generateStatistics(parseResult.data)
      },
      examples: parseResult.data,
      processingResults,
      usedBy: [],
      tags: [],
      validationErrors: parseResult.errors.length > 0 ? parseResult.errors : undefined
    };

    onDatasetCreated(dataset);
    setCurrentStep('complete');
  };

  const getFileFormat = (filename: string): DatasetFormat => {
    const ext = filename.split('.').pop()?.toLowerCase();
    return (ext as DatasetFormat) || 'txt';
  };

  const renderUploadStep = () => (
    <div className="space-y-6">
      <div 
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-lg font-medium text-gray-900 mb-2">Upload Training Dataset</p>
        <p className="text-sm text-gray-600 mb-4">
          Drag and drop your file here, or click to browse
        </p>
        <p className="text-xs text-gray-500">
          Supported formats: JSON, JSONL, CSV, TXT (max 50MB)
        </p>
        <input
          id="file-input"
          type="file"
          accept=".json,.jsonl,.csv,.txt"
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          className="hidden"
        />
      </div>

      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">Dataset Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { type: 'text_pairs', label: 'Text Pairs', desc: 'Input-output training pairs' },
            { type: 'conversation', label: 'Conversation', desc: 'Chat/dialogue data' },
            { type: 'classification', label: 'Classification', desc: 'Labeled text data' },
            { type: 'text_corpus', label: 'Text Corpus', desc: 'Raw text for unsupervised learning' }
          ].map(({ type, label, desc }) => (
            <div key={type} className="p-4 border rounded-lg hover:bg-gray-50">
              <h4 className="font-medium text-gray-900">{label}</h4>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderConfigureStep = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
        <FileText className="h-5 w-5 text-blue-600" />
        <div className="flex-1">
          <p className="font-medium text-blue-900">{selectedFile?.name}</p>
          <p className="text-sm text-blue-700">
            {selectedFile?.size ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : ''}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="dataset-name">Dataset Name</Label>
          <Input
            id="dataset-name"
            value={datasetName}
            onChange={(e) => setDatasetName(e.target.value)}
            placeholder="Enter dataset name"
          />
        </div>

        <div>
          <Label htmlFor="dataset-description">Description (Optional)</Label>
          <Textarea
            id="dataset-description"
            value={datasetDescription}
            onChange={(e) => setDatasetDescription(e.target.value)}
            placeholder="Describe the purpose and content of this dataset"
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="dataset-type">Dataset Type</Label>
          <Select value={datasetType} onValueChange={(value) => setDatasetType(value as DatasetType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text_pairs">Text Pairs</SelectItem>
              <SelectItem value="conversation">Conversation</SelectItem>
              <SelectItem value="classification">Classification</SelectItem>
              <SelectItem value="text_corpus">Text Corpus</SelectItem>
              <SelectItem value="symbolic_pairs">Symbolic Pairs</SelectItem>
              <SelectItem value="generation">Generation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('upload')}>
          Back
        </Button>
        <Button onClick={handleProcessFile} disabled={!datasetName.trim()}>
          Process Dataset
        </Button>
      </div>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Processing Dataset</h3>
        <p className="text-sm text-gray-600">
          {processingProgress?.currentStep || 'Analyzing your data...'}
        </p>
      </div>

      {processingProgress && (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="capitalize">{processingProgress.stage.replace('_', ' ')}</span>
              <span>{processingProgress.progress}%</span>
            </div>
            <Progress value={processingProgress.progress} />
          </div>

          {processingProgress.warnings.length > 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {processingProgress.warnings.join(', ')}
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6">
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dataset Name</Label>
              <p className="font-medium">{datasetName}</p>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Badge variant="outline">{datasetType}</Badge>
            </div>
            <div className="space-y-2">
              <Label>Records</Label>
              <p className="font-medium">{parseResult?.data.length.toLocaleString()}</p>
            </div>
            <div className="space-y-2">
              <Label>File Size</Label>
              <p className="font-medium">
                {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : 'N/A'}
              </p>
            </div>
          </div>

          {qualityReport && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-3">Quality Score: {(qualityReport.score * 100).toFixed(1)}%</h4>
              
              {qualityReport.strengths.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium text-green-700 mb-1">Strengths:</p>
                  <ul className="text-sm text-green-600 space-y-1">
                    {qualityReport.strengths.map((strength, index) => (
                      <li key={index}>• {strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {qualityReport.issues.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-amber-700 mb-1">Areas for Improvement:</p>
                  <ul className="text-sm text-amber-600 space-y-1">
                    {qualityReport.issues.map((issue, index) => (
                      <li key={index}>• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-medium">Data Preview ({previewData.length} of {parseResult?.data.length})</h4>
            {parseResult?.success && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadDataset(parseResult.data, 'json', `${datasetName}_processed.json`)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </div>
          
          <ScrollArea className="h-96 border rounded-lg p-4">
            <div className="space-y-4">
              {previewData.map((example, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded border">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-600">Input</Label>
                      <p className="text-sm mt-1">{example.input}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">Output</Label>
                      <p className="text-sm mt-1">{example.output}</p>
                    </div>
                  </div>
                  {example.labels.length > 0 && (
                    <div className="mt-2 flex gap-1">
                      {example.labels.map(label => (
                        <Badge key={label} variant="secondary" className="text-xs">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          {parseResult?.metadata && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Average Length</Label>
                <p className="font-medium">{parseResult.metadata.averageLength?.toFixed(1)} characters</p>
              </div>
              <div className="space-y-2">
                <Label>Vocabulary Size</Label>
                <p className="font-medium">{parseResult.metadata.vocabularySize?.toLocaleString()}</p>
              </div>
              <div className="space-y-2">
                <Label>Unique Symbols</Label>
                <p className="font-medium">{parseResult.metadata.uniqueSymbols?.toLocaleString()}</p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="issues" className="space-y-4">
          {validationSummary && (
            <div className="space-y-4">
              {validationSummary.critical.length > 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-medium mb-2">{validationSummary.critical.length} critical issues found:</p>
                    <ul className="text-sm space-y-1">
                      {validationSummary.critical.slice(0, 5).map((error, index) => (
                        <li key={index}>• {error.message}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {validationSummary.warnings.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-medium mb-2">{validationSummary.warnings.length} warnings:</p>
                    <ul className="text-sm space-y-1">
                      {validationSummary.warnings.slice(0, 5).map((error, index) => (
                        <li key={index}>• {error.message}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {validationSummary.total === 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    No validation issues found. Dataset is ready for training.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('configure')}>
          Back
        </Button>
        <Button 
          onClick={handleCreateDataset}
          disabled={!parseResult?.success || (validationSummary?.critical.length || 0) > 0}
        >
          Create Dataset
        </Button>
      </div>
    </div>
  );

  const renderCompleteStep = () => (
    <div className="text-center space-y-6">
      <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircle className="h-8 w-8 text-green-600" />
      </div>
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Dataset Created Successfully!</h3>
        <p className="text-gray-600">
          Your dataset "{datasetName}" has been processed and is ready for training.
        </p>
      </div>
      <Button onClick={() => { resetDialog(); onOpenChange(false); }}>
        Done
      </Button>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(open) => { if (!open) resetDialog(); onOpenChange(open); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Training Dataset
          </DialogTitle>
          <DialogDescription>
            Upload and process training data for your symbolic AI engine
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          {currentStep === 'upload' && renderUploadStep()}
          {currentStep === 'configure' && renderConfigureStep()}
          {currentStep === 'processing' && renderProcessingStep()}
          {currentStep === 'review' && renderReviewStep()}
          {currentStep === 'complete' && renderCompleteStep()}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DatasetUploadDialog;