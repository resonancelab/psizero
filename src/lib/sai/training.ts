// SAI Training Pipeline and Model Management
import { 
  TrainingContext, 
  TrainingMetrics, 
  PrimeMapping, 
  SymbolMappingConfig, 
  SymbolMappingResult,
  SymbolInfo,
  EncodingResult,
  DecodingResult
} from './types';
import { SAIPrimeMappingEngine } from './mapping';
import { SAIEncoder } from './encoding';
import { SAIEntropyCalculator } from './entropy';
import { SAISymbolAnalyzer } from './symbols';

export interface TrainingSession {
  id: string;
  engineId: string;
  status: 'initializing' | 'running' | 'paused' | 'completed' | 'failed';
  config: TrainingConfiguration;
  progress: TrainingProgress;
  metrics: TrainingMetrics;
  logs: TrainingLog[];
  createdAt: string;
  updatedAt: string;
}

export interface TrainingConfiguration {
  maxEpochs: number;
  batchSize: number;
  learningRate: number;
  validationSplit: number;
  earlyStoppingPatience: number;
  symbolMappingConfig: SymbolMappingConfig;
  optimizationGoals: {
    maximizeCompression: boolean;
    minimizeError: boolean;
    balanceDistribution: boolean;
    preserveSemantics: boolean;
  };
  dataAugmentation: {
    enabled: boolean;
    noiseLevel: number;
    synonymReplacement: boolean;
    contextualVariations: boolean;
  };
}

export interface TrainingProgress {
  currentEpoch: number;
  totalEpochs: number;
  processedSamples: number;
  totalSamples: number;
  batchesCompleted: number;
  totalBatches: number;
  timeElapsed: number;
  estimatedTimeRemaining: number;
  currentLoss: number;
  bestLoss: number;
  validationAccuracy: number;
  learningCurve: Array<{
    epoch: number;
    trainLoss: number;
    validationLoss: number;
    accuracy: number;
    timestamp: string;
  }>;
}

export interface TrainingLog {
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  timestamp: string;
  epoch?: number;
  metrics?: Partial<TrainingMetrics>;
}

export interface ModelCheckpoint {
  epoch: number;
  mappings: PrimeMapping[];
  metrics: TrainingMetrics;
  config: SymbolMappingConfig;
  timestamp: string;
  size: number;
  hash: string;
}

export interface TrainingBatch {
  id: string;
  texts: string[];
  labels?: string[];
  metadata: {
    batchIndex: number;
    epochIndex: number;
    size: number;
    processingTime?: number;
  };
}

export class SAITrainingEngine {
  private sessions: Map<string, TrainingSession> = new Map();
  private mappingEngine: SAIPrimeMappingEngine;
  private encoder: SAIEncoder;
  private entropyCalculator: SAIEntropyCalculator;
  private symbolAnalyzer: SAISymbolAnalyzer;
  private checkpoints: Map<string, ModelCheckpoint[]> = new Map();

  constructor() {
    this.mappingEngine = new SAIPrimeMappingEngine();
    this.encoder = new SAIEncoder([]);
    this.entropyCalculator = new SAIEntropyCalculator();
    this.symbolAnalyzer = new SAISymbolAnalyzer();
  }

  // Create a new training session
  async createTrainingSession(
    engineId: string,
    config: TrainingConfiguration
  ): Promise<TrainingSession> {
    const sessionId = this.generateSessionId();
    
    const session: TrainingSession = {
      id: sessionId,
      engineId,
      status: 'initializing',
      config,
      progress: {
        currentEpoch: 0,
        totalEpochs: config.maxEpochs,
        processedSamples: 0,
        totalSamples: 0,
        batchesCompleted: 0,
        totalBatches: 0,
        timeElapsed: 0,
        estimatedTimeRemaining: 0,
        currentLoss: 0,
        bestLoss: Infinity,
        validationAccuracy: 0,
        learningCurve: []
      },
      metrics: {
        mappingAccuracy: 0,
        encodingEfficiency: 0,
        entropyReduction: 0,
        compressionRatio: 1,
        convergenceRate: 0,
        stabilityScore: 0,
        customMetrics: {}
      },
      logs: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.sessions.set(sessionId, session);
    this.log(session, 'info', `Training session ${sessionId} created for engine ${engineId}`);
    
    return session;
  }

  // Start training with dataset
  async startTraining(
    sessionId: string,
    trainingData: string[],
    validationData?: string[]
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Training session ${sessionId} not found`);
    }

    try {
      session.status = 'running';
      session.updatedAt = new Date().toISOString();
      
      this.log(session, 'info', 'Starting training process');
      
      // Initialize training parameters
      await this.initializeTraining(session, trainingData, validationData);
      
      // Main training loop
      for (let epoch = 1; epoch <= session.config.maxEpochs; epoch++) {
        await this.trainEpoch(session, trainingData, validationData, epoch);
        
        // Check for early stopping
        if (await this.shouldStopEarly(session)) {
          this.log(session, 'info', `Early stopping triggered at epoch ${epoch}`);
          break;
        }
        
        // Create checkpoint
        if (epoch % 10 === 0 || epoch === session.config.maxEpochs) {
          await this.createCheckpoint(session, epoch);
        }
      }
      
      session.status = 'completed';
      this.log(session, 'info', 'Training completed successfully');
      
    } catch (error) {
      session.status = 'failed';
      this.log(session, 'error', `Training failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  // Train a single epoch
  private async trainEpoch(
    session: TrainingSession,
    trainingData: string[],
    validationData: string[] | undefined,
    epoch: number
  ): Promise<void> {
    const startTime = Date.now();
    session.progress.currentEpoch = epoch;
    
    // Create batches
    const batches = this.createBatches(trainingData, session.config.batchSize, epoch);
    session.progress.totalBatches = batches.length;
    session.progress.batchesCompleted = 0;
    
    let epochLoss = 0;
    const epochMetrics: Partial<TrainingMetrics> = {};
    
    // Process each batch
    for (const batch of batches) {
      const batchStartTime = Date.now();
      
      // Train on batch
      const batchResult = await this.processBatch(session, batch);
      epochLoss += batchResult.loss;
      
      // Update batch metrics
      batch.metadata.processingTime = Date.now() - batchStartTime;
      session.progress.batchesCompleted++;
      session.progress.processedSamples += batch.texts.length;
      
      // Update progress
      this.updateProgress(session, startTime);
    }
    
    // Calculate epoch metrics
    const averageLoss = epochLoss / batches.length;
    session.progress.currentLoss = averageLoss;
    
    if (averageLoss < session.progress.bestLoss) {
      session.progress.bestLoss = averageLoss;
    }
    
    // Validate if validation data provided
    let validationLoss = 0;
    let validationAccuracy = 0;
    
    if (validationData && validationData.length > 0) {
      const validationResult = await this.validateModel(session, validationData);
      validationLoss = validationResult.loss;
      validationAccuracy = validationResult.accuracy;
      session.progress.validationAccuracy = validationAccuracy;
    }
    
    // Update learning curve
    session.progress.learningCurve.push({
      epoch,
      trainLoss: averageLoss,
      validationLoss,
      accuracy: validationAccuracy,
      timestamp: new Date().toISOString()
    });
    
    // Update session metrics
    this.updateSessionMetrics(session, epochMetrics);
    
    this.log(session, 'info', 
      `Epoch ${epoch}/${session.config.maxEpochs} - Loss: ${averageLoss.toFixed(4)}, ` +
      `Val Acc: ${validationAccuracy.toFixed(4)}, Time: ${Date.now() - startTime}ms`
    );
  }

  // Process a training batch
  private async processBatch(
    session: TrainingSession,
    batch: TrainingBatch
  ): Promise<{ loss: number; metrics: Partial<TrainingMetrics> }> {
    
    // Analyze symbols in batch
    const allText = batch.texts.join(' ');
    const symbols = this.symbolAnalyzer.analyzeText(allText);
    
    // Generate mappings
    const mappingResult = this.mappingEngine.generateMappings(
      symbols,
      session.config.symbolMappingConfig
    );
    
    // Update encoder with new mappings
    this.encoder.loadMappings(mappingResult.mappings);
    
    // Calculate batch loss and metrics
    let totalLoss = 0;
    let totalCompressionRatio = 0;
    let totalAccuracy = 0;
    
    for (const text of batch.texts) {
      // Encode text
      const encodingResult = this.encoder.encode(text);
      
      // Decode and compare
      const decodingResult = this.encoder.decode(encodingResult.encodedSignature);
      
      // Calculate loss (based on reconstruction error and compression efficiency)
      const reconstructionLoss = this.calculateReconstructionLoss(text, decodingResult.decodedText);
      const compressionLoss = this.calculateCompressionLoss(encodingResult.compressionRatio);
      const loss = reconstructionLoss + compressionLoss;
      
      totalLoss += loss;
      totalCompressionRatio += encodingResult.compressionRatio;
      totalAccuracy += decodingResult.accuracy;
    }
    
    const averageLoss = totalLoss / batch.texts.length;
    const averageCompressionRatio = totalCompressionRatio / batch.texts.length;
    const averageAccuracy = totalAccuracy / batch.texts.length;
    
    return {
      loss: averageLoss,
      metrics: {
        mappingAccuracy: averageAccuracy,
        compressionRatio: averageCompressionRatio,
        encodingEfficiency: 1 / averageCompressionRatio
      }
    };
  }

  // Validate model performance
  private async validateModel(
    session: TrainingSession,
    validationData: string[]
  ): Promise<{ loss: number; accuracy: number; metrics: Partial<TrainingMetrics> }> {
    
    let totalLoss = 0;
    let totalAccuracy = 0;
    let totalCompressionRatio = 0;
    
    for (const text of validationData) {
      const encodingResult = this.encoder.encode(text);
      const decodingResult = this.encoder.decode(encodingResult.encodedSignature);
      
      const loss = this.calculateReconstructionLoss(text, decodingResult.decodedText);
      totalLoss += loss;
      totalAccuracy += decodingResult.accuracy;
      totalCompressionRatio += encodingResult.compressionRatio;
    }
    
    const averageLoss = totalLoss / validationData.length;
    const averageAccuracy = totalAccuracy / validationData.length;
    const averageCompressionRatio = totalCompressionRatio / validationData.length;
    
    return {
      loss: averageLoss,
      accuracy: averageAccuracy,
      metrics: {
        mappingAccuracy: averageAccuracy,
        compressionRatio: averageCompressionRatio,
        encodingEfficiency: 1 / averageCompressionRatio
      }
    };
  }

  // Get training session status
  getTrainingSession(sessionId: string): TrainingSession | undefined {
    return this.sessions.get(sessionId);
  }

  // List all training sessions
  listTrainingSessions(engineId?: string): TrainingSession[] {
    const sessions = Array.from(this.sessions.values());
    return engineId ? sessions.filter(s => s.engineId === engineId) : sessions;
  }

  // Pause training session
  pauseTraining(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && session.status === 'running') {
      session.status = 'paused';
      session.updatedAt = new Date().toISOString();
      this.log(session, 'info', 'Training paused');
    }
  }

  // Resume training session
  resumeTraining(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && session.status === 'paused') {
      session.status = 'running';
      session.updatedAt = new Date().toISOString();
      this.log(session, 'info', 'Training resumed');
    }
  }

  // Stop training session
  stopTraining(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && (session.status === 'running' || session.status === 'paused')) {
      session.status = 'completed';
      session.updatedAt = new Date().toISOString();
      this.log(session, 'info', 'Training stopped manually');
    }
  }

  // Export trained model
  async exportModel(sessionId: string): Promise<{
    mappings: PrimeMapping[];
    config: SymbolMappingConfig;
    metrics: TrainingMetrics;
    metadata: {
      sessionId: string;
      engineId: string;
      epoch: number;
      timestamp: string;
      version: string;
    };
  }> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Training session ${sessionId} not found`);
    }

    // Get latest checkpoint or current state
    const checkpoints = this.checkpoints.get(sessionId) || [];
    const latestCheckpoint = checkpoints[checkpoints.length - 1];

    if (latestCheckpoint) {
      return {
        mappings: latestCheckpoint.mappings,
        config: latestCheckpoint.config,
        metrics: latestCheckpoint.metrics,
        metadata: {
          sessionId,
          engineId: session.engineId,
          epoch: latestCheckpoint.epoch,
          timestamp: latestCheckpoint.timestamp,
          version: '1.0.0'
        }
      };
    }

    throw new Error('No trained model available for export');
  }

  // Private helper methods
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async initializeTraining(
    session: TrainingSession,
    trainingData: string[],
    validationData?: string[]
  ): Promise<void> {
    session.progress.totalSamples = trainingData.length;
    session.progress.totalBatches = Math.ceil(trainingData.length / session.config.batchSize);
    
    // Initialize checkpoints array
    this.checkpoints.set(session.id, []);
    
    this.log(session, 'info', 
      `Initialized training with ${trainingData.length} samples, ` +
      `${validationData?.length || 0} validation samples`
    );
  }

  private createBatches(data: string[], batchSize: number, epoch: number): TrainingBatch[] {
    const batches: TrainingBatch[] = [];
    
    for (let i = 0; i < data.length; i += batchSize) {
      const batchTexts = data.slice(i, Math.min(i + batchSize, data.length));
      
      batches.push({
        id: `batch_${epoch}_${Math.floor(i / batchSize)}`,
        texts: batchTexts,
        metadata: {
          batchIndex: Math.floor(i / batchSize),
          epochIndex: epoch,
          size: batchTexts.length
        }
      });
    }
    
    return batches;
  }

  private updateProgress(session: TrainingSession, epochStartTime: number): void {
    const currentTime = Date.now();
    session.progress.timeElapsed = currentTime - new Date(session.createdAt).getTime();
    
    // Estimate remaining time based on current progress
    const progressRatio = session.progress.processedSamples / session.progress.totalSamples;
    if (progressRatio > 0) {
      const estimatedTotalTime = session.progress.timeElapsed / progressRatio;
      session.progress.estimatedTimeRemaining = estimatedTotalTime - session.progress.timeElapsed;
    }
    
    session.updatedAt = new Date().toISOString();
  }

  private updateSessionMetrics(
    session: TrainingSession,
    epochMetrics: Partial<TrainingMetrics>
  ): void {
    // Update session metrics with exponential moving average
    const alpha = 0.1; // Smoothing factor
    
    for (const [key, value] of Object.entries(epochMetrics)) {
      if (typeof value === 'number') {
        // Handle known metrics
        if (key in session.metrics && key !== 'customMetrics') {
          const currentValue = (session.metrics as unknown as Record<string, number>)[key] || 0;
          (session.metrics as unknown as Record<string, number>)[key] = alpha * value + (1 - alpha) * currentValue;
        } else {
          // Handle custom metrics
          const currentValue = session.metrics.customMetrics[key] || 0;
          session.metrics.customMetrics[key] = alpha * value + (1 - alpha) * currentValue;
        }
      }
    }
    
    // Calculate convergence rate
    if (session.progress.learningCurve.length > 1) {
      const recent = session.progress.learningCurve.slice(-5);
      const lossChanges = recent.slice(1).map((point, i) => 
        Math.abs(point.trainLoss - recent[i].trainLoss)
      );
      session.metrics.convergenceRate = lossChanges.reduce((sum, change) => sum + change, 0) / lossChanges.length;
    }
  }

  private async shouldStopEarly(session: TrainingSession): Promise<boolean> {
    if (session.progress.learningCurve.length < session.config.earlyStoppingPatience) {
      return false;
    }
    
    // Check if validation loss has not improved for patience epochs
    const recentLosses = session.progress.learningCurve
      .slice(-session.config.earlyStoppingPatience)
      .map(point => point.validationLoss);
    
    const bestRecentLoss = Math.min(...recentLosses);
    const currentLoss = recentLosses[recentLosses.length - 1];
    
    return currentLoss >= bestRecentLoss;
  }

  private async createCheckpoint(session: TrainingSession, epoch: number): Promise<void> {
    // Create checkpoint with current model state
    const checkpoint: ModelCheckpoint = {
      epoch,
      mappings: [], // Current mappings would be stored here
      metrics: { ...session.metrics },
      config: { ...session.config.symbolMappingConfig },
      timestamp: new Date().toISOString(),
      size: 0, // Calculate actual size
      hash: this.generateCheckpointHash(session.id, epoch)
    };
    
    const checkpoints = this.checkpoints.get(session.id) || [];
    checkpoints.push(checkpoint);
    this.checkpoints.set(session.id, checkpoints);
    
    this.log(session, 'info', `Checkpoint created for epoch ${epoch}`);
  }

  private calculateReconstructionLoss(original: string, reconstructed: string): number {
    // Simple character-based loss
    let errors = 0;
    const maxLength = Math.max(original.length, reconstructed.length);
    
    for (let i = 0; i < maxLength; i++) {
      if (original[i] !== reconstructed[i]) {
        errors++;
      }
    }
    
    return errors / maxLength;
  }

  private calculateCompressionLoss(compressionRatio: number): number {
    // Penalize poor compression
    return Math.max(0, compressionRatio - 0.5); // Target 50% compression
  }

  private generateCheckpointHash(sessionId: string, epoch: number): string {
    return `hash_${sessionId}_${epoch}_${Date.now()}`;
  }

  private log(session: TrainingSession, level: TrainingLog['level'], message: string): void {
    const logEntry: TrainingLog = {
      level,
      message,
      timestamp: new Date().toISOString(),
      epoch: session.progress.currentEpoch
    };
    
    session.logs.push(logEntry);
    
    // Keep only recent logs to prevent memory issues
    if (session.logs.length > 1000) {
      session.logs = session.logs.slice(-500);
    }
  }
}

// Export utility functions
export function createDefaultTrainingConfig(): TrainingConfiguration {
  return {
    maxEpochs: 100,
    batchSize: 32,
    learningRate: 0.001,
    validationSplit: 0.2,
    earlyStoppingPatience: 10,
    symbolMappingConfig: {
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
    optimizationGoals: {
      maximizeCompression: true,
      minimizeError: true,
      balanceDistribution: true,
      preserveSemantics: false
    },
    dataAugmentation: {
      enabled: false,
      noiseLevel: 0.1,
      synonymReplacement: false,
      contextualVariations: false
    }
  };
}

// SAITrainingEngine is already exported above