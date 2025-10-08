/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import psiZeroApi from '@/lib/api';
import { ApiConfig } from '../types';
import { apiStatus } from '../config/apiConfigs';

export const useApiExecution = () => {
  const executeApiCall = useCallback(async (
    config: ApiConfig,
    payload: Record<string, unknown>,
    onStart: () => void,
    onSuccess: (response: unknown, responseTime: number) => void,
    onError: (error: string, responseTime: number) => void
  ) => {
    onStart();
    const startTime = Date.now();

    try {
      console.log('🔍 [Playground] Starting API call:', {
        selectedApi: config.id,
        endpoint: config.endpoint,
        payload
      });

      // Ensure API key is set
      if (!psiZeroApi.client.getApiKey()) {
        console.log('🔑 [Playground] No API key found, setting demo key...');
        psiZeroApi.client.setApiKey('demo_test_key_for_playground');
      }

      // Check for known backend issues
      if (apiStatus.missing.includes(config.id)) {
        throw new Error(`${config.name} endpoint is not implemented in backend (404)`);
      }

      if (apiStatus.crashed.includes(config.id)) {
        throw new Error(`${config.name} has a backend crash (nil pointer dereference)`);
      }

      // Make API call
      console.log(`🚀 [Playground] Making ${config.id} API call...`);
      const apiResponse = await psiZeroApi.srs.solve(payload as any);
      console.log('📊 [SRS] Response:', apiResponse);

      const responseTime = Date.now() - startTime;

      // Check success
      const success = !apiResponse.error && (
        apiResponse.status === 200 ||
        apiResponse.data
      );

      if (success) {
        onSuccess(apiResponse, responseTime);
      } else {
        onError(apiResponse.error || 'Request failed', responseTime);
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error(`❌ [Playground] ${config.id} API call failed:`, error);
      onError(errorMessage, responseTime);
    }
  }, []);

  return { executeApiCall };
};