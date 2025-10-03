import { LanguageModel } from "@/types/qllm";
import { EngineState } from "@/types/sai";
import { DisplayableModel, ModelStatus } from "@/types/shared";
import { formatTokenCount, formatLatency } from "@/components/qllm/utils";

export function adaptLanguageModelToDisplayable(model: LanguageModel): DisplayableModel {
  return {
    id: model.id,
    name: model.name,
    description: model.description,
    status: model.status,
    tags: [model.baseModel, ...(model.config.quantumEnhanced ? ['Quantum'] : []), ...(model.config.primeBasisIntegration ? ['Prime'] : [])],
    stats: [
      { label: 'Total Tokens', value: formatTokenCount(model.performance.totalTokens) },
      { label: 'Avg Latency', value: formatLatency(model.performance.averageLatency) },
      { label: 'Success Rate', value: `${(model.performance.successRate * 100).toFixed(1)}%` },
      { label: 'Conversations', value: model.performance.conversationsCount },
    ],
    fineTuningProgress: model.fineTuning ? {
      currentStep: model.fineTuning.currentStep,
      totalSteps: model.fineTuning.totalSteps,
      loss: model.fineTuning.loss,
      accuracy: model.fineTuning.accuracy,
    } : undefined,
    capabilities: model.capabilities,
    baseModel: model.baseModel,
  };
}
export function adaptEngineStateToDisplayable(engine: EngineState): DisplayableModel {
  const trainingSession = engine.training_history.length > 0 ? engine.training_history[0] : undefined;

  return {
    id: engine.id,
    name: engine.config.name,
    description: `A symbolic AI engine with ${engine.statistics.total_symbols_learned} symbols.`,
    status: (trainingSession?.status || 'idle') as ModelStatus,
    tags: [engine.config.symbol_mapping_type],
    stats: [
      { label: 'Processing Requests', value: engine.statistics.total_processing_requests },
      { label: 'Processed Texts', value: engine.statistics.total_processed_texts },
      { label: 'Symbols Learned', value: engine.statistics.total_symbols_learned },
      { label: 'Avg. Processing Time', value: `${(engine.statistics.average_processing_time / 1_000_000).toFixed(2)}ms` },
    ],
    fineTuningProgress: trainingSession ? {
      currentStep: trainingSession.current_epoch,
      totalSteps: trainingSession.total_epochs,
      loss: trainingSession.current_loss,
      accuracy: engine.statistics.last_training_accuracy,
    } : undefined,
    capabilities: ['symbolic-reasoning', 'pattern-detection', 'prime-factorization'],
    baseModel: 'SAI',
  };
}