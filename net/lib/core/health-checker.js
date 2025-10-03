const http = require('http');
const https = require('https');
const net = require('net');
const { URL } = require('url');
const logger = require('./logger');

class HealthChecker {
  constructor() {
    this.checks = new Map();
    this.results = new Map();
  }

  /**
   * Register a health check
   */
  registerCheck(name, config) {
    this.checks.set(name, {
      name,
      type: config.type || 'http',
      ...config
    });
  }

  /**
   * Perform a single health check
   */
  async performCheck(name) {
    const check = this.checks.get(name);
    if (!check) {
      throw new Error(`Health check ${name} not found`);
    }

    const startTime = Date.now();
    let result;

    try {
      switch (check.type) {
        case 'http':
        case 'https':
          result = await this.httpHealthCheck(check);
          break;
        case 'tcp':
          result = await this.tcpHealthCheck(check);
          break;
        case 'process':
          result = await this.processHealthCheck(check);
          break;
        case 'custom':
          result = await this.customHealthCheck(check);
          break;
        default:
          throw new Error(`Unknown health check type: ${check.type}`);
      }

      const duration = Date.now() - startTime;
      const healthResult = {
        name,
        healthy: result.healthy,
        status: result.status || (result.healthy ? 'healthy' : 'unhealthy'),
        message: result.message,
        duration,
        timestamp: new Date().toISOString(),
        details: result.details || {}
      };

      this.results.set(name, healthResult);
      return healthResult;
    } catch (error) {
      const duration = Date.now() - startTime;
      const healthResult = {
        name,
        healthy: false,
        status: 'error',
        message: error.message,
        duration,
        timestamp: new Date().toISOString(),
        error: error.toString()
      };

      this.results.set(name, healthResult);
      return healthResult;
    }
  }

  /**
   * HTTP/HTTPS health check
   */
  async httpHealthCheck(check) {
    return new Promise((resolve) => {
      const url = new URL(check.url);
      const client = url.protocol === 'https:' ? https : http;
      
      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: check.method || 'GET',
        timeout: check.timeout || 5000,
        headers: check.headers || {}
      };

      const req = client.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          const healthy = check.expectedStatus 
            ? res.statusCode === check.expectedStatus
            : res.statusCode >= 200 && res.statusCode < 300;
          
          const result = {
            healthy,
            status: healthy ? 'healthy' : 'unhealthy',
            message: `HTTP ${res.statusCode}`,
            details: {
              statusCode: res.statusCode,
              headers: res.headers
            }
          };
          
          // Check response body if configured
          if (check.expectedBody && data) {
            if (check.expectedBody instanceof RegExp) {
              result.healthy = result.healthy && check.expectedBody.test(data);
            } else {
              result.healthy = result.healthy && data.includes(check.expectedBody);
            }
            result.details.bodyMatch = result.healthy;
          }
          
          resolve(result);
        });
      });
      
      req.on('error', (error) => {
        resolve({
          healthy: false,
          status: 'error',
          message: error.message
        });
      });
      
      req.on('timeout', () => {
        req.destroy();
        resolve({
          healthy: false,
          status: 'timeout',
          message: 'Request timeout'
        });
      });
      
      if (check.body) {
        req.write(check.body);
      }
      
      req.end();
    });
  }

  /**
   * TCP port health check
   */
  async tcpHealthCheck(check) {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      const timeout = check.timeout || 5000;
      
      socket.setTimeout(timeout);
      
      socket.on('connect', () => {
        socket.destroy();
        resolve({
          healthy: true,
          status: 'healthy',
          message: `Port ${check.port} is open`
        });
      });
      
      socket.on('error', (error) => {
        resolve({
          healthy: false,
          status: 'error',
          message: error.message
        });
      });
      
      socket.on('timeout', () => {
        socket.destroy();
        resolve({
          healthy: false,
          status: 'timeout',
          message: 'Connection timeout'
        });
      });
      
      socket.connect(check.port, check.host || 'localhost');
    });
  }

  /**
   * Process health check
   */
  async processHealthCheck(check) {
    try {
      // Check if process is running by PID
      if (check.pid) {
        process.kill(check.pid, 0);
        return {
          healthy: true,
          status: 'healthy',
          message: `Process ${check.pid} is running`
        };
      }
      
      // Check by process name (platform specific)
      if (check.processName) {
        const isRunning = await this.isProcessRunning(check.processName);
        return {
          healthy: isRunning,
          status: isRunning ? 'healthy' : 'unhealthy',
          message: isRunning 
            ? `Process ${check.processName} is running`
            : `Process ${check.processName} not found`
        };
      }
      
      throw new Error('Process check requires pid or processName');
    } catch (error) {
      return {
        healthy: false,
        status: 'unhealthy',
        message: `Process check failed: ${error.message}`
      };
    }
  }

  /**
   * Custom health check
   */
  async customHealthCheck(check) {
    if (!check.handler || typeof check.handler !== 'function') {
      throw new Error('Custom health check requires a handler function');
    }
    
    const result = await check.handler();
    
    // Ensure result has required fields
    return {
      healthy: !!result.healthy,
      status: result.status || (result.healthy ? 'healthy' : 'unhealthy'),
      message: result.message || 'Custom check completed',
      details: result.details
    };
  }

  /**
   * Check if a process is running by name
   */
  async isProcessRunning(processName) {
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);
    
    try {
      if (process.platform === 'win32') {
        const { stdout } = await execAsync(`tasklist /FI "IMAGENAME eq ${processName}"`);
        return stdout.includes(processName);
      } else {
        const { stdout } = await execAsync(`pgrep -f ${processName}`);
        return stdout.trim().length > 0;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Perform all registered health checks
   */
  async performAllChecks() {
    const results = new Map();
    const promises = [];
    
    for (const [name] of this.checks) {
      promises.push(
        this.performCheck(name)
          .then(result => results.set(name, result))
          .catch(error => {
            logger.error(`Health check ${name} failed:`, error);
            results.set(name, {
              name,
              healthy: false,
              status: 'error',
              message: error.message,
              timestamp: new Date().toISOString()
            });
          })
      );
    }
    
    await Promise.all(promises);
    return results;
  }

  /**
   * Get the latest health check result
   */
  getResult(name) {
    return this.results.get(name);
  }

  /**
   * Get all health check results
   */
  getAllResults() {
    return new Map(this.results);
  }

  /**
   * Get overall health status
   */
  getOverallHealth() {
    let healthy = true;
    const summary = {
      healthy: true,
      total: this.results.size,
      healthy_count: 0,
      unhealthy_count: 0,
      checks: {}
    };
    
    for (const [name, result] of this.results) {
      if (result.healthy) {
        summary.healthy_count++;
      } else {
        summary.unhealthy_count++;
        healthy = false;
      }
      
      summary.checks[name] = {
        healthy: result.healthy,
        status: result.status,
        message: result.message
      };
    }
    
    summary.healthy = healthy;
    return summary;
  }

  /**
   * Clear all health check results
   */
  clearResults() {
    this.results.clear();
  }

  /**
   * Create a health check endpoint handler
   */
  createEndpointHandler() {
    return async (req, res) => {
      try {
        await this.performAllChecks();
        const summary = this.getOverallHealth();
        
        res.statusCode = summary.healthy ? 200 : 503;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(summary, null, 2));
      } catch (error) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          healthy: false,
          error: error.message
        }));
      }
    };
  }
}

module.exports = HealthChecker;