import { useState, useCallback } from 'react';
import { PlaygroundState, TelemetryPoint, SolutionMetrics } from '../types';

export const usePlaygroundState = (initialApi: string = '3sat') => {
  const [state, setState] = useState<PlaygroundState>({
    selectedApi: initialApi,
    isRunning: false,
    results: {},
    performance: {
      responseTime: 0,
      success: false,
      timestamp: new Date()
    },
    visualizationData: [],
    telemetryData: [],
    solutionMetrics: null,
    apiStatus: null
  });

  const setSelectedApi = useCallback((apiId: string) => {
    setState(prev => ({ ...prev, selectedApi: apiId }));
  }, []);

  const setIsRunning = useCallback((running: boolean) => {
    setState(prev => ({ ...prev, isRunning: running }));
  }, []);

  const setResults = useCallback((apiId: string, result: unknown) => {
    setState(prev => ({
      ...prev,
      results: { ...prev.results, [apiId]: result }
    }));
  }, []);

  const setPerformance = useCallback((performance: PlaygroundState['performance']) => {
    setState(prev => ({ ...prev, performance }));
  }, []);

  const setTelemetryData = useCallback((telemetry: TelemetryPoint[]) => {
    setState(prev => ({ ...prev, telemetryData: telemetry }));
  }, []);

  const setSolutionMetrics = useCallback((metrics: SolutionMetrics | null) => {
    setState(prev => ({ ...prev, solutionMetrics: metrics }));
  }, []);

  const setApiStatus = useCallback((status: PlaygroundState['apiStatus']) => {
    setState(prev => ({ ...prev, apiStatus: status }));
  }, []);

  const resetPlayground = useCallback(() => {
    setState({
      selectedApi: initialApi,
      isRunning: false,
      results: {},
      performance: {
        responseTime: 0,
        success: false,
        timestamp: new Date()
      },
      visualizationData: [],
      telemetryData: [],
      solutionMetrics: null,
      apiStatus: null
    });
  }, [initialApi]);

  return {
    state,
    setSelectedApi,
    setIsRunning,
    setResults,
    setPerformance,
    setTelemetryData,
    setSolutionMetrics,
    setApiStatus,
    resetPlayground
  };
};