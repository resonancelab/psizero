/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Mock API service for local development
 * Provides simulated responses when backend is not available
 */

import { ApiResponse } from './types';

// Mock data generators

// Mock API service class
class MockApiService {
  private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


  async testConnection(): Promise<{ connected: boolean; authenticated: boolean; error?: string }> {
    await this.delay(100);
    return {
      connected: true,
      authenticated: true // Mock is always "authenticated"
    };
  }
}

// Create singleton instance
const mockApi = new MockApiService();

export default mockApi;