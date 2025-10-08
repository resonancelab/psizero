import { TelemetryPoint, SolutionMetrics } from '../types';
import { getApiColors } from '../config/colors';

export const drawTelemetryVisualization = (
  ctx: CanvasRenderingContext2D,
  telemetry: TelemetryPoint[],
  metrics: SolutionMetrics,
  width: number,
  height: number,
  time: number
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.min(width, height) * 0.45;

  // Extract metrics with defaults
  const dominance = metrics.dominance || 0;
  const resonance = metrics.resonanceStrength || 0;
  const entropy = metrics.entropy || 1;
  const iterations = metrics.iterations || telemetry.length;

  // Dynamic background based on solution quality
  const bgGradient = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, maxRadius * 1.5
  );
  bgGradient.addColorStop(0, `rgba(59, 130, 246, ${0.05 + dominance * 0.1})`);
  bgGradient.addColorStop(0.5, `rgba(16, 185, 129, ${0.03 + resonance * 0.05})`);
  bgGradient.addColorStop(1, `rgba(147, 51, 234, ${0.02 + entropy * 0.03})`);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Outer energy field - represents dominance through size and brightness
  const fieldRings = Math.ceil(dominance * 12) + 3;
  for (let i = 0; i < fieldRings; i++) {
    const progress = i / fieldRings;
    const radius = maxRadius * (0.3 + progress * 0.7);
    const intensity = dominance * (1 - progress * 0.7);
    const pulseOffset = Math.sin(time * 2 + i * 0.3) * 0.15;
    
    ctx.strokeStyle = `rgba(59, 130, 246, ${intensity * 0.4 + pulseOffset})`;
    ctx.lineWidth = 1 + dominance * 3 * (1 - progress);
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Entropy visualization - geometric pattern complexity
  const entropySegments = Math.floor(entropy * 8) + 4;
  const entropyLayers = Math.ceil(entropy * 3);
  for (let layer = 0; layer < entropyLayers; layer++) {
    for (let seg = 0; seg < entropySegments; seg++) {
      const angle = (seg / entropySegments) * Math.PI * 2 + time * 0.2 * (layer + 1);
      const layerRadius = maxRadius * (0.4 + layer * 0.15);
      const segLength = 10 + entropy * 5;
      
      const x1 = centerX + Math.cos(angle) * layerRadius;
      const y1 = centerY + Math.sin(angle) * layerRadius;
      const x2 = centerX + Math.cos(angle) * (layerRadius + segLength);
      const y2 = centerY + Math.sin(angle) * (layerRadius + segLength);
      
      const hue = 200 + entropy * 40;
      ctx.strokeStyle = `hsla(${hue}, 70%, 60%, ${0.3 + entropy * 0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  // Resonance visualization - flowing particles
  if (telemetry.length > 0) {
    const particleCount = Math.min(telemetry.length, 50);
    const sampleStep = Math.max(1, Math.floor(telemetry.length / particleCount));
    
    for (let i = 0; i < telemetry.length; i += sampleStep) {
      const point = telemetry[i];
      const progress = i / telemetry.length;
      const satRate = point.satRate || point.satisfactionRate || 0.5;
      
      // Spiral path with resonance affecting radius
      const angle = progress * Math.PI * 6 + time * 0.5;
      const spiralRadius = maxRadius * 0.2 + satRate * maxRadius * 0.4;
      const x = centerX + Math.cos(angle) * spiralRadius;
      const y = centerY + Math.sin(angle) * spiralRadius;
      
      // Particle size based on resonance
      const particleSize = 2 + resonance * 4 + Math.sin(time * 3 + i) * 1.5;
      
      // Color shifts based on satisfaction rate
      const hue = 160 + satRate * 60;
      const brightness = 50 + satRate * 30;
      ctx.fillStyle = `hsla(${hue}, 80%, ${brightness}%, ${0.6 + resonance * 0.3})`;
      ctx.beginPath();
      ctx.arc(x, y, particleSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Glow effect for high resonance
      if (resonance > 0.7) {
        ctx.fillStyle = `hsla(${hue}, 80%, ${brightness}%, ${0.2})`;
        ctx.beginPath();
        ctx.arc(x, y, particleSize * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Central core - pulsing based on convergence quality
  const coreSize = 5 + dominance * 15 + Math.sin(time * 4) * (3 + resonance * 5);
  const coreGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreSize);
  
  if (dominance >= 0.95) {
    // Perfect solution - vibrant green
    coreGradient.addColorStop(0, 'rgba(16, 185, 129, 1)');
    coreGradient.addColorStop(0.5, 'rgba(16, 185, 129, 0.8)');
    coreGradient.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
  } else if (dominance >= 0.7) {
    // Good solution - blue-green
    coreGradient.addColorStop(0, 'rgba(59, 130, 246, 1)');
    coreGradient.addColorStop(0.5, 'rgba(16, 185, 129, 0.8)');
    coreGradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)');
  } else {
    // Partial solution - blue
    coreGradient.addColorStop(0, 'rgba(59, 130, 246, 1)');
    coreGradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.6)');
    coreGradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)');
  }
  
  ctx.fillStyle = coreGradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, coreSize, 0, Math.PI * 2);
  ctx.fill();

  // Resonance waves - emanating rings
  const waveCount = Math.floor(resonance * 5) + 2;
  for (let i = 0; i < waveCount; i++) {
    const wavePhase = (time * 2 + i * 0.5) % 2;
    const waveRadius = maxRadius * 0.1 + wavePhase * maxRadius * 0.4;
    const waveAlpha = resonance * (1 - wavePhase / 2) * 0.5;
    
    ctx.strokeStyle = `rgba(147, 51, 234, ${waveAlpha})`;
    ctx.lineWidth = 2 + resonance * 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, waveRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Iteration count representation - orbital particles
  const orbitParticles = Math.min(Math.floor(iterations / 10), 12);
  for (let i = 0; i < orbitParticles; i++) {
    const angle = (i / orbitParticles) * Math.PI * 2 + time;
    const orbitRadius = maxRadius * 0.85;
    const x = centerX + Math.cos(angle) * orbitRadius;
    const y = centerY + Math.sin(angle) * orbitRadius;
    
    ctx.fillStyle = `rgba(236, 72, 153, ${0.4 + Math.sin(time * 2 + i) * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Signature label only
  ctx.fillStyle = 'rgba(31, 41, 55, 0.7)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Solution Signature', centerX, height - 8);
};

export const drawProcessingVisualization = (
  ctx: CanvasRenderingContext2D,
  color: string,
  time: number,
  width: number,
  height: number
) => {
  const centerX = width / 2;
  const centerY = height / 2;

  // Animated processing indicator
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

  // Pulsing center
  ctx.strokeStyle = getApiColors(color).primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 25 + Math.sin(time * 2) * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Processing text
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Processing...', centerX, centerY + 60);
};

export const drawIdleVisualization = (
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  height: number
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const colors = getApiColors(color);

  // Static pattern
  ctx.strokeStyle = colors.primary + '40';
  ctx.lineWidth = 2;
  
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30 + i * 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ready indicator
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6b7280';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ready to solve', centerX, centerY + 50);
};