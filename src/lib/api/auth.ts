import { ApiKeyConfig, AuthTokens, AuthResponse, ApiResponse, ValidationResponse, User } from './types';
import apiClient from './client';

const API_KEY_STORAGE_KEY = 'psizero_api_key';
const API_CONFIG_STORAGE_KEY = 'psizero_api_config';

class ApiAuthService {
  private apiKey: string | null = null;
  private config: ApiKeyConfig | null = null;

  constructor() {
    console.log('🔧 [ApiAuthService] Constructor called');
    this.loadFromStorage();
  }

  /**
   * Set API key and configuration
   */
  setApiKey(key: string, environment: 'production' | 'sandbox' | 'local' = 'production'): void {
    this.apiKey = key;
    
    // Check if running on localhost
    const isLocalDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    // Use environment variable if set, otherwise detect from hostname
    let baseUrl: string;
    const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
    
    if (envBaseUrl) {
      // Use the environment variable (from .env.production or .env.local)
      baseUrl = envBaseUrl;
    } else {
      // Fallback to hostname detection if no env var
      baseUrl = 'https://nphardsolver.com/v1';
    }
    
    console.log('🔑 setApiKey called:', {
      key: key.substring(0, 10) + '...',
      environment,
      isLocalDev,
      hostname: window.location.hostname,
      envBaseUrl,
      selectedBaseUrl: baseUrl
    });
    
    this.config = {
      key,
      baseUrl,
      environment: envBaseUrl ? environment : (isLocalDev ? 'local' : environment)
    };

    // Update API client
    apiClient.setApiKey(key);
    apiClient.updateConfig({ baseURL: this.config.baseUrl });

    console.log('🔧 API client updated with baseURL:', this.config.baseUrl);

    // Save to storage
    this.saveToStorage();
  }

  /**
   * Get current API key
   */
  getApiKey(): string | null {
    return this.apiKey;
  }

  /**
   * Get current configuration
   */
  getConfig(): ApiKeyConfig | null {
    return this.config;
  }

  /**
   * Check if authenticated
   */
  isAuthenticated(): boolean {
    const result = this.apiKey !== null && this.config !== null;
    console.log('[DEBUG] apiAuth.isAuthenticated():', result, 'apiKey:', this.apiKey ? 'present' : 'null', 'config:', this.config ? 'present' : 'null');
    return result;
  }

  /**
   * Clear authentication
   */
  clearAuth(): void {
    this.apiKey = null;
    this.config = null;

    // Clear from API client
    apiClient.setApiKey('');

    // Clear from storage
    this.clearStorage();
  }

  /**
   * Test API key validity
   */
  async testApiKey(): Promise<{ valid: boolean; error?: string }> {
    console.log('[DEBUG] testApiKey: Starting API key validation...');
    console.log('[DEBUG] testApiKey: Current API key:', this.apiKey ? `${this.apiKey.substring(0, 8)}...` : 'null');
    
    if (!this.apiKey) {
      console.log('[DEBUG] testApiKey: Failed - no API key set');
      return { valid: false, error: 'No API key set' };
    }

    try {
      console.log('[DEBUG] testApiKey: Making test request to /health...');
      // Use health endpoint which supports GET and doesn't require complex auth
      const response = await apiClient.get('/health');

      console.log('[DEBUG] testApiKey: Response status:', response.status);
      console.log('[DEBUG] testApiKey: Response data:', response.data);
      console.log('[DEBUG] testApiKey: Response error:', response.error);

      if (response.status === 200) {
        console.log('[DEBUG] testApiKey: Success - API key is valid');
        return { valid: true };
      } else if (response.status === 401 || response.status === 403) {
        console.log('[DEBUG] testApiKey: Failed - invalid API key (401/403)');
        return { valid: false, error: 'Invalid API key' };
      } else if (response.status === 404) {
        console.log('[DEBUG] testApiKey: Test endpoint not found (404) - cannot validate API key');
        // 404 means we can't test the key, not that it's valid
        return { valid: false, error: 'Cannot validate API key - test endpoint not available' };
      } else {
        console.log('[DEBUG] testApiKey: Failed - API test failed with status:', response.status);
        return { valid: false, error: response.error || 'API test failed' };
      }
    } catch (error) {
      console.log('[DEBUG] testApiKey: Exception caught:', error);
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Connection failed'
      };
    }
  }

  /**
   * Get OAuth2 token (for enterprise clients)
   */
  async getOAuthToken(clientId: string, clientSecret: string, scope?: string): Promise<AuthTokens | null> {
    try {
      const response = await apiClient.post<AuthTokens>('/oauth/token', {
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: scope || 'platform.read platform.write'
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      if (response.data) {
        return response.data;
      }
    } catch (error) {
      console.error('OAuth token request failed:', error);
    }

    return null;
  }

  /**
   * Check setup status
   */
  async getSetupStatus(): Promise<ApiResponse<{
    setupComplete: boolean;
    hasUsers: boolean;
    userCount: number;
    automaticSetupConfigured: boolean;
  }>> {
    return apiClient.get('/auth/setup-status');
  }

  /**
   * Register a new user (or initial sysadmin)
   */
  async register(data: { email: string; password: string; setupToken?: string }): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/register', data);
  }

  /**
   * Log in a user
   */
  async login(data: { email: string; password: string }): Promise<ApiResponse<AuthResponse>> {
    console.log('🔐 Login attempt:', {
      email: data.email,
      hostname: window.location.hostname
    });
    return apiClient.post<AuthResponse>('/auth/login', data);
  }

  /**
   * Validate current JWT token
   */
  async validateToken(): Promise<ApiResponse<ValidationResponse>> {
    return apiClient.get('/auth/validate');
  }

  /**
   * Refresh JWT tokens
   */
  async refreshTokens(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/refresh', {
      refresh_token: refreshToken
    });
  }

  /**
   * Auto-create a demo API key if one doesn't exist (invisible to user)
   */
  async ensureDemoApiKey(): Promise<{ success: boolean; error?: string }> {
    console.log('🎯 [ensureDemoApiKey] Called');
    
    try {
      // If we already have an API key configured, we're good
      if (this.apiKey) {
        console.log('✅ [ensureDemoApiKey] Demo API key already exists');
        return { success: true };
      }

      console.log('🔑 [ensureDemoApiKey] Auto-creating demo API key...');
      
      // For demo mode, we'll use a fallback approach since JWT auth isn't required for demos
      // Check if we have a JWT token for API key creation (optional for demos)
      const jwtToken = apiClient.getJwtToken();
      console.log('🎫 [ensureDemoApiKey] JWT token available for API key creation:', !!jwtToken);
      
      if (!jwtToken) {
        console.log('🔓 [ensureDemoApiKey] No JWT session available - enabling demo mode with fallback key');
        // For demos, we don't require login - use a special demo key
        // Default to production unless running on localhost
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        this.setApiKey('pk_live_e1c38ae8_demo_key_for_testing', isLocalhost ? 'local' : 'production');
        return { success: true };
      }
      
      // Create a demo API key automatically (this requires JWT authentication)
      console.log('[DEBUG] Making API key creation request with JWT auth...');
      const response = await apiClient.post('/api-keys', {
        name: 'Auto-Generated Demo Key',
        scopes: ['read', 'write'],
        rate_limit_tier: 'basic'
      });

      console.log('[DEBUG] API key creation response:', {
        status: response.status,
        hasData: !!response.data,
        error: response.error,
        rawResponse: response
      });

      if (response.error || !response.data) {
        console.error('[DEBUG] Failed to auto-create demo API key:', response.error);
        console.error('[DEBUG] Full response details:', response);
        
        // If JWT authentication fails for API key creation, it means the backend isn't running
        // or the JWT session isn't valid. For demo purposes, create a fallback demo mode.
        if (response.status === 401 || response.status === 404) {
          console.log('[DEBUG] Backend not available for API key creation - enabling demo mode with mock data');
          // Set a special demo key that triggers fallback behavior
          this.setApiKey('demo_mode_fallback_key', 'local');
          return { success: true };
        }
        
        return { success: false, error: response.error || 'Failed to create demo API key' };
      }

      // Extract the API key from the response
      const apiKeyData = response.data as { key?: string; PlainKey?: string; [key: string]: unknown };
      const newApiKey = apiKeyData.key || apiKeyData.PlainKey;
      
      if (!newApiKey) {
        console.error('[DEBUG] No API key found in response data:', apiKeyData);
        // Fallback to demo mode
        console.log('[DEBUG] Falling back to demo mode with mock data');
        this.setApiKey('demo_mode_fallback_key', 'local');
        return { success: true };
      }
      
      console.log('[DEBUG] Auto-created demo API key successfully:', {
        keyPreview: `${newApiKey.substring(0, 10)}...`
      });
      
      // Set the API key automatically (invisible to user) - detect environment from hostname
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      this.setApiKey(newApiKey, isLocalhost ? 'local' : 'production');
      
      return { success: true };
    } catch (error) {
      console.error('[DEBUG] Error auto-creating demo API key:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create demo API key'
      };
    }
  }

  /**
   * Load configuration from localStorage
   */
  private loadFromStorage(): void {
    console.log('🎯 [loadFromStorage] ENTRY - Before any operations');
    try {
      console.log('🎯 [loadFromStorage] Getting localStorage items...');
      const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      const storedConfig = localStorage.getItem(API_CONFIG_STORAGE_KEY);
      console.log('🎯 [loadFromStorage] Retrieved localStorage items successfully');

      console.log('🔍 [apiAuth.loadFromStorage] Starting auth config load:', {
        hasStoredKey: !!storedKey,
        hasStoredConfig: !!storedConfig,
        currentApiClientKey: apiClient.getApiKey() ? `${apiClient.getApiKey()?.substring(0, 20)}...` : 'null'
      });

      if (storedKey && storedConfig) {
        this.apiKey = storedKey;
        this.config = JSON.parse(storedConfig);

        // Detect local development and override baseURL
        const isLocalDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (isLocalDev) {
          console.log('🏠 Local development detected - overriding stored baseURL with localhost');
          this.config.baseUrl = 'http://localhost:8080/v1';
          this.config.environment = 'local';
        } else {
          // Ensure production uses correct URL
          console.log('🌐 Production environment detected - using production API');
          this.config.baseUrl = 'https://nphardsolver.com/v1';
          this.config.environment = 'production';
        }

        console.log('📦 Loading from storage:', {
          hasKey: !!this.apiKey,
          storedBaseUrl: JSON.parse(storedConfig).baseUrl,
          finalBaseUrl: this.config.baseUrl,
          isLocalDev,
          apiKeyPreview: this.apiKey ? `${this.apiKey.substring(0, 20)}...` : 'null'
        });

        // CRITICAL: Update API client - this might overwrite JWT tokens!
        console.log('🔑 [apiAuth.loadFromStorage] About to set API key on client...');
        const previousApiKey = apiClient.getApiKey();
        console.log('🎯 [loadFromStorage] Calling apiClient.setApiKey...');
        apiClient.setApiKey(this.apiKey);
        console.log('🎯 [loadFromStorage] Called apiClient.setApiKey successfully');
        console.log('🎯 [loadFromStorage] Calling apiClient.updateConfig...');
        apiClient.updateConfig({ baseURL: this.config.baseUrl });
        console.log('🎯 [loadFromStorage] Called apiClient.updateConfig successfully');
        
        console.log('🔄 [apiAuth.loadFromStorage] API client key changed:', {
          previous: previousApiKey ? `${previousApiKey.substring(0, 20)}...` : 'null',
          new: `${this.apiKey.substring(0, 20)}...`,
          baseURL: this.config.baseUrl
        });
      } else {
        console.log('📦 [apiAuth.loadFromStorage] No stored auth config found');
      }
      console.log('🎯 [loadFromStorage] EXIT - Completed successfully');
    } catch (error) {
      console.error('🚨 [loadFromStorage] CRASH detected in loadFromStorage:', error);
      console.warn('Failed to load API config from storage:', error);
      this.clearStorage();
    }
  }

  /**
   * Save configuration to localStorage
   */
  private saveToStorage(): void {
    try {
      if (this.apiKey && this.config) {
        localStorage.setItem(API_KEY_STORAGE_KEY, this.apiKey);
        localStorage.setItem(API_CONFIG_STORAGE_KEY, JSON.stringify(this.config));
      }
    } catch (error) {
      console.warn('Failed to save API config to storage:', error);
    }
  }

  /**
   * Clear stored configuration
   */
  private clearStorage(): void {
    try {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
      localStorage.removeItem(API_CONFIG_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear API config from storage:', error);
    }
  }
}

// Create singleton instance
const apiAuth = new ApiAuthService();

export default apiAuth;