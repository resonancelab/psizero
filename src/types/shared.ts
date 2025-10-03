export type ModelStatus = 'ready' | 'training' | 'fine-tuning' | 'error' | 'deploying' | 'idle' | 'completed' | 'paused' | 'starting';

export interface DisplayableModel {
  id: string;
  name: string;
  description?: string;
  status: ModelStatus;
  tags: string[];
  stats: {
    label: string;
    value: string | number;
  }[];
  fineTuningProgress?: {
    currentStep: number;
    totalSteps: number;
    loss: number;
    accuracy: number;
  };
  capabilities: string[];
  baseModel?: string;
}