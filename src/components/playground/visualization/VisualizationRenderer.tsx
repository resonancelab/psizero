import React, { useRef, useEffect } from 'react';
import { TelemetryPoint, SolutionMetrics } from '../types';
import { getApiColors } from '../config/colors';
import { 
  drawTelemetryVisualization,
  drawProcessingVisualization,
  drawIdleVisualization 
} from './visualizationRenderers';

interface VisualizationRendererProps {
  isRunning: boolean;
  telemetry: TelemetryPoint[];
  metrics: SolutionMetrics | null;
  apiColor: string;
  width?: number;
  height?: number;
}

export const VisualizationRenderer: React.FC<VisualizationRendererProps> = ({
  isRunning,
  telemetry,
  metrics,
  apiColor,
  width = 400,
  height = 200
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const startTime = Date.now();

    const animate = () => {
      const time = (Date.now() - startTime) * 0.001;

      // Clear canvas with gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      const colors = getApiColors(apiColor);
      gradient.addColorStop(0, `${colors.primary}20`);
      gradient.addColorStop(1, `${colors.secondary}10`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw appropriate visualization
      if (telemetry.length > 0 && metrics) {
        drawTelemetryVisualization(ctx, telemetry, metrics, canvas.width, canvas.height, time);
      } else if (isRunning) {
        drawProcessingVisualization(ctx, apiColor, time, canvas.width, canvas.height);
      } else {
        drawIdleVisualization(ctx, apiColor, canvas.width, canvas.height);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, telemetry, metrics, apiColor]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full border rounded-lg bg-gray-50"
    />
  );
};