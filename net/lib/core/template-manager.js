import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { ConfigManager } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class TemplateManager {
  constructor() {
    this.templatesDir = path.join(__dirname, '../../templates');
  }

  async getTemplate(templateName) {
    const templatePath = path.join(this.templatesDir, `${templateName}.json`);
    
    if (!await fs.pathExists(templatePath)) {
      // Return built-in template if file doesn't exist
      return this.getBuiltInTemplate(templateName);
    }
    
    return await fs.readJson(templatePath);
  }

  getBuiltInTemplate(templateName) {
    switch (templateName) {
      case 'testnet':
        return this.getTestnetTemplate();
      case 'mainnet':
        return this.getMainnetTemplate();
      case 'development':
        return this.getDevelopmentTemplate();
      case 'single-node':
        return this.getSingleNodeTemplate();
      default:
        throw new Error(`Unknown template: ${templateName}`);
    }
  }

  getEndpoints(networkType = 'testnet') {
    try {
      const configManager = new ConfigManager();
      const config = configManager.config;
      const networkConfig = config.networks[networkType] || config.networks.testnet;
      
      return {
        rpc: networkConfig.endpoint,
        ws: networkConfig.wsEndpoint,
        api: 'http://localhost:3000'
      };
    } catch (error) {
      // Fallback endpoints
      return {
        rpc: 'http://localhost:8545',
        ws: 'ws://localhost:8546',
        api: 'http://localhost:3000'
      };
    }
  }

  getTestnetTemplate() {
    return {
      network: {
        name: 'resonnet-testnet',
        type: 'testnet',
        chainId: 7357,
        version: '1.0.0'
      },
      quantum: {
        primeAnchors: [
          { name: 'Alpha', primes: [2, 3, 5] },
          { name: 'Beta', primes: [3, 5, 7] },
          { name: 'Gamma', primes: [5, 7, 11] },
          { name: 'Delta', primes: [7, 11, 13] },
          { name: 'Epsilon', primes: [11, 13, 17] },
          { name: 'Zeta', primes: [13, 17, 19] },
          { name: 'Eta', primes: [17, 19, 23] },
          { name: 'Theta', primes: [19, 23, 29] }
        ],
        coherenceThreshold: 0.85
      },
      validators: {
        primary: [
          { id: 'V1', stake: 100000, port: 8551 },
          { id: 'V2', stake: 100000, port: 8552 },
          { id: 'V3', stake: 100000, port: 8553 }
        ],
        secondary: [
          { id: 'S1', stake: 50000, port: 8554 },
          { id: 'S2', stake: 50000, port: 8555 }
        ],
        observer: [
          { id: 'O1', stake: 10000, port: 8556 },
          { id: 'O2', stake: 10000, port: 8557 }
        ]
      },
      synchronization: {
        method: 'prime-phase-lock',
        frequencies: {
          '2': 2.0, '3': 3.0, '5': 5.0, '7': 7.0,
          '11': 11.0, '13': 13.0, '17': 17.0, '19': 19.0
        },
        ntpServer: 'pool.ntp.org',
        syncInterval: 1000
      },
      services: [
        {
          name: 'resonnet-server',
          type: 'resonnet-server',
          port: 8545,
          enabled: true
        },
        {
          name: 'websocket-server',
          type: 'websocket',
          port: 8546,
          enabled: true
        },
        {
          name: 'api-gateway',
          type: 'gateway',
          port: 3000,
          enabled: true
        }
      ],
      nodes: [
        {
          name: 'validator-1',
          type: 'validator',
          id: 'V1',
          port: 8551,
          dataDir: 'data/validator-1'
        },
        {
          name: 'validator-2',
          type: 'validator',
          id: 'V2',
          port: 8552,
          dataDir: 'data/validator-2'
        },
        {
          name: 'validator-3',
          type: 'validator',
          id: 'V3',
          port: 8553,
          dataDir: 'data/validator-3'
        }
      ],
      endpoints: this.getEndpoints('testnet')
    };
  }

  getMainnetTemplate() {
    return {
      network: {
        name: 'resonnet-mainnet',
        type: 'mainnet',
        chainId: 1357,
        version: '1.0.0'
      },
      quantum: {
        primeAnchors: [
          { name: 'Alpha', primes: [2, 3, 5] },
          { name: 'Beta', primes: [3, 5, 7] },
          { name: 'Gamma', primes: [5, 7, 11] },
          { name: 'Delta', primes: [7, 11, 13] },
          { name: 'Epsilon', primes: [11, 13, 17] },
          { name: 'Zeta', primes: [13, 17, 19] },
          { name: 'Eta', primes: [17, 19, 23] },
          { name: 'Theta', primes: [19, 23, 29] },
          { name: 'Iota', primes: [23, 29, 31] },
          { name: 'Kappa', primes: [29, 31, 37] }
        ],
        coherenceThreshold: 0.95
      },
      validators: {
        primary: [
          { id: 'V1', stake: 1000000, port: 8551 },
          { id: 'V2', stake: 1000000, port: 8552 },
          { id: 'V3', stake: 1000000, port: 8553 },
          { id: 'V4', stake: 1000000, port: 8554 },
          { id: 'V5', stake: 1000000, port: 8555 }
        ],
        secondary: [
          { id: 'S1', stake: 500000, port: 8556 },
          { id: 'S2', stake: 500000, port: 8557 },
          { id: 'S3', stake: 500000, port: 8558 }
        ],
        observer: [
          { id: 'O1', stake: 100000, port: 8559 },
          { id: 'O2', stake: 100000, port: 8560 },
          { id: 'O3', stake: 100000, port: 8561 }
        ]
      },
      synchronization: {
        method: 'prime-phase-lock',
        frequencies: {
          '2': 2.0, '3': 3.0, '5': 5.0, '7': 7.0, '11': 11.0,
          '13': 13.0, '17': 17.0, '19': 19.0, '23': 23.0, '29': 29.0
        },
        ntpServer: 'time.nist.gov',
        syncInterval: 500
      },
      services: [
        {
          name: 'resonnet-server',
          type: 'resonnet-server',
          port: 8545,
          enabled: true
        },
        {
          name: 'websocket-server',
          type: 'websocket',
          port: 8546,
          enabled: true
        },
        {
          name: 'api-gateway',
          type: 'gateway',
          port: 3000,
          enabled: true
        },
        {
          name: 'metrics-server',
          type: 'metrics',
          port: 9090,
          enabled: true
        }
      ],
      endpoints: {
        ...this.getEndpoints('mainnet'),
        metrics: 'http://localhost:9090'
      }
    };
  }

  getDevelopmentTemplate() {
    return {
      network: {
        name: 'resonnet-dev',
        type: 'development',
        chainId: 1337,
        version: '1.0.0-dev'
      },
      quantum: {
        primeAnchors: [
          { name: 'Alpha', primes: [2, 3, 5] },
          { name: 'Beta', primes: [3, 5, 7] },
          { name: 'Gamma', primes: [5, 7, 11] }
        ],
        coherenceThreshold: 0.7
      },
      validators: {
        primary: [
          { id: 'V1', stake: 10000, port: 8551 }
        ],
        secondary: [],
        observer: [
          { id: 'O1', stake: 1000, port: 8552 }
        ]
      },
      synchronization: {
        method: 'prime-phase-lock',
        frequencies: {
          '2': 2.0, '3': 3.0, '5': 5.0, '7': 7.0
        },
        ntpServer: 'pool.ntp.org',
        syncInterval: 2000
      },
      services: [
        {
          name: 'resonnet-server',
          type: 'resonnet-server',
          port: 8545,
          enabled: true
        },
        {
          name: 'api-gateway',
          type: 'gateway',
          port: 3000,
          enabled: true
        }
      ],
      nodes: [
        {
          name: 'validator-1',
          type: 'validator',
          id: 'V1',
          port: 8551,
          dataDir: 'data/validator-1'
        }
      ],
      endpoints: this.getEndpoints('development'),
      development: {
        autoMine: true,
        miningInterval: 1000,
        logLevel: 'debug'
      }
    };
  }

  getSingleNodeTemplate() {
    return {
      network: {
        name: 'resonnet-single',
        type: 'single-node',
        chainId: 1338,
        version: '1.0.0'
      },
      quantum: {
        primeAnchors: [
          { name: 'Alpha', primes: [2, 3, 5] }
        ],
        coherenceThreshold: 0.8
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
        frequencies: {
          '2': 2.0, '3': 3.0, '5': 5.0
        },
        ntpServer: 'pool.ntp.org',
        syncInterval: 1000
      },
      services: [
        {
          name: 'resonnet-server',
          type: 'resonnet-server',
          port: 8545,
          enabled: true
        }
      ],
      nodes: [
        {
          name: 'validator-1',
          type: 'validator',
          id: 'V1',
          port: 8551,
          dataDir: 'data/validator-1'
        }
      ],
      endpoints: this.getEndpoints('minimal')
    };
  }

  async generateComposeConfig(config) {
    // Generate docker-compose equivalent configuration
    const composeConfig = {
      version: '3.8',
      services: {},
      networks: {
        resonnet: {
          driver: 'bridge'
        }
      },
      volumes: {}
    };

    // Add services
    if (config.services) {
      for (const service of config.services) {
        if (service.enabled) {
          composeConfig.services[service.name] = this.generateServiceConfig(service, config);
        }
      }
    }

    // Add nodes
    if (config.nodes) {
      for (const node of config.nodes) {
        composeConfig.services[node.name] = this.generateNodeConfig(node, config);
        
        // Add volume for node data
        composeConfig.volumes[`${node.name}-data`] = {};
      }
    }

    return composeConfig;
  }

  generateServiceConfig(service, networkConfig) {
    const baseConfig = {
      networks: ['resonnet'],
      restart: 'unless-stopped',
      environment: {
        NODE_ENV: networkConfig.network.type === 'development' ? 'development' : 'production',
        NETWORK_NAME: networkConfig.network.name,
        CHAIN_ID: networkConfig.network.chainId.toString()
      }
    };

    switch (service.type) {
      case 'resonnet-server':
        return {
          ...baseConfig,
          image: 'resonnet/server:latest',
          ports: [`${service.port}:8545`],
          volumes: [
            './config:/app/config:ro',
            './data:/app/data'
          ],
          command: ['--config', '/app/config/network.json']
        };

      case 'gateway':
        return {
          ...baseConfig,
          image: 'resonnet/gateway:latest',
          ports: [`${service.port}:3000`],
          volumes: [
            './config:/app/config:ro'
          ],
          depends_on: ['resonnet-server']
        };

      case 'websocket':
        return {
          ...baseConfig,
          image: 'resonnet/websocket:latest',
          ports: [`${service.port}:8546`],
          depends_on: ['resonnet-server']
        };

      case 'metrics':
        return {
          ...baseConfig,
          image: 'resonnet/metrics:latest',
          ports: [`${service.port}:9090`],
          volumes: [
            './metrics:/app/metrics'
          ]
        };

      default:
        throw new Error(`Unknown service type: ${service.type}`);
    }
  }

  generateNodeConfig(node, networkConfig) {
    return {
      image: 'resonnet/node:latest',
      networks: ['resonnet'],
      restart: 'unless-stopped',
      ports: [`${node.port}:${node.port}`],
      volumes: [
        `${node.name}-data:/app/data`,
        './config:/app/config:ro',
        './keys:/app/keys:ro'
      ],
      environment: {
        NODE_TYPE: node.type,
        NODE_ID: node.id,
        NODE_PORT: node.port.toString(),
        DATA_DIR: '/app/data',
        NETWORK_NAME: networkConfig.network.name,
        CHAIN_ID: networkConfig.network.chainId.toString()
      },
      command: [
        '--type', node.type,
        '--id', node.id,
        '--port', node.port.toString(),
        '--config', '/app/config/network.json'
      ]
    };
  }

  async listTemplates() {
    const templates = ['testnet', 'mainnet', 'development', 'single-node'];
    
    // Add custom templates from templates directory
    if (await fs.pathExists(this.templatesDir)) {
      const files = await fs.readdir(this.templatesDir);
      const customTemplates = files
        .filter(f => f.endsWith('.json'))
        .map(f => path.basename(f, '.json'))
        .filter(name => !templates.includes(name));
      
      templates.push(...customTemplates);
    }
    
    return templates;
  }

  async saveTemplate(name, template) {
    await fs.ensureDir(this.templatesDir);
    const templatePath = path.join(this.templatesDir, `${name}.json`);
    await fs.writeJson(templatePath, template, { spaces: 2 });
  }

  async deleteTemplate(name) {
    const templatePath = path.join(this.templatesDir, `${name}.json`);
    if (await fs.pathExists(templatePath)) {
      await fs.remove(templatePath);
    }
  }
}