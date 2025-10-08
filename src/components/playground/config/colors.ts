import { ColorScheme } from '../types';

export const colorMap: Record<string, ColorScheme> = {
  indigo: { primary: '#6366f1', secondary: '#4f46e5' },
  blue: { primary: '#3b82f6', secondary: '#1e40af' },
  emerald: { primary: '#10b981', secondary: '#059669' },
  purple: { primary: '#8b35c1', secondary: '#6b21a8' },
  green: { primary: '#22c55e', secondary: '#16a34a' },
  pink: { primary: '#ec4899', secondary: '#be185d' },
  amber: { primary: '#f59e0b', secondary: '#d97706' },
  cyan: { primary: '#06b6d4', secondary: '#0891b2' },
  teal: { primary: '#14b8a6', secondary: '#0d9488' }
};

export const getApiColors = (colorName: string): ColorScheme => {
  return colorMap[colorName] || colorMap.blue;
};