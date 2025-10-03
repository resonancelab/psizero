import WebSocket from 'ws';
import { EventEmitter } from 'events';
import chalk from 'chalk';
import { config } from './config.js';

/**
 * WebSocket client for real-time ResonNet events
 * Provides subscription management and event streaming
 */
export class ResonNetWebSocketClient extends EventEmitter {
  constructor(endpoint = null) {
    super();
    this.endpoint = endpoint || config.getWsEndpoint();
    this.ws = null;
    this.subscriptions = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.isConnecting = false;
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnecting || this.isConnected) {
      return;
    }

    this.isConnecting = true;
    
    try {
      this.ws = new WebSocket(this.endpoint);
      
      this.ws.on('open', () => {
        this.isConnecting = false;
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.emit('connected');
        
        // Resubscribe to existing subscriptions
        for (const [id, subscription] of this.subscriptions) {
          this.sendSubscription(subscription);
        }
      });

      this.ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(message);
        } catch (error) {
          this.emit('error', new Error(`Failed to parse message: ${error.message}`));
        }
      });

      this.ws.on('close', (code, reason) => {
        this.isConnected = false;
        this.isConnecting = false;
        this.emit('disconnected', { code, reason: reason.toString() });
        
        if (code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      });

      this.ws.on('error', (error) => {
        this.isConnecting = false;
        this.emit('error', error);
      });

    } catch (error) {
      this.isConnecting = false;
      throw error;
    }
  }

  scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect().catch(error => {
          this.emit('error', error);
        });
      }
    }, delay);
  }

  sendSubscription(subscription) {
    if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        jsonrpc: '2.0',
        method: 'subscribe',
        params: subscription,
        id: subscription.id
      }));
    }
  }

  handleMessage(message) {
    if (message.method === 'subscription') {
      // Handle subscription notification
      const { subscription, result } = message.params;
      this.emit('subscription', { subscription, data: result });
    } else if (message.id && this.subscriptions.has(message.id)) {
      // Handle subscription response
      if (message.error) {
        this.emit('subscriptionError', { id: message.id, error: message.error });
      } else {
        this.emit('subscriptionSuccess', { id: message.id, result: message.result });
      }
    } else {
      // Handle other messages
      this.emit('message', message);
    }
  }

  subscribe(type, params = {}) {
    const id = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const subscription = {
      id,
      type,
      params
    };

    this.subscriptions.set(id, subscription);
    
    if (this.isConnected) {
      this.sendSubscription(subscription);
    }

    return id;
  }

  unsubscribe(id) {
    if (this.subscriptions.has(id)) {
      this.subscriptions.delete(id);
      
      if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          jsonrpc: '2.0',
          method: 'unsubscribe',
          params: { id },
          id: `unsub_${id}`
        }));
      }
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    this.subscriptions.clear();
    this.isConnected = false;
    this.isConnecting = false;
  }

  // Convenience methods for common subscriptions
  subscribeToBlocks() {
    return this.subscribe('newBlocks');
  }

  subscribeToTransactions() {
    return this.subscribe('newTransactions');
  }

  subscribeToQuantumCoherence() {
    return this.subscribe('quantumCoherence');
  }

  subscribeToValidatorUpdates() {
    return this.subscribe('validatorUpdates');
  }

  subscribeToDomainChanges(domain = null) {
    return this.subscribe('domainChanges', { domain });
  }

  subscribeToIdentityEvents(did = null) {
    return this.subscribe('identityEvents', { did });
  }
}

/**
 * Utility class for managing watch commands
 */
export class WatchManager {
  constructor() {
    this.client = null;
    this.activeWatches = new Map();
    this.isRunning = false;
  }

  async start(endpoint = null) {
    if (this.isRunning) return;

    this.client = new ResonNetWebSocketClient(endpoint);
    this.isRunning = true;

    // Set up event handlers
    this.client.on('connected', () => {
      console.log(chalk.green('✓ Connected to ResonNet WebSocket'));
    });

    this.client.on('disconnected', ({ code, reason }) => {
      console.log(chalk.yellow(`⚠ Disconnected from WebSocket (${code}): ${reason}`));
    });

    this.client.on('error', (error) => {
      console.error(chalk.red('✗ WebSocket error:'), error.message);
    });

    this.client.on('subscription', ({ subscription, data }) => {
      const watch = this.activeWatches.get(subscription);
      if (watch && watch.handler) {
        watch.handler(data);
      }
    });

    await this.client.connect();
  }

  addWatch(type, handler, params = {}) {
    if (!this.client) {
      throw new Error('WatchManager not started');
    }

    const subscriptionId = this.client.subscribe(type, params);
    this.activeWatches.set(subscriptionId, { type, handler, params });
    return subscriptionId;
  }

  removeWatch(subscriptionId) {
    if (this.client) {
      this.client.unsubscribe(subscriptionId);
    }
    this.activeWatches.delete(subscriptionId);
  }

  stop() {
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }
    this.activeWatches.clear();
    this.isRunning = false;
  }

  // Formatted output handlers
  static createBlockHandler() {
    return (block) => {
      console.log(chalk.blue(`📦 Block #${block.number}`), 
                  chalk.gray(`${block.timestamp}`),
                  chalk.green(`${block.transactions.length} txs`));
    };
  }

  static createTransactionHandler() {
    return (tx) => {
      console.log(chalk.cyan(`💸 Transaction ${tx.hash.substring(0, 10)}...`),
                  chalk.gray(`from ${tx.from.substring(0, 8)}...`),
                  chalk.yellow(`${tx.value} RESO`));
    };
  }

  static createQuantumCoherenceHandler() {
    return (coherence) => {
      const color = coherence.value >= 95 ? chalk.green : 
                   coherence.value >= 90 ? chalk.yellow : chalk.red;
      console.log(chalk.blue('🌊 Quantum Coherence:'), 
                  color(`${coherence.value.toFixed(2)}%`),
                  chalk.gray(`anchors: ${coherence.anchors}`));
    };
  }

  static createValidatorHandler() {
    return (validator) => {
      const statusColor = validator.status === 'active' ? chalk.green : 
                         validator.status === 'inactive' ? chalk.yellow : chalk.red;
      console.log(chalk.blue('👥 Validator Update:'),
                  chalk.white(validator.address.substring(0, 12) + '...'),
                  statusColor(validator.status),
                  chalk.cyan(`${validator.stake} RESO`));
    };
  }

  static createDomainHandler() {
    return (domain) => {
      console.log(chalk.blue('🏗️  Domain Change:'),
                  chalk.white(domain.name),
                  chalk.gray(`parent: ${domain.parent || 'root'}`),
                  chalk.green(domain.action));
    };
  }

  static createIdentityHandler() {
    return (identity) => {
      console.log(chalk.blue('👤 Identity Event:'),
                  chalk.white(identity.did.substring(0, 20) + '...'),
                  chalk.green(identity.event),
                  chalk.gray(identity.timestamp));
    };
  }
}

// Export singleton instance
export const watchManager = new WatchManager();