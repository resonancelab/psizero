import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { NetworkManager } from '../core/network-manager.js';
import { ConfigManager } from '../core/config-manager.js';
import { ResonNetClient } from '../core/client.js';
import { ConfigManager as GlobalConfigManager } from '../core/config.js';

// Helper function to get network endpoints from config or options
async function getNetworkEndpoints(options) {
  const globalConfig = new GlobalConfigManager();
  const config = globalConfig.config;
  
  // Check if custom endpoints were provided
  if (options.rpcEndpoint || options.wsEndpoint || options.apiEndpoint) {
    return {
      rpc: options.rpcEndpoint || config.endpoint,
      ws: options.wsEndpoint || config.wsEndpoint,
      api: options.apiEndpoint || 'http://localhost:3000'
    };
  }
  
  // Use network-specific endpoints from config
  const network = options.type || 'testnet';
  const networkConfig = config.networks[network] || config.networks.testnet;
  
  return {
    rpc: networkConfig.endpoint,
    ws: networkConfig.wsEndpoint,
    api: options.apiEndpoint || 'http://localhost:3000'
  };
}

export function createNetworkCommand() {
  const cmd = new Command('network')
    .alias('net')
    .description('Network management commands');

  // Create network configuration
  cmd
    .command('create <name>')
    .description('Create a new network configuration')
    .option('-t, --type <type>', 'Network type (testnet, mainnet, private)', 'testnet')
    .option('--chain-id <id>', 'Chain ID for the network')
    .option('--validators <count>', 'Number of validators', '3')
    .option('--observers <count>', 'Number of observer nodes', '2')
    .option('--quantum-anchors <count>', 'Number of quantum prime anchors', '8')
    .option('--coherence-threshold <value>', 'Quantum coherence threshold', '0.85')
    .option('--rpc-endpoint <url>', 'Custom RPC endpoint URL')
    .option('--ws-endpoint <url>', 'Custom WebSocket endpoint URL')
    .option('--api-endpoint <url>', 'Custom API endpoint URL')
    .action(async (name, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Creating network configuration...').start();
      
      try {
        const networkManager = new NetworkManager();
        const configManager = new ConfigManager();
        
        // Generate network configuration
        const networkConfig = {
          name,
          type: options.type,
          chainId: options.chainId || Math.floor(Math.random() * 10000) + 1000,
          version: '1.0.0',
          created: new Date().toISOString(),
          validators: {
            count: parseInt(options.validators),
            primary: Math.ceil(parseInt(options.validators) * 0.6),
            secondary: Math.floor(parseInt(options.validators) * 0.4)
          },
          observers: {
            count: parseInt(options.observers)
          },
          quantum: {
            primeAnchors: await generatePrimeAnchors(parseInt(options.quantumAnchors)),
            coherenceThreshold: parseFloat(options.coherenceThreshold)
          },
          synchronization: {
            method: 'prime-phase-lock',
            ntpServer: 'pool.ntp.org',
            syncInterval: 1000
          },
          endpoints: await getNetworkEndpoints(options)
        };
        
        // Save network configuration
        const networksDir = path.join(process.cwd(), 'networks');
        await fs.ensureDir(networksDir);
        
        const networkPath = path.join(networksDir, `${name}.json`);
        await fs.writeJson(networkPath, networkConfig, { spaces: 2 });
        
        spinner.succeed(`Network configuration '${name}' created successfully`);
        console.log(chalk.green(`\nNetwork config saved to: ${networkPath}`));
        console.log(chalk.blue('\nNetwork Details:'));
        console.log(`  Name: ${networkConfig.name}`);
        console.log(`  Type: ${networkConfig.type}`);
        console.log(`  Chain ID: ${networkConfig.chainId}`);
        console.log(`  Validators: ${networkConfig.validators.count}`);
        console.log(`  Observers: ${networkConfig.observers.count}`);
        console.log(`  Quantum Anchors: ${networkConfig.quantum.primeAnchors.length}`);
        console.log(`  Coherence Threshold: ${networkConfig.quantum.coherenceThreshold}`);
        
      } catch (error) {
        spinner.fail('Failed to create network configuration');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Join existing network
  cmd
    .command('join <network>')
    .description('Join an existing network')
    .option('-e, --endpoint <url>', 'Network RPC endpoint')
    .option('-k, --key <path>', 'Path to node key file')
    .option('--bootstrap-peers <peers>', 'Comma-separated list of bootstrap peers')
    .action(async (network, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Joining network '${network}'...`).start();
      
      try {
        const networkManager = new NetworkManager();
        
        // Discover network if endpoint provided
        let networkInfo;
        if (options.endpoint) {
          const client = new ResonNetClient(options.endpoint);
          networkInfo = await client.getNetworkInfo();
        } else {
          // Try to load from local networks
          const networkPath = path.join(process.cwd(), 'networks', `${network}.json`);
          if (await fs.pathExists(networkPath)) {
            networkInfo = await fs.readJson(networkPath);
          } else {
            throw new Error(`Network '${network}' not found. Provide --endpoint to discover.`);
          }
        }
        
        // Generate node configuration for joining
        const nodeConfig = await networkManager.generateJoinConfig(networkInfo, {
          keyPath: options.key,
          bootstrapPeers: options.bootstrapPeers?.split(',') || []
        });
        
        // Save join configuration
        const joinConfigPath = path.join(process.cwd(), `join-${network}.json`);
        await fs.writeJson(joinConfigPath, nodeConfig, { spaces: 2 });
        
        spinner.succeed(`Successfully configured to join network '${network}'`);
        console.log(chalk.green(`\nJoin configuration saved to: ${joinConfigPath}`));
        console.log(chalk.blue('\nNext steps:'));
        console.log(`  resonnet init ${network}-node --template join --config ${joinConfigPath}`);
        console.log('  resonnet up');
        
      } catch (error) {
        spinner.fail(`Failed to join network '${network}'`);
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // List available networks
  cmd
    .command('list')
    .alias('ls')
    .description('List available networks')
    .option('--local', 'Show only local network configurations')
    .option('--remote', 'Discover remote networks')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Loading networks...').start();
      
      try {
        const networkManager = new NetworkManager();
        const networks = [];
        
        // Load local networks
        if (!options.remote) {
          const networksDir = path.join(process.cwd(), 'networks');
          if (await fs.pathExists(networksDir)) {
            const files = await fs.readdir(networksDir);
            for (const file of files.filter(f => f.endsWith('.json'))) {
              const networkPath = path.join(networksDir, file);
              const network = await fs.readJson(networkPath);
              networks.push({ ...network, source: 'local' });
            }
          }
        }
        
        // Discover remote networks
        if (!options.local) {
          const remoteNetworks = await networkManager.discoverNetworks();
          networks.push(...remoteNetworks.map(n => ({ ...n, source: 'remote' })));
        }
        
        spinner.succeed('Networks loaded');
        
        if (networks.length === 0) {
          console.log(chalk.yellow('No networks found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue('Available Networks:'));
        networks.forEach((network, index) => {
          const sourceColor = network.source === 'local' ? chalk.green : chalk.cyan;
          console.log(`${index + 1}. ${chalk.bold(network.name)} (${sourceColor(network.source)})`);
          console.log(`   Type: ${network.type}`);
          console.log(`   Chain ID: ${network.chainId}`);
          console.log(`   Validators: ${network.validators?.count || 'N/A'}`);
          if (network.endpoints?.rpc) {
            console.log(`   RPC: ${network.endpoints.rpc}`);
          }
          console.log('');
        });
        
      } catch (error) {
        spinner.fail('Failed to load networks');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Show network information
  cmd
    .command('info [network]')
    .description('Show detailed network information')
    .option('-e, --endpoint <url>', 'Network RPC endpoint')
    .action(async (network, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Loading network information...').start();
      
      try {
        let networkInfo;
        
        if (options.endpoint) {
          // Get info from remote endpoint
          const client = new ResonNetClient(options.endpoint);
          networkInfo = await client.getNetworkInfo();
        } else if (network) {
          // Load from local configuration
          const networkPath = path.join(process.cwd(), 'networks', `${network}.json`);
          if (await fs.pathExists(networkPath)) {
            networkInfo = await fs.readJson(networkPath);
          } else {
            throw new Error(`Network '${network}' not found`);
          }
        } else {
          // Try to get current deployment network info
          const manifestPath = path.join(process.cwd(), 'manifest.json');
          if (await fs.pathExists(manifestPath)) {
            const manifest = await fs.readJson(manifestPath);
            const configPath = path.join(process.cwd(), 'config', 'network.json');
            networkInfo = await fs.readJson(configPath);
          } else {
            throw new Error('No network specified and no deployment found');
          }
        }
        
        spinner.succeed('Network information loaded');
        
        console.log('\n' + chalk.bold.blue('Network Information:'));
        console.log(`Name:                 ${networkInfo.name}`);
        console.log(`Type:                 ${networkInfo.type}`);
        console.log(`Chain ID:             ${networkInfo.chainId}`);
        console.log(`Version:              ${networkInfo.version}`);
        console.log(`Created:              ${new Date(networkInfo.created).toLocaleString()}`);
        
        if (networkInfo.validators) {
          console.log('\n' + chalk.bold.cyan('Validators:'));
          console.log(`Total:                ${networkInfo.validators.count}`);
          console.log(`Primary:              ${networkInfo.validators.primary}`);
          console.log(`Secondary:            ${networkInfo.validators.secondary}`);
        }
        
        if (networkInfo.quantum) {
          console.log('\n' + chalk.bold.magenta('Quantum Configuration:'));
          console.log(`Prime Anchors:        ${networkInfo.quantum.primeAnchors?.length || 'N/A'}`);
          console.log(`Coherence Threshold:  ${networkInfo.quantum.coherenceThreshold}`);
          
          if (networkInfo.quantum.primeAnchors) {
            console.log('\nPrime Anchors:');
            networkInfo.quantum.primeAnchors.forEach(anchor => {
              console.log(`  ${anchor.name}: [${anchor.primes.join(', ')}]`);
            });
          }
        }
        
        if (networkInfo.endpoints) {
          console.log('\n' + chalk.bold.green('Endpoints:'));
          Object.entries(networkInfo.endpoints).forEach(([key, value]) => {
            console.log(`${key.toUpperCase()}:                 ${value}`);
          });
        }
        
      } catch (error) {
        spinner.fail('Failed to load network information');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  return cmd;
}

// Helper function to generate prime anchors
async function generatePrimeAnchors(count = 8) {
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  const anchors = [];
  const anchorNames = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
  
  for (let i = 0; i < Math.min(count, anchorNames.length); i++) {
    anchors.push({
      name: anchorNames[i],
      primes: primes.slice(i, i + 3)
    });
  }
  
  return anchors;
}