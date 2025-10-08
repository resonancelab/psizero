import React, { useState, useEffect, useCallback } from 'react';
import psiZeroApi from '@/lib/api';
import apiAuth from '@/lib/api/auth';
import { apiConfigs } from './playground/config/apiConfigs';
import PlaygroundHeader from './playground/PlaygroundHeader';
import ApiSelector from './playground/ApiSelector';
import RequestPayloadEditor from './playground/RequestPayloadEditor';
import VisualizationPanel from './playground/VisualizationPanel';
import ResponsePanel from './playground/ResponsePanel';
import ApiDescription from './playground/ApiDescription';
import { PlaygroundState, SRSData } from './playground/types';

const AdvancedPlayground = () => {
  const [state, setState] = useState<PlaygroundState>({
    selectedApi: '3sat',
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

  const [requestPayload, setRequestPayload] = useState<string>('');
  const [showResponse, setShowResponse] = useState(false);

  const selectedConfig = apiConfigs.find(config => config.id === state.selectedApi) || apiConfigs[0];

  useEffect(() => {
    setRequestPayload(JSON.stringify(selectedConfig.defaultPayload, null, 2));
  }, [state.selectedApi, selectedConfig]);

  const executeApiCall = async () => {
    setState(prev => ({ ...prev, isRunning: true }));
    setShowResponse(false);

    const startTime = Date.now();
    try {
      const payload = JSON.parse(requestPayload);
      
      if (!psiZeroApi.client.getApiKey()) {
        psiZeroApi.client.setApiKey('demo_test_key_for_playground');
      }
      
      const apiResponse = await psiZeroApi.srs.solve(payload);
      
      const responseTime = Date.now() - startTime;
      
      const success = !apiResponse.error && apiResponse.status === 200;
      
      const srsData = apiResponse?.data as SRSData;
      const telemetry = srsData?.telemetry || [];
      const metrics = srsData?.metrics || null;

      setState(prev => ({
        ...prev,
        isRunning: false,
        results: {
          ...prev.results,
          [selectedConfig.id]: apiResponse
        },
        performance: {
          responseTime,
          success,
          timestamp: new Date(),
          error: apiResponse.error
        },
        telemetryData: telemetry,
        solutionMetrics: metrics
      }));
      
      setShowResponse(true);
      
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      setState(prev => ({
        ...prev,
        isRunning: false,
        results: {
          ...prev.results,
          [selectedConfig.id]: {
            error: errorMessage,
            details: error instanceof Error ? error.stack : undefined,
          }
        },
        performance: {
          responseTime,
          success: false,
          timestamp: new Date(),
          error: errorMessage
        }
      }));
      setShowResponse(true);
    }
  };

  const checkApiStatus = useCallback(async () => {
    try {
      const autoKeyResult = await apiAuth.ensureDemoApiKey();
      
      if (!autoKeyResult.success) {
        setState(prev => ({
          ...prev,
          apiStatus: {
            connected: false,
            authenticated: false,
            error: autoKeyResult.error || 'Failed to set up authentication'
          }
        }));
        return;
      }
      
      const status = await psiZeroApi.testConnection();
      
      setState(prev => ({
        ...prev,
        apiStatus: status
      }));
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        apiStatus: {
          connected: false,
          authenticated: false,
          error: 'System initialization failed: ' + (error instanceof Error ? error.message : 'Unknown error')
        }
      }));
    }
  }, []);

  useEffect(() => {
    checkApiStatus();
  }, [checkApiStatus]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const resetPlayground = () => {
    setState({
      selectedApi: '3sat',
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
    setShowResponse(false);
  };

  return (
    <div className="space-y-6">
      <PlaygroundHeader apiStatus={state.apiStatus} checkApiStatus={checkApiStatus} />
      <ApiSelector
        apiConfigs={apiConfigs}
        selectedApi={state.selectedApi}
        onApiSelect={(apiId) => setState(prev => ({ ...prev, selectedApi: apiId }))}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RequestPayloadEditor
          requestPayload={requestPayload}
          isEngaged={state.isRunning}
          onPayloadChange={setRequestPayload}
          onExecute={executeApiCall}
          onReset={resetPlayground}
          copyToClipboard={copyToClipboard}
        />
        <VisualizationPanel
          telemetryData={state.telemetryData}
          solutionMetrics={state.solutionMetrics}
          isEngaged={state.isRunning}
          selectedApiConfig={selectedConfig}
        />
      </div>
      <ResponsePanel
        showResponse={showResponse}
        performance={state.performance}
        results={state.results}
        selectedApi={state.selectedApi}
        copyToClipboard={copyToClipboard}
      />
      <ApiDescription selectedApiConfig={selectedConfig} />
    </div>
  );
};

export default AdvancedPlayground;