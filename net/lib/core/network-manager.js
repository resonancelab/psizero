import fs from 'fs-extra';
import path from 'path';
import { ResonNetClient } from './client.js';
import NetworkDiscovery from './network-discovery.js';

export class NetworkManager {
  constructor() {
    this.networksDir = path.join(process.env.HOME || process.env.USERPROFILE, '.resonnet', 'networks');
    this.discovery = null;
  }

  async generateJoinConfig(networkInfo, options = {}) {
    const joinConfig = {
      network: {
        name: networkInfo.name,
        type: networkInfo.type,
        chainId: networkInfo.chainId,
        version: networkInfo.version
      },
      quantum: networkInfo.quantum,
      synchronization: networkInfo.synchronization,
      endpoints: networkInfo.endpoints,
      join: {
        timestamp: new Date().toISOString(),
        bootstrapPeers: options.bootstrapPeers || [],
        keyPath: options.keyPath,
        nodeType: options.nodeType || 'observer'
      }
    };

    // Generate node configuration for joining
    const nodeConfig = {
      name: `${networkInfo.name}-node`,
      type: joinConfig.join.nodeType,
      id: this.generateNodeId(),
      port: await this.findAvailablePort(8551),
      dataDir: `data/${networkInfo.name}-node`,
      bootstrapPeers: options.bootstrapPeers || []
    };

    joinConfig.nodes = [nodeConfig];
    joinConfig.services = [
      {
        name: 'resonnet-client',
        type: 'client',
        port: await this.findAvailablePort(8545),
        enabled: true
      }
    ];

    return joinConfig;
  }

  async discoverNetworks() {
    return new Promise((resolve) => {
      const discovery = new NetworkDiscovery();
      const discoveredNetworks = new Map();

      discovery.on('peer:discovered', (peer) => {
        if (peer.networkId && !discoveredNetworks.has(peer.networkId)) {
          discoveredNetworks.set(peer.networkId, {
            name: peer.networkId,
            type: peer.role,
            chainId: 0, // We can't know this from discovery
            endpoints: {
              rpc: peer.endpoint,
            },
            validators: { count: 1 }, // We can't know this from discovery
            status: 'active',
            source: 'remote'
          });
        }
      });

      discovery.start({ networkId: 'resonnet-discovery' });

      setTimeout(() => {
        discovery.stop();
        resolve(Array.from(discoveredNetworks.values()));
      }, 3000); // Discover for 3 seconds
    });
  }

  async saveNetworkConfig(name, config) {
    await fs.ensureDir(this.networksDir);
    const networkPath = path.join(this.networksDir, `${name}.json`);
    await fs.writeJson(networkPath, config, { spaces: 2 });
  }

  async loadNetworkConfig(name) {
    const networkPath = path.join(this.networksDir, `${name}.json`);
    if (await fs.pathExists(networkPath)) {
      return await fs.readJson(networkPath);
    }
    return null;
  }

  async listLocalNetworks() {
    if (!await fs.pathExists(this.networksDir)) {
      return [];
    }

    const files = await fs.readdir(this.networksDir);
    const networks = [];

    for (const file of files.filter(f => f.endsWith('.json'))) {
      try {
        const networkPath = path.join(this.networksDir, file);
        const network = await fs.readJson(networkPath);
        networks.push({
          ...network,
          source: 'local',
          configFile: networkPath
        });
      } catch (error) {
        // Skip invalid network files
      }
    }

    return networks;
  }

  async validateNetworkConfig(config) {
    const errors = [];
    const warnings = [];

    // Validate basic network info
    if (!config.name) {
      errors.push('Network name is required');
    }
    if (!config.chainId) {
      errors.push('Chain ID is required');
    }
    if (!config.type) {
      warnings.push('Network type not specified, defaulting to "testnet"');
    }

    // Validate endpoints
    if (!config.endpoints || !config.endpoints.rpc) {
      errors.push('RPC endpoint is required');
    }

    // Validate quantum configuration
    if (config.quantum) {
      if (!config.quantum.primeAnchors || config.quantum.primeAnchors.length === 0) {
        errors.push('At least one prime anchor is required');
      }
      if (typeof config.quantum.coherenceThreshold !== 'number' ||
          config.quantum.coherenceThreshold < 0 ||
          config.quantum.coherenceThreshold > 1) {
        errors.push('Coherence threshold must be between 0 and 1');
      }
    }

    // Validate validators
    if (config.validators) {
      if (!config.validators.primary || config.validators.primary.length === 0) {
        warnings.push('No primary validators configured');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  async testNetworkConnection(networkConfig) {
    try {
      const client = new ResonNetClient(networkConfig.endpoints.rpc);
      
      // Measure latency first
      const latency = await client.measureLatency();
      
      // Then get network info
      const info = await client.getNetworkInfo();
      
      return {
        connected: true,
        latency: latency || 0,
        blockHeight: info.blockHeight,
        peers: info.connectedPeers,
        version: info.version
      };
    } catch (error) {
      return {
        connected: false,
        error: error.message,
        latency: null
      };
    }
  }

  generateNodeId() {
    // Generate a cryptographically secure node ID
    const crypto = require('crypto');
    
    // Generate 16 bytes of random data (128 bits)
    const randomBytes = crypto.randomBytes(16);
    
    // Convert to base64 and make URL-safe
    const nodeId = randomBytes
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
    
    // Add a prefix to identify it as a ResonNet node ID
    return `RN-${nodeId}`;
  }

  async findAvailablePort(startPort = 8551) {
    const net = await import('net');
    
    return new Promise((resolve, reject) => {
      const server = net.createServer();
      
      server.listen(startPort, () => {
        const address = server.address();
        const port = typeof address === 'string' ? 0 : address.port;
        server.close(() => resolve(port));
      });
      
      server.on('error', () => {
        // Port is in use, try next one
        this.findAvailablePort(startPort + 1).then(resolve).catch(reject);
      });
    });
  }

  async getNetworkStats(networkConfig) {
    try {
      const client = new ResonNetClient(networkConfig.endpoints.rpc);
      const stats = await client.getNetworkStats();
      
      return {
        blockHeight: stats.blockHeight,
        totalTransactions: stats.totalTransactions,
        activeValidators: stats.activeValidators,
        totalStake: stats.totalStake,
        networkHashRate: stats.networkHashRate,
        averageBlockTime: stats.averageBlockTime,
        quantumCoherence: stats.quantumCoherence
      };
    } catch (error) {
      throw new Error(`Failed to get network stats: ${error.message}`);
    }
  }

  async monitorNetwork(networkConfig, callback) {
    const client = new ResonNetClient(networkConfig.endpoints.rpc);
    
    const monitor = setInterval(async () => {
      try {
        const status = await client.getNetworkStatus();
        callback(null, status);
      } catch (error) {
        callback(error, null);
      }
    }, 5000); // Check every 5 seconds

    return {
      stop: () => clearInterval(monitor)
    };
  }

  async joinNetwork(networkId, options = {}) {
    console.log(`Joining network: ${networkId}`);
    
    // Generate secure node ID
    const nodeId = this.generateNodeId();
    
    // Start network discovery if not already running
    if (!this.discovery) {
      this.discovery = new NetworkDiscovery({
        nodeId,
        multicastPort: options.discoveryPort || 8550,
        broadcastPort: options.nodePort || 8551
      });
      
      // Set up discovery event handlers
      this.discovery.on('peer:discovered', (peer) => {
        console.log(`Discovered peer: ${peer.nodeId} at ${peer.address}:${peer.port}`);
      });
      
      this.discovery.on('peer:removed', (peer) => {
        console.log(`Peer removed: ${peer.nodeId}`);
      });
      
      // Start discovery with node information
      await this.discovery.start({
        networkId,
        role: options.role || 'observer',
        endpoint: options.endpoint || `http://localhost:${options.nodePort || 8551}`,
        version: '1.0.0'
      });
    }
    
    // Query network for existing peers
    this.discovery.queryPeers();
    
    // Wait a bit for peer discovery
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const peers = this.discovery.getPeers();
    console.log(`Discovered ${peers.length} peers in network ${networkId}`);
    
    const nodeConfig = {
      networkId,
      nodeId,
      role: options.role || 'observer',
      endpoint: options.endpoint || `http://localhost:${options.nodePort || 8551}`,
      peers: peers.map(p => ({
        nodeId: p.nodeId,
        address: p.address,
        port: p.port
      }))
    };
    
    // Save node configuration
    const configPath = path.join(this.networksDir, `${networkId}-node.json`);
    await fs.ensureDir(path.dirname(configPath));
    await fs.writeJson(configPath, nodeConfig, { spaces: 2 });
    
    console.log(`Joined network ${networkId} as node ${nodeConfig.nodeId}`);
    
    return nodeConfig;
  }

  async leaveNetwork(networkId) {
    console.log(`Leaving network: ${networkId}`);
    
    // Stop network discovery if running
    if (this.discovery) {
      this.discovery.stop();
      this.discovery = null;
    }
    
    // Remove node configuration
    const configPath = path.join(this.networksDir, `${networkId}-node.json`);
    
    if (await fs.pathExists(configPath)) {
      await fs.remove(configPath);
    }
    
    console.log(`Left network ${networkId}`);
  }
}