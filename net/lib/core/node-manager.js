import fs from 'fs-extra';
import path from 'path';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';
import os from 'os';
import { RuntimeManager } from './runtime-manager.js';
import { ResonNetClient } from './client.js';
import { systemMetrics } from './system-metrics.js';

const execAsync = promisify(exec);

export class NodeManager {
  constructor(deploymentPath) {
    this.deploymentPath = deploymentPath;
    this.processes = new Map();
    this.pidFile = path.join(deploymentPath, '.pids');
    this.runtimeManager = new RuntimeManager();
  }

  async startNode(nodeName, options = {}) {
    const config = await this.getNodeConfig(nodeName);
    if (!config) {
      throw new Error(`Node configuration not found: ${nodeName}`);
    }

    // Ensure data directory exists
    const dataDir = path.resolve(this.deploymentPath, config.dataDir || `data/${nodeName}`);
    await fs.ensureDir(dataDir);

    // Prepare node startup command
    const nodeScript = await this.getNodeScript(config.type);
    const args = this.buildNodeArgs(config, options);

    const process = spawn('node', [nodeScript, ...args], {
      cwd: this.deploymentPath,
      detached: options.detach,
      stdio: options.detach ? 'ignore' : 'pipe',
      env: {
        ...process.env,
        NODE_NAME: nodeName,
        NODE_TYPE: config.type,
        NODE_ID: config.id,
        DATA_DIR: dataDir,
        NODE_PORT: config.port?.toString()
      }
    });

    process.startTime = Date.now();
    this.processes.set(nodeName, process);

    // Save PID for persistence
    await this.savePid(nodeName, process.pid);

    // Set up process event handlers
    process.on('exit', (code) => {
      this.processes.delete(nodeName);
      this.removePid(nodeName);
    });

    process.on('error', (error) => {
      console.error(`Node ${nodeName} error:`, error);
      this.processes.delete(nodeName);
      this.removePid(nodeName);
    });

    // Wait a moment to ensure the process started successfully
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (process.killed) {
      throw new Error(`Failed to start node ${nodeName}`);
    }

    return {
      name: nodeName,
      type: config.type,
      pid: process.pid,
      port: config.port,
      endpoint: config.port ? `http://localhost:${config.port}` : null,
      dataDir,
      peers: await this.getNodePeers(nodeName).catch(() => [])
    };
  }

  async stopNode(nodeName, options = {}) {
    const process = this.processes.get(nodeName);
    
    if (process) {
      await this.stopProcess(process, options.timeout || 30000, options.force);
      this.processes.delete(nodeName);
    }

    // Also try to stop by PID if process not in memory
    const pid = await this.getPid(nodeName);
    if (pid) {
      try {
        if (options.force) {
          process.kill(pid, 'SIGKILL');
        } else {
          process.kill(pid, 'SIGTERM');
        }
      } catch (error) {
        // Process might already be dead
      }
      await this.removePid(nodeName);
    }
  }

  async restartNode(nodeName, options = {}) {
    await this.stopNode(nodeName, options);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Brief pause
    return await this.startNode(nodeName, options);
  }

  async getNodeStatus(nodeName = null) {
    if (nodeName) {
      return await this.getSingleNodeStatus(nodeName);
    } else {
      return await this.getAllNodeStatuses();
    }
  }

  async getSingleNodeStatus(nodeName) {
    const config = await this.getNodeConfig(nodeName);
    if (!config) {
      throw new Error(`Node configuration not found: ${nodeName}`);
    }

    const process = this.processes.get(nodeName);
    const pid = await this.getPid(nodeName);
    const isRunning = process && !process.killed;

    const status = {
      name: nodeName,
      type: config.type,
      state: isRunning ? 'running' : 'stopped',
      pid: process?.pid || pid,
      port: config.port,
      endpoint: config.port ? `http://localhost:${config.port}` : null,
      dataDir: path.resolve(this.deploymentPath, config.dataDir || `data/${nodeName}`),
      configPath: path.join(this.deploymentPath, 'config', 'network.json'),
      uptime: process ? this.getProcessUptime(process) : null
    };

    if (isRunning) {
      try {
        // Get additional runtime information
        const runtimeInfo = await this.getNodeRuntimeInfo(nodeName);
        Object.assign(status, runtimeInfo);
      } catch (error) {
        // Runtime info not available
      }
    }

    return status;
  }

  async getAllNodeStatuses() {
    const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
    const statuses = [];

    if (config.nodes) {
      for (const nodeConfig of config.nodes) {
        try {
          const status = await this.getSingleNodeStatus(nodeConfig.name);
          statuses.push(status);
        } catch (error) {
          statuses.push({
            name: nodeConfig.name,
            type: nodeConfig.type,
            state: 'error',
            error: error.message
          });
        }
      }
    }

    return statuses;
  }

  async listNodes(includeStatus = false) {
    const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
    const nodes = [];

    if (config.nodes) {
      for (const nodeConfig of config.nodes) {
        const node = {
          name: nodeConfig.name,
          type: nodeConfig.type,
          id: nodeConfig.id,
          port: nodeConfig.port,
          dataDir: path.resolve(this.deploymentPath, nodeConfig.dataDir || `data/${nodeConfig.name}`),
          configPath: path.join(this.deploymentPath, 'config', 'network.json')
        };

        if (includeStatus) {
          try {
            node.status = await this.getSingleNodeStatus(nodeConfig.name);
          } catch (error) {
            node.status = { state: 'error', error: error.message };
          }
        }

        nodes.push(node);
      }
    }

    return nodes;
  }

  async execCommand(nodeName, command, options = {}) {
    const config = await this.getNodeConfig(nodeName);
    if (!config) {
      throw new Error(`Node configuration not found: ${nodeName}`);
    }

    const timeout = options.timeout || 30000;
    
    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: path.resolve(this.deploymentPath, config.dataDir || `data/${nodeName}`),
        timeout,
        env: {
          ...process.env,
          NODE_NAME: nodeName,
          NODE_TYPE: config.type,
          NODE_ID: config.id,
          DATA_DIR: path.resolve(this.deploymentPath, config.dataDir || `data/${nodeName}`)
        }
      });

      return {
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        exitCode: 0
      };
    } catch (error) {
      return {
        stdout: error.stdout?.trim() || '',
        stderr: error.stderr?.trim() || error.message,
        exitCode: error.code || 1
      };
    }
  }

  async getNodeConfig(nodeName) {
    const config = await fs.readJson(path.join(this.deploymentPath, 'resonnet.json'));
    
    // Handle both array and object formats for nodes
    if (Array.isArray(config.nodes)) {
      return config.nodes.find(node => node.name === nodeName);
    } else if (config.nodes && typeof config.nodes === 'object') {
      // If nodes is an object, get the node config by key
      const nodeConfig = config.nodes[nodeName];
      if (nodeConfig) {
        // Add the name to the config if not present
        return { name: nodeName, ...nodeConfig };
      }
    }
    
    return null;
  }

  async getNodeScript(nodeType) {
    // Use the runtime server script for all node types
    // The node type will be passed as an environment variable
    return await this.runtimeManager.getServerScript('cjs');
  }

  buildNodeArgs(config, options) {
    const args = [
      '--name', config.name,
      '--type', config.type,
      '--id', config.id,
      '--port', config.port?.toString() || '8551',
      '--data-dir', path.resolve(this.deploymentPath, config.dataDir || `data/${config.name}`)
    ];

    if (options.configPath) {
      args.push('--config', options.configPath);
    } else {
      args.push('--config', path.join(this.deploymentPath, 'config', 'network.json'));
    }

    if (config.bootstrapPeers) {
      args.push('--bootstrap-peers', config.bootstrapPeers.join(','));
    }

    if (config.keyFile) {
      args.push('--key-file', path.resolve(this.deploymentPath, config.keyFile));
    }

    return args;
  }

  async stopProcess(process, timeout = 30000, force = false) {
    return new Promise((resolve, reject) => {
      if (force) {
        process.kill('SIGKILL');
        resolve();
        return;
      }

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

  async savePid(nodeName, pid) {
    const pids = await this.loadPids();
    pids[nodeName] = pid;
    await fs.writeJson(this.pidFile, pids);
  }

  async getPid(nodeName) {
    const pids = await this.loadPids();
    return pids[nodeName];
  }

  async removePid(nodeName) {
    const pids = await this.loadPids();
    delete pids[nodeName];
    await fs.writeJson(this.pidFile, pids);
  }

  async loadPids() {
    if (await fs.pathExists(this.pidFile)) {
      return await fs.readJson(this.pidFile);
    }
    return {};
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

  async getNodeRuntimeInfo(nodeName) {
    const config = await this.getNodeConfig(nodeName);
    if (!config || !config.port) {
      throw new Error(`Node configuration not found or missing port: ${nodeName}`);
    }

    const endpoint = `http://localhost:${config.port}`;
    
    try {
      // Create client for this specific node
      const client = new ResonNetClient(endpoint);
      
      // Fetch real metrics from the node
      const [status, blockHeight, peerInfo, nodeStats] = await Promise.all([
        client.getStatus().catch(() => null),
        client.getBlockHeight().catch(() => 0),
        client.getPeerCount().catch(() => ({ count: 0 })),
        client.getNodeStats().catch(() => null)
      ]);

      // Get system metrics if node stats not available
      let memoryUsage, cpuUsage;
      if (nodeStats) {
        memoryUsage = this.formatMemoryUsage(nodeStats.memoryUsage);
        cpuUsage = nodeStats.cpuUsage;
      } else {
        // Fallback to process metrics
        const processMetrics = await this.getProcessMetrics(nodeName);
        memoryUsage = processMetrics.memory;
        cpuUsage = processMetrics.cpu;
      }

      // Calculate health based on actual metrics
      const health = this.calculateNodeHealth({
        status,
        blockHeight,
        peerCount: peerInfo.count || 0,
        cpuUsage,
        memoryUsage
      });

      return {
        blockHeight: blockHeight || 0,
        peers: peerInfo.count || 0,
        memoryUsage,
        cpuUsage,
        health,
        latency: status ? status.latency : null,
        version: status ? status.version : null
      };
    } catch (error) {
      // If we can't connect to the node, check if it's a development environment
      if (process.env.NODE_ENV === 'development' || process.env.RESONNET_MOCK_DATA === 'true') {
        return this.getMockNodeRuntimeInfo();
      }
      
      // In production, throw the error
      throw new Error(`Failed to get runtime info for node ${nodeName}: ${error.message}`);
    }
  }

  getMockNodeRuntimeInfo() {
    // Mock data for development/testing only
    return {
      blockHeight: Math.floor(Math.random() * 1000000),
      peers: Math.floor(Math.random() * 10),
      memoryUsage: `${Math.floor(Math.random() * 500)}MB`,
      cpuUsage: Math.floor(Math.random() * 100),
      health: 'good',
      latency: Math.floor(Math.random() * 100),
      version: '1.0.0-mock'
    };
  }

  async getProcessMetrics(nodeName) {
    const process = this.processes.get(nodeName);
    if (!process || !process.pid) {
      return { memory: 'N/A', cpu: 0 };
    }

    try {
      // Use system metrics utility for accurate process metrics
      const metrics = await systemMetrics.getProcessMetrics(process.pid);
      
      if (metrics) {
        return {
          memory: systemMetrics.formatBytes(metrics.memoryRSS),
          cpu: metrics.cpu || 0,
          memoryPercent: metrics.memoryPercent,
          uptime: metrics.uptime
        };
      }
    } catch (error) {
      // Process might have exited
    }

    return { memory: 'N/A', cpu: 0 };
  }

  formatMemoryUsage(bytes) {
    if (typeof bytes !== 'number') return 'N/A';
    
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) {
      return `${Math.round(mb)}MB`;
    }
    
    const gb = mb / 1024;
    return `${gb.toFixed(1)}GB`;
  }

  calculateNodeHealth(metrics) {
    // Health calculation based on real metrics
    const { status, blockHeight, peerCount, cpuUsage, memoryUsage } = metrics;
    
    // If we can't connect to the node, it's unhealthy
    if (!status) return 'offline';
    
    // Check various health indicators
    let healthScore = 100;
    
    // CPU usage check
    if (cpuUsage > 90) healthScore -= 30;
    else if (cpuUsage > 70) healthScore -= 15;
    
    // Peer count check (should have at least 1 peer)
    if (peerCount === 0) healthScore -= 20;
    else if (peerCount < 3) healthScore -= 10;
    
    // Block height check (should be progressing)
    if (blockHeight === 0) healthScore -= 20;
    
    // Memory usage check (if parseable)
    if (typeof memoryUsage === 'string' && memoryUsage !== 'N/A') {
      const memMB = parseInt(memoryUsage);
      if (memMB > 1024) healthScore -= 15; // Over 1GB
      else if (memMB > 512) healthScore -= 5;  // Over 512MB
    }
    
    // Convert score to health status
    if (healthScore >= 80) return 'good';
    if (healthScore >= 60) return 'fair';
    if (healthScore >= 40) return 'poor';
    return 'critical';
  }

  async getNodePeers(nodeName) {
    const config = await this.getNodeConfig(nodeName);
    if (!config || !config.port) {
      return [];
    }

    const endpoint = `http://localhost:${config.port}`;
    
    try {
      const client = new ResonNetClient(endpoint);
      
      // Try to get peer list from the node
      const peers = await client.request('net_peers').catch(() => null);
      
      if (peers && Array.isArray(peers)) {
        return peers.map(peer => {
          // Format peer information
          if (typeof peer === 'string') {
            return peer;
          }
          // If peer is an object with more details
          return peer.enode || `${peer.id}@${peer.ip}:${peer.port}`;
        });
      }
      
      // Fallback to peer count if detailed list not available
      const peerInfo = await client.getPeerCount().catch(() => ({ count: 0 }));
      
      // Return empty array if no peers
      if (!peerInfo.count || peerInfo.count === 0) {
        return [];
      }
      
      // If we only have count, return placeholder peer names
      // This is better than mock data but indicates we need the full peer list endpoint
      return Array.from({ length: peerInfo.count }, (_, i) => `peer${i + 1}@unknown`);
      
    } catch (error) {
      // In development mode, return mock peers
      if (process.env.NODE_ENV === 'development' || process.env.RESONNET_MOCK_DATA === 'true') {
        return [
          'peer1@localhost:8552',
          'peer2@localhost:8553'
        ];
      }
      
      // In production, return empty array if we can't get peers
      return [];
    }
  }
}