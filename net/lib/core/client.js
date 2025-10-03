import Keystore from './keystore.js';
import path from 'path';
import os from 'os';
import fetch from 'node-fetch';
import { ConfigManager } from './config.js';

/**
 * ResonNet Client for CLI operations
 * Provides methods for interacting with ResonNet nodes via JSON-RPC
 */
export class ResonNetClient {
  constructor(endpoint = null, options = {}) {
    // Use ConfigManager to get endpoints if not provided
    const configManager = new ConfigManager();
    const config = configManager.config;
    const network = options.network || config.network;
    const networkConfig = config.networks[network] || config.networks.testnet;
    
    this.endpoint = endpoint || networkConfig.endpoint;
    this.wsEndpoint = options.wsEndpoint || networkConfig.wsEndpoint;
    this.timeout = options.timeout || 30000;
    this.requestId = 0;
    
    // Initialize keystore
    const keystorePath = path.join(os.homedir(), '.resonnet', 'keystore');
    this.keystore = new Keystore(keystorePath);
  }

  /**
   * Make a JSON-RPC request
   * @param {string} method - The RPC method to call
   * @param {Array} params - The parameters for the method
   * @returns {Promise<any>} The result of the RPC call
   */
  async request(method, params = []) {
    const body = {
      jsonrpc: '2.0',
      method,
      params,
      id: ++this.requestId
    };

    // Record start time for latency measurement
    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = /** @type {{ result?: any; error?: { message: string } }} */ (await response.json());
      
      if (data.error) {
        throw new Error(data.error.message || 'RPC error');
      }

      // Calculate latency
      const latency = Date.now() - startTime;

      // Store last latency for status requests
      this.lastLatency = latency;

      return data.result;
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Node is not running or not accessible');
      }
      throw error;
    }
  }

  /**
   * Make a JSON-RPC request with latency measurement
   * @param {string} method - The RPC method to call
   * @param {Array} params - The parameters for the method
   * @returns {Promise<{result: any, latency: number}>} The result and latency
   */
  async requestWithLatency(method, params = []) {
    const startTime = Date.now();
    const result = await this.request(method, params);
    const latency = Date.now() - startTime;
    
    return { result, latency };
  }

  // Network methods
  async getStatus() {
    const { result, latency } = await this.requestWithLatency('net_status');
    return {
      ...result,
      latency
    };
  }

  async ping() {
    const startTime = Date.now();
    try {
      await this.request('net_ping');
      return Date.now() - startTime;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Measure network latency to the node
   * @returns {Promise<number>} Latency in milliseconds
   */
  async measureLatency() {
    const measurements = [];
    const numPings = 3;
    
    for (let i = 0; i < numPings; i++) {
      try {
        const latency = await this.ping();
        measurements.push(latency);
      } catch (error) {
        // If ping fails, we can't measure latency
        return null;
      }
    }
    
    // Return average latency
    return Math.round(measurements.reduce((a, b) => a + b, 0) / measurements.length);
  }

  async getBlockHeight() {
    return this.request('net_blockHeight');
  }

  async getNetworkInfo() {
    return this.request('net_info');
  }

  async getNetworkStats() {
    return this.request('net_stats');
  }

  async getNetworkStatus() {
    return this.request('net_status');
  }

  // Identity methods
  async createIdentity(type, metadata, parent) {
    return this.request('identity_create', [{ type, metadata, parent }]);
  }

  async getIdentity(did) {
    return this.request('identity_get', [did]);
  }

  async listIdentities(filter = {}) {
    return this.request('identity_list', [filter]);
  }

  async updateIdentity(did, updates) {
    return this.request('identity_update', [did, updates]);
  }

  async getSystemIdentities() {
    return this.request('identity_getSystem');
  }

  // Domain methods
  async createDomain(name, parent, owner, permissions) {
    return this.request('domains_create', [{ name, parent, owner, permissions }]);
  }

  async getDomain(path) {
    return this.request('domains_get', [path]);
  }

  async listDomains(parent) {
    return this.request('domains_list', [parent]);
  }

  async getDomainHierarchy() {
    return this.request('domains_getHierarchy');
  }

  // Validator methods
  async listValidators() {
    return this.request('validators_list');
  }

  async getValidatorInfo(validatorId) {
    return this.request('validators_getInfo', [validatorId]);
  }

  // Quantum methods
  async getQuantumCoherence() {
    return this.request('quantum_getCoherence');
  }

  async getQuantumResonance(did) {
    return this.request('quantum_getResonance', [did]);
  }

  async getQuantumFieldStrength() {
    return this.request('quantum_getFieldStrength');
  }

  // Transaction methods (to be implemented in server)
  async sendTransaction(from, to, amount, data) {
    return this.request('tx_send', [{ from, to, amount, data }]);
  }

  async getTransactionStatus(txHash) {
    return this.request('tx_getStatus', [txHash]);
  }

  async listTransactions(address, limit = 10) {
    return this.request('tx_list', [address, limit]);
  }

  // Sync methods (to be implemented in server)
  async getSyncStatus() {
    return this.request('sync_getStatus');
  }

  async forceSyncFrom(blockNumber) {
    return this.request('sync_force', [blockNumber]);
  }

  // Node-specific methods
  async getNodeStats() {
    return this.request('node_getStats');
  }

  async getPeerCount() {
    return this.request('net_peerCount');
  }

  async getNodeHealth() {
    return this.request('node_getHealth');
  }

  async getSystemMetrics() {
    return this.request('node_getSystemMetrics');
  }

  // Key management methods (local operations)
  async generateKeyPair() {
    return await this.keystore.generateKeyPair();
  }

  async saveKeyPair(did, keyPair, password) {
    return await this.keystore.saveKeyPair(did, keyPair, password);
  }

  async loadKeyPair(did, password) {
    return await this.keystore.loadKeyPair(did, password);
  }

  async listLocalDIDs() {
    return await this.keystore.listDIDs();
  }

  async deleteKeyPair(did) {
    return await this.keystore.deleteKeyPair(did);
  }

  async exportKeyPair(did, password, exportPassword) {
    return await this.keystore.exportKeyPair(did, password, exportPassword);
  }

  async importKeyPair(exportData, exportPassword, password) {
    return await this.keystore.importKeyPair(exportData, exportPassword, password);
  }

  signData(data, privateKey) {
    return this.keystore.signData(data, privateKey);
  }

  verifySignature(data, signature, publicKey) {
    return this.keystore.verifySignature(data, signature, publicKey);
  }

  // WebSocket subscription methods
  async subscribe(events) {
    // This will be implemented using ws module
    throw new Error('WebSocket subscriptions not yet implemented');
  }
}

// Export a singleton instance for convenience
export const client = new ResonNetClient();