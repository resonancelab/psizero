/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import DatasetUploadDialog from '@/components/sai/DatasetUploadDialog';
import { Dataset } from '@/lib/datasets/types';
import { calculateDatasetQuality } from '@/lib/datasets/analytics';
import { downloadDataset } from '@/lib/datasets/formatters';
import {
  Brain,
  Plus,
  Play,
  Pause,
  Square,
  Upload,
  Download,
  Settings,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  TrendingUp,
  Clock,
  Zap,
  Database,
  FileText,
  Activity,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Target,
  Users,
  Sparkles,
  LineChart,
  PieChart,
  Monitor,
  LucideIcon,
  Share,
  Lock
} from 'lucide-react';
import { ModelCard } from "@/components/qllm/ModelCard";
import { CreateModelDialog } from "@/components/qllm/CreateModelDialog";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { adaptEngineStateToDisplayable } from '@/lib/adapters';
import { EngineState } from '@/types/sai';

interface TrainingJob {
  id: string;
  engineId: string;
  engineName: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  startTime: string;
  estimatedCompletion?: string;
  metrics: {
    loss: number;
    accuracy: number;
    epoch: number;
    totalEpochs: number;
  };
}


const SAIManagement = () => {
  const { toast } = useToast();
  const [engines, setEngines] = useState<EngineState[]>([]);
  const [trainingJobs, setTrainingJobs] = useState<TrainingJob[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedEngine, setSelectedEngine] = useState<EngineState | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDatasetDialog, setShowDatasetDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const mockEngines: EngineState[] = [];
    const mockTrainingJobs: TrainingJob[] = [
      {
        id: 'job_1',
        engineId: 'engine_2',
        engineName: 'Technical-Claude-3',
        status: 'running',
        progress: 75,
        startTime: '2024-01-20T14:30:00Z',
        estimatedCompletion: '3 hours',
        metrics: {
          loss: 0.234,
          accuracy: 0.847,
          epoch: 750,
          totalEpochs: 1000
        }
      }
    ];
    const mockDatasets: Dataset[] = [
      {
        id: 'dataset_1',
        name: 'Customer Support Transcripts',
        description: 'A collection of customer support chat logs.',
        type: 'conversation',
        format: 'json',
        size: 128 * 1024,
        recordCount: 1250,
        uploadedAt: '2024-01-14T10:00:00Z',
        uploadedBy: 'current_user',
        status: 'ready',
        metadata: {
          originalFilename: 'support_transcripts.json',
          encoding: 'utf-8',
          averageLength: 85.5,
          vocabularySize: 2450,
          uniqueSymbols: 157,
          entropy: 0.67,
          complexity: {
            lexical: 0.65,
            syntactic: 0.58,
            semantic: 0.72,
            overall: 0.65
          },
          statistics: {
            totalCharacters: 106875,
            totalWords: 18950,
            totalSentences: 2840,
            averageWordsPerSentence: 6.7,
            averageCharactersPerWord: 5.6,
            mostCommonWords: [
              { word: 'help', count: 245, frequency: 0.013 },
              { word: 'issue', count: 198, frequency: 0.010 },
              { word: 'please', count: 167, frequency: 0.009 }
            ],
            characterDistribution: {},
            languageDetection: { language: 'en', confidence: 0.95 }
          }
        },
        examples: [],
        usedBy: ['engine_1'],
        tags: ['support', 'chat', 'customer-service']
      },
      {
        id: 'dataset_2',
        name: 'Technical Documentation',
        description: 'A collection of technical documents and code snippets.',
        type: 'text_corpus',
        format: 'txt',
        size: 256 * 1024,
        recordCount: 875,
        uploadedAt: '2024-01-11T08:15:00Z',
        uploadedBy: 'current_user',
        status: 'ready',
        metadata: {
          originalFilename: 'tech_docs.txt',
          encoding: 'utf-8',
          averageLength: 142.3,
          vocabularySize: 4200,
          uniqueSymbols: 243,
          entropy: 0.78,
          complexity: {
            lexical: 0.82,
            syntactic: 0.71,
            semantic: 0.85,
            overall: 0.79
          },
          statistics: {
            totalCharacters: 124513,
            totalWords: 21340,
            totalSentences: 1950,
            averageWordsPerSentence: 10.9,
            averageCharactersPerWord: 5.8,
            mostCommonWords: [
              { word: 'function', count: 189, frequency: 0.009 },
              { word: 'data', count: 156, frequency: 0.007 },
              { word: 'system', count: 134, frequency: 0.006 }
            ],
            characterDistribution: {},
            languageDetection: { language: 'en', confidence: 0.89 }
          }
        },
        examples: [],
        usedBy: ['engine_2'],
        tags: ['documentation', 'technical', 'code']
      }
    ];
    setEngines(mockEngines);
    setTrainingJobs(mockTrainingJobs);
    setDatasets(mockDatasets);
    setSelectedEngine(mockEngines[0]);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setEngines(prevEngines =>
        prevEngines.map(engine => {
          return engine;
        })
      );

      setTrainingJobs(prevJobs =>
        prevJobs.map(job => {
          return job;
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleCreateEngine = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Engine creation wizard will be available in the next update.",
    });
    setShowCreateDialog(false);
  };

  const handleStartTraining = (engineId: string) => {
    setEngines(prevEngines =>
      prevEngines.map(engine =>
        engine.id === engineId
          ? { ...engine, status: 'training' as const }
          : engine
      )
    );
    toast({
      title: "Training Started",
      description: "Symbolic AI engine training has begun.",
    });
  };

  const handleStopTraining = (engineId: string) => {
    setEngines(prevEngines =>
      prevEngines.map(engine =>
        engine.id === engineId
          ? { ...engine, status: 'idle' as const }
          : engine
      )
    );
    toast({
      title: "Training Stopped",
      description: "Training process has been halted.",
    });
  };

  const handleDeleteEngine = (engineId: string) => {
    setEngines(prevEngines => prevEngines.filter(engine => engine.id !== engineId));
    toast({
      title: "Engine Deleted",
      description: "Symbolic AI engine has been permanently removed.",
      variant: "destructive"
    });
  };

  const handleDatasetCreated = (dataset: Dataset) => {
    setDatasets(prev => [dataset, ...prev]);
    setShowDatasetDialog(false);
    toast({
      title: "Dataset Created",
      description: `Successfully created dataset "${dataset.name}" with ${dataset.recordCount} examples.`,
    });
  };

  const handleDeleteDataset = (datasetId: string) => {
    setDatasets(prev => prev.filter(d => d.id !== datasetId));
    toast({
      title: "Dataset Deleted",
      description: "Dataset has been permanently removed.",
      variant: "destructive"
    });
  };

  const handleDownloadDataset = (dataset: Dataset) => {
    if (dataset.examples.length > 0) {
      downloadDataset(dataset.examples, dataset.format, `${dataset.name}.${dataset.format}`);
    } else {
      toast({
        title: "No Data",
        description: "Dataset has no examples to download.",
        variant: "destructive"
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <DashboardPage
      title="SAI Management"
      description="Create, train, and manage symbolic AI engines with prime-based learning capabilities."
      actions={
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setShowDatasetDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Dataset
          </Button>

          <CreateModelDialog
            open={showCreateDialog}
            onOpenChange={setShowCreateDialog}
            onCreateModel={async () => handleCreateEngine()}
          />
        </div>
      }
    >
      <Tabs defaultValue="engines" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="engines">Engines</TabsTrigger>
          <TabsTrigger value="training">Training Jobs</TabsTrigger>
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="engines" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {engines.map((model) => (
              <ModelCard
                key={model.id}
                model={adaptEngineStateToDisplayable(model)}
                onSelect={() => setSelectedEngine(model)}
                onStartFineTuning={handleStartTraining}
                onStopFineTuning={handleStopTraining}
                onDelete={handleDeleteEngine}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="training" className="space-y-6">
          <StandardCard title="Training Jobs">
            <div className="space-y-4">
              {trainingJobs.map((job) => (
                <StandardCard
                  key={job.id}
                  title={job.engineName}
                  description={`Started ${new Date(job.startTime).toLocaleString()}`}
                  badge={{text: job.status, variant: 'default'}}
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Training Progress</span>
                        <span>{job.metrics.epoch}/{job.metrics.totalEpochs} epochs</span>
                      </div>
                      <Progress value={job.progress} />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <StatCard title="Loss" value={job.metrics.loss.toFixed(3)} />
                      <StatCard title="Accuracy" value={`${(job.metrics.accuracy * 100).toFixed(1)}%`} />
                      <StatCard title="Epoch" value={job.metrics.epoch} />
                      <StatCard title="Progress" value={`${job.progress.toFixed(1)}%`} />
                    </div>
                  </div>
                </StandardCard>
              ))}
              {trainingJobs.length === 0 && (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No active training jobs. Start training an engine to see progress here.
                  </p>
                </div>
              )}
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="datasets" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {datasets.map((dataset) => {
              const quality = calculateDatasetQuality(dataset.examples);
              return (
                <StandardCard
                  key={dataset.id}
                  title={dataset.name}
                  description={dataset.description}
                  icon={Database}
                  badge={{ text: dataset.format, variant: 'outline' }}
                  actions={
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadDataset(dataset)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteDataset(dataset.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  }
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Records</p>
                        <p className="font-semibold">{dataset.recordCount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Size</p>
                        <p className="font-semibold">{formatFileSize(dataset.size)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Quality</p>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{(quality.score * 100).toFixed(0)}%</p>
                          {quality.score > 0.8 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : quality.score > 0.6 ? (
                            <AlertCircle className="h-4 w-4 text-yellow-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Uploaded</p>
                        <p className="font-semibold">{new Date(dataset.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    {dataset.tags.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Tags:</p>
                        <div className="flex flex-wrap gap-1">
                          {dataset.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Used by engines:</p>
                      <div className="flex flex-wrap gap-1">
                        {dataset.usedBy.length > 0 ? dataset.usedBy.map((engineId) => {
                          const engine = engines.find(e => e.id === engineId);
                          return engine ? (
                            <Badge key={engineId} variant="outline" className="text-xs">
                              {engine.config.name}
                            </Badge>
                          ) : (
                            <Badge key={engineId} variant="outline" className="text-xs">
                              {engineId}
                            </Badge>
                          );
                        }) : (
                          <span className="text-xs text-muted-foreground">No engines using this dataset</span>
                        )}
                      </div>
                    </div>
                  </div>
                </StandardCard>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {selectedEngine && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StandardCard title="Training Metrics" icon={LineChart} description={`Real-time training performance for ${selectedEngine.config.name}`}>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <StatCard title="Current Loss" value={selectedEngine.training_history[0]?.current_loss.toFixed(3) || 'N/A'} />
                    <StatCard title="Accuracy" value={selectedEngine.statistics ? `${(selectedEngine.statistics.last_training_accuracy * 100).toFixed(1)}%` : 'N/A'} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Training Progress</p>
                    <div className="flex items-center gap-4">
                      <Progress
                        value={selectedEngine.training_history[0] ? (selectedEngine.training_history[0].current_epoch / selectedEngine.training_history[0].total_epochs) * 100 : 0}
                        className="flex-1"
                      />
                      <span className="text-sm font--medium">
                        {selectedEngine.training_history[0] ? `${selectedEngine.training_history[0].current_epoch}/${selectedEngine.training_history[0].total_epochs}` : '0/0'}
                      </span>
                    </div>
                  </div>
                </div>
              </StandardCard>

              <StandardCard title="Performance Analytics" icon={BarChart3} description="Usage statistics and performance metrics">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <StatCard title="Total Inferences" value={selectedEngine.statistics.total_processing_requests.toLocaleString()} />
                    <StatCard title="Success Rate" value={`${(selectedEngine.statistics.cache_hit_rate * 100).toFixed(1)}%`} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Avg Response Time</span>
                      <span className="font-semibold">{selectedEngine.statistics.average_processing_time}ms</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">This Week Usage</span>
                      <span className="font-semibold">{selectedEngine.statistics.total_processed_texts}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Symbol Mapping</span>
                      <Badge variant="outline">{selectedEngine.config.symbol_mapping_type}</Badge>
                    </div>
                  </div>
                </div>
              </StandardCard>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <DatasetUploadDialog
        open={showDatasetDialog}
        onOpenChange={setShowDatasetDialog}
        onDatasetCreated={handleDatasetCreated}
      />
    </DashboardPage>
  );
};

export default SAIManagement;