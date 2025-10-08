import React from 'react';

export interface ApiConfig {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  endpoint: string;
  params: Record<string, unknown>;
  defaultPayload: Record<string, unknown>;
  description: string;
}

export interface TelemetryPoint {
  t?: number;
  step?: number;
  S?: number;
  symbolicEntropy?: number;
  L?: number;
  lyapunovMetric?: number;
  satRate?: number;
  satisfactionRate?: number;
  dominance?: number;
  resonanceStrength?: number;
  timestamp?: string;
}

export interface SolutionMetrics {
  entropy?: number;
  plateauDetected?: boolean;
  dominance?: number;
  resonanceStrength?: number;
  convergenceTime?: number;
  iterations?: number;
}

export interface SRSData {
  telemetry: TelemetryPoint[];
  metrics: SolutionMetrics;
}

export interface PlaygroundState {
  selectedApi: string;
  isRunning: boolean;
  results: Record<string, unknown>;
  performance: {
    responseTime: number;
    success: boolean;
    timestamp: Date;
    error?: string;
  };
  visualizationData: unknown[];
  telemetryData: TelemetryPoint[];
  solutionMetrics: SolutionMetrics | null;
  apiStatus: {
    connected: boolean;
    authenticated: boolean;
    error?: string;
  } | null;
}