import fs from 'fs-extra';
import path from 'path';
import { TemplateManager } from './template-manager.js';
import { ConfigManager as GlobalConfigManager } from './config.js';

export class ConfigManager {
  constructor(deploymentPath = process.cwd()) {
    this.deploymentPath = deploymentPath;
    this.configPath = path.join(deploymentPath, 'resonnet.json');
    this.globalConfigPath = path.join(process.env.HOME || process.env.USERPROFILE, '.resonnet', 'config.json');
  }

  async getConfig(global = false) {
    const configPath = global ? this.globalConfigPath : this.configPath;
    
    if (!await fs.pathExists(configPath)) {
      return global ? this.getDefaultGlobalConfig() : this.getDefaultConfig();
    }
    
    const config = await fs.readJson(configPath);
    
    // Merge with defaults
    const defaults = global ? this.getDefaultGlobalConfig() : this.getDefaultConfig();
    return this.mergeConfig(defaults, config);
  }

  async setConfig(key, value, global = false) {
    const config = await this.getConfig(global);
    this.setNestedValue(config, key, value);
    
    const configPath = global ? this.globalConfigPath : this.configPath;
    await fs.ensureDir(path.dirname(configPath));
    await fs.writeJson(configPath, config, { spaces: 2 });
  }

  async unsetConfig(key, global = false) {
    const config = await this.getConfig(global);
    this.unsetNestedValue(config, key);
    
    const configPath = global ? this.globalConfigPath : this.configPath;
    await fs.writeJson(configPath, config, { spaces: 2 });
  }

  getDefaultEndpoints() {
    try {
      const globalConfig = new GlobalConfigManager();
      const config = globalConfig.config;
      const networkConfig = config.networks[config.network] || config.networks.testnet;
      
      return {
        rpc: networkConfig.endpoint,
        ws: networkConfig.wsEndpoint,
        api: 'http://localhost:3000'
      };
    } catch (error) {
      // Fallback to defaults if global config is not available
      return {
        rpc: 'http://localhost:8545',
        ws: 'ws://localhost:8546',
        api: 'http://localhost:3000'
      };
    }
  }

  async generateConfig(deploymentName, template) {
    const templateManager = new TemplateManager();
    const templateConfig = typeof template === 'string' 
      ? await templateManager.getTemplate(template)
      : template;
    
    // Customize template for this deployment
    const config = {
      ...templateConfig,
      deployment: {
        name: deploymentName,
        created: new Date().toISOString(),
        template: typeof template === 'string' ? template : 'custom'
      }
    };
    
    // Update network name to include deployment name
    if (config.network) {
      config.network.name = `${deploymentName}-${config.network.type}`;
    }
    
    // Update data directories to be relative to deployment
    if (config.nodes) {
      config.nodes = config.nodes.map(node => ({
        ...node,
        dataDir: path.join('data', node.name)
      }));
    }
    
    return config;
  }

  async validateConfig(fix = false) {
    const config = await this.getConfig();
    const errors = [];
    const warnings = [];
    const fixed = [];
    
    // Validate network configuration
    if (!config.network) {
      errors.push({ path: 'network', message: 'Network configuration is required' });
    } else {
      if (!config.network.name) {
        errors.push({ path: 'network.name', message: 'Network name is required' });
      }
      if (!config.network.chainId) {
        errors.push({ path: 'network.chainId', message: 'Chain ID is required' });
      }
      if (typeof config.network.chainId !== 'number') {
        if (fix) {
          config.network.chainId = parseInt(config.network.chainId);
          fixed.push({ path: 'network.chainId', message: 'Converted to number' });
        } else {
          errors.push({ path: 'network.chainId', message: 'Chain ID must be a number' });
        }
      }
    }
    
    // Validate quantum configuration
    if (!config.quantum) {
      warnings.push({ path: 'quantum', message: 'Quantum configuration missing, using defaults' });
      if (fix) {
        config.quantum = {
          primeAnchors: [{ name: 'Alpha', primes: [2, 3, 5] }],
          coherenceThreshold: 0.85
        };
        fixed.push({ path: 'quantum', message: 'Added default quantum configuration' });
      }
    } else {
      if (!config.quantum.primeAnchors || config.quantum.primeAnchors.length === 0) {
        errors.push({ path: 'quantum.primeAnchors', message: 'At least one prime anchor is required' });
      }
      if (typeof config.quantum.coherenceThreshold !== 'number' || 
          config.quantum.coherenceThreshold < 0 || 
          config.quantum.coherenceThreshold > 1) {
        errors.push({ path: 'quantum.coherenceThreshold', message: 'Coherence threshold must be between 0 and 1' });
      }
    }
    
    // Validate validators
    if (!config.validators) {
      errors.push({ path: 'validators', message: 'Validator configuration is required' });
    } else {
      if (!config.validators.primary || config.validators.primary.length === 0) {
        errors.push({ path: 'validators.primary', message: 'At least one primary validator is required' });
      }
      
      // Check for port conflicts
      const ports = new Set();
      const allValidators = [
        ...(config.validators.primary || []),
        ...(config.validators.secondary || []),
        ...(config.validators.observer || [])
      ];
      
      for (const validator of allValidators) {
        if (ports.has(validator.port)) {
          errors.push({ path: `validators.${validator.id}`, message: `Port ${validator.port} is already in use` });
        }
        ports.add(validator.port);
      }
    }
    
    // Validate services
    if (config.services) {
      const servicePorts = new Set();
      for (const service of config.services) {
        if (!service.name) {
          errors.push({ path: `services[${service.type}]`, message: 'Service name is required' });
        }
        if (!service.type) {
          errors.push({ path: `services[${service.name}]`, message: 'Service type is required' });
        }
        if (service.port && servicePorts.has(service.port)) {
          errors.push({ path: `services[${service.name}]`, message: `Port ${service.port} is already in use` });
        }
        if (service.port) servicePorts.add(service.port);
      }
    }
    
    // Validate nodes
    if (config.nodes) {
      const nodeIds = new Set();
      const nodePorts = new Set();
      
      for (const node of config.nodes) {
        if (!node.name) {
          errors.push({ path: `nodes[${node.id}]`, message: 'Node name is required' });
        }
        if (!node.type) {
          errors.push({ path: `nodes[${node.name}]`, message: 'Node type is required' });
        }
        if (nodeIds.has(node.id)) {
          errors.push({ path: `nodes[${node.name}]`, message: `Node ID ${node.id} is already in use` });
        }
        if (nodePorts.has(node.port)) {
          errors.push({ path: `nodes[${node.name}]`, message: `Port ${node.port} is already in use` });
        }
        
        nodeIds.add(node.id);
        nodePorts.add(node.port);
      }
    }
    
    // Save fixed configuration
    if (fix && fixed.length > 0) {
      await fs.writeJson(this.configPath, config, { spaces: 2 });
    }
    
    return {
      valid: errors.length === 0,
      errors,
      warnings,
      fixed: fix ? fixed : []
    };
  }

  async resetConfig(key = null, global = false) {
    const defaults = global ? this.getDefaultGlobalConfig() : this.getDefaultConfig();
    
    if (key) {
      // Reset specific key
      const config = await this.getConfig(global);
      const defaultValue = this.getNestedValue(defaults, key);
      this.setNestedValue(config, key, defaultValue);
      
      const configPath = global ? this.globalConfigPath : this.configPath;
      await fs.writeJson(configPath, config, { spaces: 2 });
    } else {
      // Reset entire configuration
      const configPath = global ? this.globalConfigPath : this.configPath;
      await fs.ensureDir(path.dirname(configPath));
      await fs.writeJson(configPath, defaults, { spaces: 2 });
    }
  }

  async importConfig(importedConfig, options = {}) {
    const currentConfig = options.merge ? await this.getConfig(options.global) : {};
    const mergedConfig = this.mergeConfig(currentConfig, importedConfig);
    
    const configPath = options.global ? this.globalConfigPath : this.configPath;
    await fs.ensureDir(path.dirname(configPath));
    await fs.writeJson(configPath, mergedConfig, { spaces: 2 });
  }

  getDefaultConfig() {
    return {
      network: {
        name: 'resonnet-default',
        type: 'development',
        chainId: 1337,
        version: '1.0.0'
      },
      quantum: {
        primeAnchors: [
          { name: 'Alpha', primes: [2, 3, 5] }
        ],
        coherenceThreshold: 0.85
      },
      validators: {
        primary: [
          { id: 'V1', stake: 100000, port: 8551 }
        ],
        secondary: [],
        observer: []
      },
      synchronization: {
        method: 'prime-phase-lock',
        ntpServer: 'pool.ntp.org',
        syncInterval: 1000
      },
      endpoints: this.getDefaultEndpoints()
    };
  }

  getDefaultGlobalConfig() {
    return {
      defaultTemplate: 'testnet',
      outputFormat: 'human',
      logLevel: 'info',
      keystore: path.join(process.env.HOME || process.env.USERPROFILE, '.resonnet', 'keystore'),
      endpoints: this.getDefaultEndpoints(),
      networks: {},
      preferences: {
        autoUpdate: true,
        telemetry: false,
        colorOutput: true
      }
    };
  }

  setNestedValue(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  getNestedValue(obj, path) {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return undefined;
      }
    }
    
    return current;
  }

  unsetNestedValue(obj, path) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        return; // Path doesn't exist
      }
      current = current[key];
    }
    
    delete current[keys[keys.length - 1]];
  }

  mergeConfig(target, source) {
    const result = { ...target };
    
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.mergeConfig(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    
    return result;
  }
}