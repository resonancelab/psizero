import fs from 'fs-extra';
import path from 'path';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';
import { ConfigManager } from './config-manager.js';
import { NodeManager } from './node-manager.js';
import { LogManager } from './log-manager.js';

const execAsync = promisify(exec);

export class DeploymentManager {
  constructor(deploymentPath) {
    this.deploymentPath = deploymentPath;
    this.configManager = new ConfigManager(deploymentPath);
    this.nodeManager = new NodeManager(deploymentPath);
    this.logManager = new LogManager(deploymentPath);
    this.processes = new Map();
  }

  async validateDeployment() {
    // Check if deployment directory exists and has required files
    const manifestPath = path.join(this.deploymentPath, 'manifest.json');
    const configPath = path.join(this.deploymentPath, 'resonnet.json');
    
    if (!await fs.pathExists(manifestPath)) {
      throw new Error('Deployment manifest not found. Run "resonnet init" first.');
    }
    
    if (!await fs.pathExists(configPath)) {
      throw new Error('Deployment configuration not found.');
    }
    
    const manifest = await fs.readJson(manifestPath);
    const config = await fs.readJson(configPath);
    
    // Validate configuration
    const validation = await this.configManager.validateConfig();
    if (!validation.valid) {
      throw new Error(`Configuration validation failed: ${validation.errors[0]?.message}`);
    }
    
    return { manifest, config };
  }

  async start(options = {}) {
    const { manifest, config } = await this.validateDeployment();
    
    // Update manifest status
    manifest.status = 'starting';
    manifest.lastStarted = new Date().toISOString();
    await fs.writeJson(path.join(this.deploymentPath, 'manifest.json'), manifest, { spaces: 2 });
    
    const services = [];
    
    try {
      // Start network services based on configuration
      if (config.services) {
        for (const service of config.services) {
          const serviceResult = await this.startService(service, options);
          services.push(serviceResult);
        }
      }
      
      // Start nodes
      if (config.nodes) {
        for (const node of config.nodes) {
          const nodeResult = await this.nodeManager.startNode(node.name, {
            detach: options.detach,
            config: node
          });
          services.push({
            name: node.name,
            type: 'node',
            running: true,
            endpoint: nodeResult.endpoint,
            pid: nodeResult.pid
          });
        }
      }
      
      // Update manifest status
      manifest.status = 'running';
      manifest.services = services.map(s => ({
        name: s.name,
        type: s.type,
        status: s.running ? 'running' : 'stopped'
      }));
      await fs.writeJson(path.join(this.deploymentPath, 'manifest.json'), manifest, { spaces: 2 });
      
      return { services, status: 'running' };
      
    } catch (error) {
      // Update manifest status on error
      manifest.status = 'error';
      manifest.lastError = {
        message: error.message,
        timestamp: new Date().toISOString()
      };
      await fs.writeJson(path.join(this.deploymentPath, 'manifest.json'), manifest, { spaces: 2 });
      
      throw error;
    }
  }

  async stop(options = {}) {
    const manifestPath = path.join(this.deploymentPath, 'manifest.json');
    
    if (!await fs.pathExists(manifestPath)) {
      throw new Error('No deployment found');
    }
    
    const manifest = await fs.readJson(manifestPath);
    manifest.status = 'stopping';
    await fs.writeJson(manifestPath, manifest, { spaces: 2 });
    
    try {
      // Stop all running processes
      for (const [name, process] of this.processes) {
        await this.stopProcess(process, options.timeout);
        this.processes.delete(name);
      }
      
      // Stop nodes
      const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
      if (config.nodes) {
        for (const node of config.nodes) {
          await this.nodeManager.stopNode(node.name, options);
        }
      }
      
      // Update manifest
      manifest.status = 'stopped';
      manifest.lastStopped = new Date().toISOString();
      manifest.services = manifest.services?.map(s => ({ ...s, status: 'stopped' })) || [];
      await fs.writeJson(manifestPath, manifest, { spaces: 2 });
      
    } catch (error) {
      manifest.status = 'error';
      manifest.lastError = {
        message: error.message,
        timestamp: new Date().toISOString()
      };
      await fs.writeJson(manifestPath, manifest, { spaces: 2 });
      throw error;
    }
  }

  async restart(serviceName, options = {}) {
    if (serviceName) {
      // Restart specific service
      await this.stopService(serviceName, options);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Brief pause
      await this.startService(serviceName, options);
    } else {
      // Restart entire deployment
      await this.stop(options);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Brief pause
      await this.start(options);
    }
  }

  async getStatus() {
    const manifestPath = path.join(this.deploymentPath, 'manifest.json');
    
    if (!await fs.pathExists(manifestPath)) {
      throw new Error('No deployment found');
    }
    
    const manifest = await fs.readJson(manifestPath);
    const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
    
    // Get service statuses
    const services = [];
    let runningServices = 0;
    
    if (manifest.services) {
      for (const service of manifest.services) {
        const serviceStatus = await this.getServiceStatus(service.name);
        services.push(serviceStatus);
        if (serviceStatus.running) runningServices++;
      }
    }
    
    // Get node statuses
    const nodeStatuses = await this.nodeManager.getNodeStatus();
    const activeNodes = Array.isArray(nodeStatuses) 
      ? nodeStatuses.filter(n => n.state === 'running').length
      : (nodeStatuses.state === 'running' ? 1 : 0);
    
    // Calculate overall health
    const totalServices = services.length;
    const healthRatio = totalServices > 0 ? runningServices / totalServices : 1;
    const health = this.calculateHealth(healthRatio);
    
    return {
      name: manifest.name,
      status: manifest.status,
      template: manifest.template,
      created: manifest.created,
      lastStarted: manifest.lastStarted,
      lastStopped: manifest.lastStopped,
      runningServices,
      totalServices,
      activeNodes,
      health,
      services,
      lastError: manifest.lastError
    };
  }

  async startService(service, options = {}) {
    const serviceName = typeof service === 'string' ? service : service.name;
    const serviceConfig = typeof service === 'object' ? service : await this.getServiceConfig(serviceName);
    
    if (!serviceConfig) {
      throw new Error(`Service configuration not found: ${serviceName}`);
    }
    
    // Start service based on type
    switch (serviceConfig.type) {
      case 'resonnet-server':
        return await this.startResonNetServer(serviceConfig, options);
      case 'validator':
        return await this.startValidator(serviceConfig, options);
      case 'observer':
        return await this.startObserver(serviceConfig, options);
      case 'gateway':
        return await this.startGateway(serviceConfig, options);
      default:
        throw new Error(`Unknown service type: ${serviceConfig.type}`);
    }
  }

  async startResonNetServer(config, options = {}) {
    const serverScript = path.join(this.deploymentPath, 'resonnet-server.mjs');
    
    if (!await fs.pathExists(serverScript)) {
      // Copy server script from deployment template
      const templatePath = path.join(__dirname, '../../templates/resonnet-server.mjs');
      if (!await fs.pathExists(templatePath)) {
        throw new Error('ResonNet server template not found. Please ensure templates/resonnet-server.mjs exists.');
      }
      await fs.copy(templatePath, serverScript);
    }
    
    const args = [
      serverScript,
      '--config', path.join(this.deploymentPath, 'config', 'network.json'),
      '--port', config.port || '8545'
    ];
    
    // Set up health check for the server
    const serverUrl = `http://localhost:${config.port || '8545'}`;
    this.healthChecker.registerCheck(config.name, {
      type: 'http',
      url: `${serverUrl}/health`,
      expectedStatus: 200,
      timeout: 5000
    });
    
    // Start process with enhanced management
    const processInfo = await this.processManager.startProcess(
      config.name,
      'node',
      args,
      {
        cwd: this.deploymentPath,
        detached: options.detach,
        stdio: options.detach ? 'ignore' : 'pipe',
        autoRestart: true,
        healthCheck: {
          interval: 30000,
          restartOnFailure: true,
          check: async () => {
            const result = await this.healthChecker.performCheck(config.name);
            return result.healthy;
          }
        }
      }
    );
    
    return {
      name: config.name,
      type: 'resonnet-server',
      running: true,
      pid: processInfo.pid,
      endpoint: serverUrl
    };
  }

  async startValidator(config, options = {}) {
    // Implementation for starting validator node
    return await this.nodeManager.startNode(config.name, {
      ...options,
      type: 'validator',
      config
    });
  }

  async startObserver(config, options = {}) {
    // Implementation for starting observer node
    return await this.nodeManager.startNode(config.name, {
      ...options,
      type: 'observer',
      config
    });
  }

  async startGateway(config, options = {}) {
    // Implementation for starting gateway service
    const gatewayScript = path.join(this.deploymentPath, 'gateway-server.mjs');
    
    const args = [
      gatewayScript,
      '--config', path.join(this.deploymentPath, 'config', 'gateway.json'),
      '--port', config.port || '3000'
    ];
    
    const process = spawn('node', args, {
      cwd: this.deploymentPath,
      detached: options.detach,
      stdio: options.detach ? 'ignore' : 'pipe'
    });
    
    this.processes.set(config.name, process);
    
    return {
      name: config.name,
      type: 'gateway',
      running: true,
      pid: process.pid,
      endpoint: `http://localhost:${config.port || '3000'}`
    };
  }

  async stopService(serviceName, options = {}) {
    const process = this.processes.get(serviceName);
    if (process) {
      await this.stopProcess(process, options.timeout);
      this.processes.delete(serviceName);
    }
  }

  async stopProcess(process, timeout = 30000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        process.kill('SIGKILL');
        reject(new Error('Process termination timeout'));
      }, timeout);
      
      process.on('exit', () => {
        clearTimeout(timer);
        resolve();
      });
      
      process.kill('SIGTERM');
    });
  }

  async getServiceConfig(serviceName) {
    const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
    return config.services?.find(s => s.name === serviceName);
  }

  async getServiceStatus(serviceName) {
    const process = this.processes.get(serviceName);
    
    return {
      name: serviceName,
      running: process && !process.killed,
      pid: process?.pid,
      uptime: process ? this.getProcessUptime(process) : null
    };
  }

  getProcessUptime(process) {
    if (!process.startTime) return null;
    const uptime = Date.now() - process.startTime;
    return this.formatUptime(uptime);
  }

  formatUptime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  calculateHealth(ratio) {
    if (ratio >= 0.9) return 'excellent';
    if (ratio >= 0.7) return 'good';
    if (ratio >= 0.5) return 'fair';
    if (ratio >= 0.3) return 'poor';
    return 'critical';
  }
}