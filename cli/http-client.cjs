/**
 * HTTP Client for RNET API Communication
 */

const http = require('http');
const { API_BASE, API_KEY } = require('./config.cjs');

class HttpClient {
  // Make HTTP request to RNET backend with configurable timeout
  static async makeRequest(method, path, data = null, timeoutMs = 60000, extraHeaders = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(API_BASE + path);
      const options = {
        hostname: url.hostname,
        port: url.port || 80,
        path: url.pathname + url.search,
        method: method,
        timeout: timeoutMs,
        headers: {
          'X-Api-Key': API_KEY,
          'Content-Type': 'application/json',
          ...extraHeaders
        }
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        
        res.on('end', () => {
          try {
            const response = JSON.parse(body);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(response);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${response.detail || response.message || body}`));
            }
          } catch (error) {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve({ success: true, body });
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${body}`));
            }
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });
      
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`Request timeout after ${timeoutMs}ms`));
      });
      
      if (data) {
        const jsonData = JSON.stringify(data);
        req.write(jsonData);
      }
      
      req.end();
    });
  }

  // Test backend connection with retries
  static async testConnection(retries = 3, delay = 2000) {
    for (let i = 0; i < retries; i++) {
      try {
        const engineStats = await this.makeRequest('GET', '/v1/engine/stats', null, 5000); // 5s timeout
        return {
          success: true,
          uptime: Math.round(engineStats.uptime / 1000),
          stats: engineStats
        };
      } catch (error) {
        if (i < retries - 1) {
          console.log(`   Connection attempt ${i + 1} failed. Retrying in ${delay / 1000}s...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          return {
            success: false,
            error: error.message
          };
        }
      }
    }
  }

  // Add missing testBackend method for diagnostics
  static async testBackend() {
    const engineStats = await this.makeRequest('GET', '/v1/engine/stats', null, 5000);
    return {
      success: true,
      uptime: Math.round(engineStats.uptime / 1000),
      stats: engineStats
    };
  }

  // Get all spaces
  static async getSpaces() {
    return this.makeRequest('GET', '/v1/spaces');
  }

  // Create new space
  static async createSpace(spaceConfig, idempotencyKey) {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    return this.makeRequest('POST', '/v1/spaces', spaceConfig, 10000, headers);
  }

  // Get space by ID
  static async getSpace(spaceId) {
    return this.makeRequest('GET', `/v1/spaces/${spaceId}`);
  }

  // Get space snapshot
  static async getSpaceSnapshot(spaceId) {
    return this.makeRequest('GET', `/v1/spaces/${spaceId}/snapshot`);
  }

  // Get space stats with retries
  static async getSpaceStats(spaceId, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
      try {
        // Reduced timeout to 3s to fail faster (server has 2s timeout)
        return await this.makeRequest('GET', `/v1/spaces/${spaceId}/stats`, null, 3000);
      } catch (error) {
        if (i < retries - 1 && !error.message.includes('404')) {
          // Don't log for every retry to reduce spam
          if (i === 0) {
            console.log(`   Stats endpoint slow, trying alternative discovery...`);
          }
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          throw error;
        }
      }
    }
  }

  // Create session
  static async createSession(spaceId, sessionConfig) {
    try {
      const result = await this.makeRequest('POST', `/v1/spaces/${spaceId}/sessions`, sessionConfig, 30000); // 30 second timeout
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Send delta
  static async sendDelta(spaceId, delta) {
    return this.makeRequest('POST', `/v1/spaces/${spaceId}/deltas`, delta);
  }

  // HQE simulation
  static async simulateHQE(request) {
    return this.makeRequest('POST', '/v1/hqe/simulate', request, 120000);
  }

  // QCR observation
  static async observeQCR(sessionId, observationData) {
    return this.makeRequest('POST', `/v1/qcr/sessions/${sessionId}/observe`, observationData);
  }

  // QSEM encoding
  static async encodeQSEM(request) {
    return this.makeRequest('POST', '/v1/qsem/encode', request);
  }

  // QSEM resonance
  static async calculateQSEMResonance(request) {
    return this.makeRequest('POST', '/v1/qsem/resonance', request);
  }
}

module.exports = { HttpClient };
