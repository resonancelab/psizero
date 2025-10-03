#!/usr/bin/env node

/**
 * ResonNet Testnet Server
 * Provides JSON-RPC API endpoints for the quantum-inspired network
 */

const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

// Load configuration
const networkConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'network-config.json'), 'utf8'));
const genesis = JSON.parse(fs.readFileSync(path.join(__dirname, 'genesis.json'), 'utf8'));

// Load WebAssembly modules
const quantumField = require('./quantum-field.js');
const validators = require('./validators.js');
const resonnetCore = require('./resonnet-core.js');

// Server state
let blockHeight = 0;
let networkStartTime = new Date();

// Mock data based on genesis configuration
const systemIdentities = [
  { did: "did:resonet:genesis", role: "genesis", publicKey: "0xGENESIS", created: genesis.timestamp },
  { did: "did:resonet:network", role: "network", publicKey: "0xNETWORK", created: genesis.timestamp },
  { did: "did:resonet:treasury", role: "treasury", publicKey: "0xTREASURY", created: genesis.timestamp },
  { did: "did:resonet:governance", role: "governance", publicKey: "0xGOVERNANCE", created: genesis.timestamp },
  { did: "did:resonet:security", role: "security", publicKey: "0xSECURITY", created: genesis.timestamp }
];

const domainHierarchy = {
  root: "resonet",
  system: ["identity", "governance", "treasury", "security"],
  test: ["testnet", "sandbox"],
  user: []
};

// Calculate quantum coherence
function calculateQuantumCoherence() {
  const baseCoherence = 95 + Math.random() * 4; // 95-99%
  return {
    value: parseFloat(baseCoherence.toFixed(1)),
    anchors: 8,
    phaseLock: baseCoherence > 97 ? "locked" : "syncing",
    resonanceField: {
      alpha: 90 + Math.random() * 10,
      beta: 90 + Math.random() * 10,
      gamma: 90 + Math.random() * 10,
      delta: 90 + Math.random() * 10,
      epsilon: 90 + Math.random() * 10,
      zeta: 90 + Math.random() * 10,
      eta: 90 + Math.random() * 10,
      theta: 90 + Math.random() * 10
    }
  };
}

// Get validator constellation
function getValidatorConstellation() {
  return {
    primary: networkConfig.validators.primary.map(v => ({
      ...v,
      status: "active",
      uptime: 99.5 + Math.random() * 0.5,
      lastSeen: new Date().toISOString()
    })),
    secondary: networkConfig.validators.secondary.map(v => ({
      ...v,
      status: "active",
      uptime: 99 + Math.random() * 1,
      lastSeen: new Date().toISOString()
    })),
    observers: networkConfig.validators.observer.map(v => ({
      ...v,
      status: "active",
      uptime: 98 + Math.random() * 2,
      lastSeen: new Date().toISOString()
    }))
  };
}

// JSON-RPC method handlers
const methods = {
  // Network methods
  net_status: () => ({
    name: networkConfig.network.name,
    chainId: networkConfig.network.chainId.toString(),
    version: networkConfig.network.version,
    blockHeight: blockHeight,
    timestamp: new Date().toISOString()
  }),

  net_blockHeight: () => blockHeight,

  net_ping: () => "pong",

  // Quantum field methods
  quantum_getCoherence: () => calculateQuantumCoherence(),

  quantum_getResonance: (params) => {
    const did = params[0];
    // Calculate resonance based on DID
    const hash = did.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const primeIndex = hash % 8;
    const anchors = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
    
    return {
      anchor: anchors[primeIndex],
      pattern: `P${primeIndex + 1}`,
      frequency: networkConfig.quantum.primeAnchors[primeIndex].primes[0],
      phase: Math.random() * 360,
      amplitude: 0.8 + Math.random() * 0.2
    };
  },

  quantum_getFieldStrength: () => 0.95 + Math.random() * 0.05,

  // Validator methods
  validators_list: () => getValidatorConstellation(),

  validators_getInfo: (params) => {
    const validatorId = params[0];
    const allValidators = getValidatorConstellation();
    const validator = [...allValidators.primary, ...allValidators.secondary, ...allValidators.observers]
      .find(v => v.id === validatorId);
    return validator || null;
  },

  // Identity methods
  identity_getSystem: () => systemIdentities,

  identity_create: (params) => {
    const { type, metadata, parent } = params[0];
    const id = Math.random().toString(36).substring(7);
    return {
      did: `did:resonet:${type}:${id}`,
      type,
      publicKey: `0x${id.toUpperCase()}`,
      metadata,
      created: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };
  },

  identity_get: (params) => {
    const did = params[0];
    // Check if it's a system identity
    const systemId = systemIdentities.find(id => id.did === did);
    if (systemId) {
      return {
        ...systemId,
        type: 'system',
        metadata: { role: systemId.role },
        lastModified: systemId.created
      };
    }
    // Return mock user identity
    return {
      did,
      type: 'self-sovereign',
      publicKey: `0x${did.split(':').pop().toUpperCase()}`,
      metadata: { name: 'User' },
      created: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };
  },

  identity_list: (params) => {
    const filter = params[0] || {};
    let identities = [...systemIdentities];
    
    if (filter.type === 'system') {
      return identities.map(id => ({
        ...id,
        type: 'system',
        metadata: { role: id.role },
        lastModified: id.created
      }));
    }
    
    // Return empty array for user identities for now
    return [];
  },

  identity_update: (params) => {
    const [did, updates] = params;
    return {
      did,
      ...updates,
      lastModified: new Date().toISOString()
    };
  },

  // Domain methods
  domains_getHierarchy: () => domainHierarchy,

  domains_create: (params) => {
    const { name, parent, owner, permissions } = params[0];
    const fullPath = parent === 'resonet' ? `${parent}.${name}` : `${parent}.${name}`;
    
    // Add to user domains
    domainHierarchy.user.push(fullPath);
    
    return {
      name,
      fullPath,
      parent,
      owner,
      permissions: permissions || {
        read: ['public'],
        write: [owner],
        admin: [owner]
      },
      children: [],
      created: new Date().toISOString()
    };
  },

  domains_get: (params) => {
    const path = params[0];
    const parts = path.split('.');
    const name = parts[parts.length - 1];
    const parent = parts.slice(0, -1).join('.') || null;
    
    return {
      name,
      fullPath: path,
      parent,
      owner: 'did:resonet:system:root',
      permissions: {
        read: ['public'],
        write: ['did:resonet:system:root'],
        admin: ['did:resonet:system:root']
      },
      children: [],
      created: genesis.timestamp
    };
  },

  domains_list: (params) => {
    const parent = params[0];
    if (!parent || parent === 'resonet') {
      return [...domainHierarchy.system, ...domainHierarchy.test, ...domainHierarchy.user]
        .map(name => ({
          name,
          fullPath: `resonet.${name}`,
          parent: 'resonet',
          owner: 'did:resonet:system:root',
          permissions: {
            read: ['public'],
            write: ['did:resonet:system:root'],
            admin: ['did:resonet:system:root']
          },
          children: [],
          created: genesis.timestamp
        }));
    }
    return [];
  }
};

// Create HTTP server for JSON-RPC
const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const request = JSON.parse(body);
        const { method, params, id } = request;
        
        console.log(`[RPC] ${method}`, params || []);
        
        if (methods[method]) {
          const result = methods[method](params);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            jsonrpc: '2.0',
            result,
            id
          }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            jsonrpc: '2.0',
            error: {
              code: -32601,
              message: 'Method not found'
            },
            id
          }));
        }
      } catch (error) {
        console.error('[RPC Error]', error);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          jsonrpc: '2.0',
          error: {
            code: -32700,
            message: 'Parse error'
          },
          id: null
        }));
      }
    });
  } else {
    res.writeHead(405);
    res.end('Method not allowed');
  }
});

// Create WebSocket server
const wss = new WebSocket.Server({ port: 8546 });

wss.on('connection', (ws) => {
  console.log('[WebSocket] Client connected');
  
  ws.on('message', (message) => {
    try {
      const request = JSON.parse(message);
      console.log('[WebSocket]', request.method, request.params);
      
      if (request.method === 'subscribe') {
        // Send initial subscription confirmation
        ws.send(JSON.stringify({
          jsonrpc: '2.0',
          result: true,
          id: request.id
        }));
        
        // Start sending updates
        const interval = setInterval(() => {
          // Send block updates
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            method: 'newBlock',
            params: {
              height: ++blockHeight,
              timestamp: new Date().toISOString()
            }
          }));
          
          // Send quantum updates
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            method: 'quantumUpdate',
            params: calculateQuantumCoherence()
          }));
        }, 5000);
        
        ws.on('close', () => {
          clearInterval(interval);
        });
      }
    } catch (error) {
      console.error('[WebSocket Error]', error);
    }
  });
  
  ws.on('close', () => {
    console.log('[WebSocket] Client disconnected');
  });
});

// Start servers
const PORT = 8545;
server.listen(PORT, () => {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║              ResonNet Testnet Server Started                 ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`JSON-RPC endpoint: http://localhost:${PORT}`);
  console.log(`WebSocket endpoint: ws://localhost:8546`);
  console.log('');
  console.log('Network:', networkConfig.network.name);
  console.log('Chain ID:', networkConfig.network.chainId);
  console.log('Version:', networkConfig.network.version);
  console.log('');
  console.log('Press Ctrl+C to stop the server');
});

// Simulate block production
setInterval(() => {
  blockHeight++;
}, 10000); // New block every 10 seconds