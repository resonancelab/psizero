import React, { useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";
import { TelemetryPoint, SolutionMetrics } from './types';

interface VisualizationPanelProps {
  telemetryData: TelemetryPoint[];
  solutionMetrics: SolutionMetrics | null;
  isEngaged: boolean;
  selectedApiConfig: {
    name: string;
    color: string;
  };
}

const VisualizationPanel: React.FC<VisualizationPanelProps> = ({
  telemetryData,
  solutionMetrics,
  isEngaged,
  selectedApiConfig,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getApiColors = (colorName: string) => {
    const colorMap: Record<string, { primary: string; secondary: string }> = {
      indigo: { primary: '#6366f1', secondary: '#4f46e5' },
      blue: { primary: '#3b82f6', secondary: '#1e40af' },
      emerald: { primary: '#10b981', secondary: '#059669' },
      purple: { primary: '#8b35c1', secondary: '#6b21a8' },
      green: { primary: '#22c55e', secondary: '#16a34a' },
      pink: { primary: '#ec4899', secondary: '#be185d' },
      amber: { primary: '#f59e0b', secondary: '#d97706' },
      cyan: { primary: '#06b6d4', secondary: '#0891b2' }
    };
    return colorMap[colorName] || colorMap.blue;
  };

  const drawIdleVisualization = useCallback((
    ctx: CanvasRenderingContext2D,
    color: string,
    width: number,
    height: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const colors = getApiColors(color);

    ctx.strokeStyle = colors.primary + '40';
    ctx.lineWidth = 2;
    
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30 + i * 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ready to solve', centerX, centerY + 50);
  }, []);

  const drawProcessingVisualization = useCallback(
    (ctx: CanvasRenderingContext2D,
    color: string,
    time: number,
    width: number,
    height: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;

    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + time;
      const radius = 50 + Math.sin(time + i) * 30;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      const colors = getApiColors(color);
      ctx.fillStyle = colors.primary + Math.floor(150 + Math.sin(time * 2 + i) * 105).toString(16);
      ctx.beginPath();
      ctx.arc(x, y, 3 + Math.sin(time * 2 + i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = getApiColors(color).primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25 + Math.sin(time * 2) * 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Processing...', centerX, centerY + 60);
  }, []);

  const drawTelemetryVisualization = (
    ctx: CanvasRenderingContext2D,
    telemetry: TelemetryPoint[],
    metrics: SolutionMetrics,
    width: number,
    height: number,
    time: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;

    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) / 2);
    const dominance = metrics.dominance || 0;
    const resonance = metrics.resonanceStrength || 0;
    gradient.addColorStop(0, `rgba(59, 130, 246, ${dominance * 0.15})`);
    gradient.addColorStop(1, `rgba(16, 185, 129, ${resonance * 0.1})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const rings = Math.min(8, Math.floor(dominance * 10) + 3);
    for (let i = 0; i < rings; i++) {
      const radius = 20 + (i * 15);
      const alpha = Math.max(0.1, dominance - (i * 0.1));
      
      ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.lineWidth = 2 + (dominance * 2);
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (telemetry.length > 0) {
      ctx.strokeStyle = `rgba(16, 185, 129, ${resonance})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      telemetry.forEach((point, i) => {
        const angle = (i / telemetry.length) * Math.PI * 4;
        const satRate = point.satRate || point.satisfactionRate || 0;
        const radius = 30 + satRate * 70;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      telemetry.forEach((point, i) => {
        if (i % Math.max(1, Math.floor(telemetry.length / 12)) === 0) {
          const angle = (i / telemetry.length) * Math.PI * 4;
          const satRate = point.satRate || point.satisfactionRate || 0;
          const radius = 30 + satRate * 70;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          
          ctx.fillStyle = `rgba(16, 185, 129, ${0.8})`;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    const pulseRadius = 8 + Math.sin(time * 3) * 3;
    ctx.fillStyle = dominance >= 1.0 ? '#10b981' : '#3b82f6';
    ctx.beginPath();
    ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
    ctx.fill();

    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      const length = 40 + resonance * 30;
      
      ctx.strokeStyle = `rgba(59, 130, 246, ${resonance * 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(angle) * length,
        centerY + Math.sin(angle) * length
      );
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(31, 41, 55, 0.7)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Solution Signature', centerX, height - 8);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const startTime = Date.now();

    const animate = () => {
      const time = (Date.now() - startTime) * 0.001;
      
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      const colors = getApiColors(selectedApiConfig.color);
      gradient.addColorStop(0, `${colors.primary}20`);
      gradient.addColorStop(1, `${colors.secondary}10`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (telemetryData.length > 0 && solutionMetrics) {
        drawTelemetryVisualization(ctx, telemetryData, solutionMetrics, canvas.width, canvas.height, time);
      } else if (isEngaged) {
        drawProcessingVisualization(ctx, selectedApiConfig.color, time, canvas.width, canvas.height);
      } else {
        drawIdleVisualization(ctx, selectedApiConfig.color, canvas.width, canvas.height);
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isEngaged, telemetryData, solutionMetrics, selectedApiConfig, drawIdleVisualization, drawProcessingVisualization]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Real-time Visualization
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <canvas
            ref={canvasRef}
            width={400}
            height={200}
            className="w-full border rounded-lg bg-gray-50"
          />
          
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium text-gray-900 dark:text-white">API Status:</div>
                <Badge variant={isEngaged ? "default" : "secondary"}>
                  {isEngaged ? "Processing" : "Ready"}
                </Badge>
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">Selected:</div>
                <div className="text-gray-900 dark:text-white">{selectedApiConfig.name}</div>
              </div>
            </div>

            {solutionMetrics && (
              <div className="border-t pt-3 mt-3">
                <div className="font-medium text-sm mb-2 text-gray-900 dark:text-white">Solution Metrics:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {solutionMetrics.dominance !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Dominance:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {(solutionMetrics.dominance * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                  {solutionMetrics.resonanceStrength !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Resonance:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {(solutionMetrics.resonanceStrength * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                  {solutionMetrics.entropy !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Entropy:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {solutionMetrics.entropy.toFixed(3)}
                      </span>
                    </div>
                  )}
                  {solutionMetrics.convergenceTime !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Conv. Time:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {solutionMetrics.convergenceTime.toFixed(1)}ms
                      </span>
                    </div>
                  )}
                  {solutionMetrics.plateauDetected !== undefined && (
                    <div className="flex justify-between col-span-2">
                      <span className="text-gray-600 dark:text-gray-400">Plateau:</span>
                      <Badge variant={solutionMetrics.plateauDetected ? "default" : "secondary"}>
                        {solutionMetrics.plateauDetected ? "Detected" : "Not Detected"}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            )}

            {telemetryData.length > 0 && (
              <div className="border-t pt-3">
                <div className="font-medium text-sm mb-2 text-gray-900 dark:text-white">
                  Telemetry: {telemetryData.length} data points
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Real-time evolution tracked across {telemetryData.length} iteration{telemetryData.length !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default VisualizationPanel;