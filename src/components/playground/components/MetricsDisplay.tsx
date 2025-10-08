import React from 'react';
import { Badge } from "@/components/ui/badge";
import { SolutionMetrics, TelemetryPoint } from '../types';

interface MetricsDisplayProps {
  metrics: SolutionMetrics | null;
  telemetry: TelemetryPoint[];
  isRunning: boolean;
  selectedProblem: string;
}

export const MetricsDisplay: React.FC<MetricsDisplayProps> = ({
  metrics,
  telemetry,
  isRunning,
  selectedProblem
}) => {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="font-medium text-gray-900 dark:text-white">API Status:</div>
          <Badge variant={isRunning ? "default" : "secondary"}>
            {isRunning ? "Processing" : "Ready"}
          </Badge>
        </div>
        <div>
          <div className="font-medium text-gray-900 dark:text-white">Selected:</div>
          <div className="text-gray-900 dark:text-white">{selectedProblem}</div>
        </div>
      </div>

      {metrics && (
        <div className="border-t pt-3 mt-3">
          <div className="font-medium text-sm mb-2 text-gray-900 dark:text-white">
            Solution Metrics:
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {metrics.dominance !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Dominance:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {(metrics.dominance * 100).toFixed(1)}%
                </span>
              </div>
            )}
            {metrics.resonanceStrength !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Resonance:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {(metrics.resonanceStrength * 100).toFixed(1)}%
                </span>
              </div>
            )}
            {metrics.entropy !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Entropy:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {metrics.entropy.toFixed(3)}
                </span>
              </div>
            )}
            {metrics.convergenceTime !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Conv. Time:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {metrics.convergenceTime.toFixed(1)}ms
                </span>
              </div>
            )}
            {metrics.plateauDetected !== undefined && (
              <div className="flex justify-between col-span-2">
                <span className="text-gray-600 dark:text-gray-400">Plateau:</span>
                <Badge variant={metrics.plateauDetected ? "default" : "secondary"}>
                  {metrics.plateauDetected ? "Detected" : "Not Detected"}
                </Badge>
              </div>
            )}
          </div>
        </div>
      )}

      {telemetry.length > 0 && (
        <div className="border-t pt-3">
          <div className="font-medium text-sm mb-2 text-gray-900 dark:text-white">
            Telemetry: {telemetry.length} data points
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Real-time evolution tracked across {telemetry.length} iteration
            {telemetry.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  );
};