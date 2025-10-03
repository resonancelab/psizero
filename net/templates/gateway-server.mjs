#!/usr/bin/env node

/**
 * ResonNet Gateway Server
 * Provides API gateway and proxy services for ResonNet nodes
 */

import http from 'http';
import { URL } from 'url';
import { WebSocketServer } from 'ws';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
const configPath = args.includes('--config') 
  ? args[args.indexOf('--config') + 1] 
  : path.join(__dirname, 'config', 'gateway.json');
const port = args.includes('--port') 
  ? parseInt(args[args.indexOf('--port') + 1]) 
  : 3000;

// Load configuration
let config = {
  port: port,
  upstreams: {
    rpc: 'http://localhost:8545',
    ws: 'ws://localhost:8546'
  },
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  }
};

// Override with config file if it exists
if (fs.existsSync(configPath)) {
  try {
    const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    config = { ...config, ...fileConfig };
  } catch (error) {
    console.error('Error loading config file:', error.message);
  }
}

// Metrics tracking
const metrics = {
  requests: {
    total: 0,
    rpc: 0,
    api: 0,
    errors: 0
  },
  uptime: Date.now()
};

// Upstream health status
const upstreamHealth = {
  rpc: 'unknown',
  ws: 'unknown',
  lastCheck: null
};

// CORS headers
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', config.cors.origin);
  res.setHeader('Access-Control-Allow-Methods', config.cors.methods.join(', '));
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

// Proxy request to RPC endpoint
async function proxyRpcRequest(req, res) {
  metrics.requests.total++;
  metrics.requests.rpc++;
  
  try {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const response = await fetch(config.upstreams.rpc, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: body
        });
        
        const data = await response.text();
        res.writeHead(response.status, {
          'Content-Type': 'application/json'
        });
        res.end(data);
      } catch (error) {
        metrics.requests.errors++;
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: 'Bad Gateway',
          message: 'Failed to connect to RPC endpoint'
        }));
      }
    });
  } catch (error) {
    metrics.requests.errors++;
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      error: 'Internal Server Error',
      message: error.message
    }));
  }
}

// Handle API requests
async function handleApiRequest(req, res, pathname) {
  metrics.requests.total++;
  metrics.requests.api++;
  
  try {
    // Parse API path
    const parts = pathname.split('/').filter(p => p);
    
    if (parts.length < 2) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: 'Not Found',
        message: 'Invalid API endpoint'
      }));
      return;
    }
    
    const [api, resource, ...params] = parts;
    
    // Route API requests
    switch (resource) {
      case 'network':
        if (params[0] === 'status') {
          const response = await fetch(config.upstreams.rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'resonnet_networkStatus',
              params: [],
              id: 1
            })
          });
          const data = await response.json();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data.result || data));
        }
        break;
        
      case 'node':
        if (params[0] === 'info') {
          const response = await fetch(config.upstreams.rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'resonnet_nodeInfo',
              params: [],
              id: 1
            })
          });
          const data = await response.json();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data.result || data));
        }
        break;
        
      case 'identity':
        if (params[0]) {
          const response = await fetch(config.upstreams.rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'resonnet_getIdentity',
              params: [params[0]],
              id: 1
            })
          });
          const data = await response.json();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data.result || data));
        }
        break;
        
      case 'domain':
        if (params[0]) {
          const response = await fetch(config.upstreams.rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'resonnet_resolveDomain',
              params: [params[0]],
              id: 1
            })
          });
          const data = await response.json();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data.result || data));
        }
        break;
        
      default:
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: 'Not Found',
          message: `Unknown resource: ${resource}`
        }));
    }
  } catch (error) {
    metrics.requests.errors++;
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      error: 'Internal Server Error',
      message: error.message
    }));
  }
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const pathname = url.pathname;
  
  // Set CORS headers
  setCorsHeaders(res);
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // Log request
  console.log(`[${new Date().toISOString()}] ${req.method} ${pathname}`);
  
  // Route requests
  switch (pathname) {
    case '/health':
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        status: 'healthy',
        uptime: Date.now() - metrics.uptime,
        timestamp: new Date().toISOString(),
        upstreams: upstreamHealth
      }));
      break;
      
    case '/info':
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        name: 'ResonNet Gateway',
        version: '1.0.0',
        endpoints: {
          rpc: '/rpc',
          ws: '/ws',
          api: '/api/*',
          health: '/health',
          metrics: '/metrics'
        },
        upstreams: config.upstreams
      }));
      break;
      
    case '/metrics':
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        ...metrics,
        uptime: Date.now() - metrics.uptime,
        timestamp: new Date().toISOString()
      }));
      break;
      
    case '/rpc':
      await proxyRpcRequest(req, res);
      break;
      
    default:
      if (pathname.startsWith('/api/')) {
        await handleApiRequest(req, res, pathname);
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: 'Not Found',
          message: `Endpoint ${pathname} not found`
        }));
      }
  }
});

// WebSocket proxy
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws, req) => {
  console.log(`[${new Date().toISOString()}] WebSocket connection from ${req.socket.remoteAddress}`);
  
  // Import WebSocket dynamically
  import('ws').then(({ default: WebSocket }) => {
    const upstream = new WebSocket(config.upstreams.ws);
    
    // Proxy messages
    ws.on('message', (data) => {
      if (upstream.readyState === WebSocket.OPEN) {
        upstream.send(data);
      }
    });
    
    upstream.on('message', (data) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    });
    
    // Handle errors
    ws.on('error', (error) => {
      console.error('Client WebSocket error:', error);
      upstream.close();
    });
    
    upstream.on('error', (error) => {
      console.error('Upstream WebSocket error:', error);
      ws.close();
    });
    
    // Handle close
    ws.on('close', () => {
      upstream.close();
    });
    
    upstream.on('close', () => {
      ws.close();
    });
  }).catch(error => {
    console.error('Failed to create upstream WebSocket:', error);
    ws.close();
  });
});

// Health check function
async function checkUpstreamHealth() {
  // Check RPC endpoint
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(config.upstreams.rpc, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'resonnet_ping',
        params: [],
        id: 1
      }),
      signal: controller.signal
    });
    
    clearTimeout(timeout);
    upstreamHealth.rpc = response.ok ? 'healthy' : 'unhealthy';
  } catch (error) {
    upstreamHealth.rpc = 'unreachable';
  }
  
  // Check WebSocket endpoint
  try {
    const WebSocket = (await import('ws')).default;
    const ws = new WebSocket(config.upstreams.ws);
    
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        ws.close();
        reject(new Error('Connection timeout'));
      }, 5000);
      
      ws.on('open', () => {
        clearTimeout(timeout);
        ws.close();
        resolve();
      });
      
      ws.on('error', reject);
    });
    
    upstreamHealth.ws = 'healthy';
  } catch (error) {
    upstreamHealth.ws = 'unreachable';
  }
  
  upstreamHealth.lastCheck = new Date().toISOString();
}

// Start health check interval
setInterval(checkUpstreamHealth, 30000);
checkUpstreamHealth(); // Initial check

// Start server
server.listen(config.port, () => {
  console.log(`ResonNet Gateway Server running on port ${config.port}`);
  console.log(`Configuration loaded from: ${configPath}`);
  console.log(`Upstreams:`, config.upstreams);
  console.log(`\nEndpoints:`);
  console.log(`  Health: http://localhost:${config.port}/health`);
  console.log(`  Info: http://localhost:${config.port}/info`);
  console.log(`  Metrics: http://localhost:${config.port}/metrics`);
  console.log(`  RPC Proxy: http://localhost:${config.port}/rpc`);
  console.log(`  API: http://localhost:${config.port}/api/*`);
  console.log(`  WebSocket: ws://localhost:${config.port}/ws`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Gateway server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Gateway server closed');
    process.exit(0);
  });
});