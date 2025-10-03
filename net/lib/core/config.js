import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Configuration management for ResonNet CLI
 * Handles user config, network config, and defaults
 */
export class ConfigManager {
  constructor() {
    this.configDir = path.join(os.homedir(), '.resonnet');
    this.configFile = path.join(this.configDir, 'config.json');
    this.keystoreDir = path.join(this.configDir, 'keystore');
    this.cacheDir = path.join(this.configDir, 'cache');
    this.logsDir = path.join(this.configDir, 'logs');
    
    // Load network config from the deployment directory
    this.networkConfigPath = path.join(__dirname, '../../network-config.json');
    
    this.ensureDirectories();
    this.config = this.loadConfig();
  }

  ensureDirectories() {
    const dirs = [this.configDir, this.keystoreDir, this.cacheDir, this.logsDir];
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  loadConfig() {
    // Default configuration
    const defaults = {
      network: 'testnet',
      endpoint: 'http://localhost:8545',
      wsEndpoint: 'ws://localhost:8546',
      outputFormat: 'human',
      keystore: this.keystoreDir,
      defaultIdentity: null,
      networks: {
        testnet: {
          endpoint: 'http://localhost:8545',
          wsEndpoint: 'ws://localhost:8546',
          chainId: 1337
        },
        mainnet: {
          endpoint: 'https://api.resonnet.io',
          wsEndpoint: 'wss://api.resonnet.io',
          chainId: 1
        }
      }
    };

    // Load existing config if it exists
    if (fs.existsSync(this.configFile)) {
      try {
        const userConfig = JSON.parse(fs.readFileSync(this.configFile, 'utf8'));
        return { ...defaults, ...userConfig };
      } catch (error) {
        console.error('Error loading config:', error.message);
        return defaults;
      }
    }

    // Save default config
    this.saveConfig(defaults);
    return defaults;
  }

  saveConfig(config = this.config) {
    try {
      fs.writeFileSync(this.configFile, JSON.stringify(config, null, 2));
      this.config = config;
    } catch (error) {
      console.error('Error saving config:', error.message);
    }
  }

  get(key) {
    const keys = key.split('.');
    let value = this.config;
    for (const k of keys) {
      value = value[k];
      if (value === undefined) return null;
    }
    return value;
  }

  set(key, value) {
    const keys = key.split('.');
    let obj = this.config;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    this.saveConfig();
  }

  list() {
    return this.config;
  }

  reset() {
    if (fs.existsSync(this.configFile)) {
      fs.unlinkSync(this.configFile);
    }
    this.config = this.loadConfig();
  }

  getNetworkConfig() {
    try {
      return JSON.parse(fs.readFileSync(this.networkConfigPath, 'utf8'));
    } catch (error) {
      console.error('Error loading network config:', error.message);
      return null;
    }
  }

  getCurrentNetwork() {
    const networkName = this.get('network');
    return this.get(`networks.${networkName}`);
  }

  getEndpoint() {
    const network = this.getCurrentNetwork();
    return network ? network.endpoint : this.get('endpoint');
  }

  getWsEndpoint() {
    const network = this.getCurrentNetwork();
    return network ? network.wsEndpoint : this.get('wsEndpoint');
  }
}

// Export singleton instance
export const config = new ConfigManager();