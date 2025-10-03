#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { createDeploymentCommand } from './lib/commands/deployment.js';
import { createNetworkCommand } from './lib/commands/network.js';
import { createNodeCommand } from './lib/commands/node.js';
import { createConfigCommand } from './lib/commands/config.js';
import { createKeystoreCommand } from './lib/commands/keystore.js';
import { createRuntimeCommand } from './lib/commands/runtime.js';
import { createPackageCommand } from './lib/commands/package.js';
// Legacy commands
import { createIdentityCommand } from './lib/legacy/identity.js';
import { createDomainCommand } from './lib/legacy/domain.js';
import { createValidatorCommand } from './lib/legacy/validator.js';
import { createQuantumCommand } from './lib/legacy/quantum.js';
import { createWatchCommand } from './lib/legacy/watch.js';
import { createMemoryCommand } from './lib/legacy/memory.js';
import { createEntanglementCommand } from './lib/legacy/entanglement.js';
import { createTransactionCommand } from './lib/legacy/transaction.js';
import { createBridgeCommand } from './lib/legacy/bridge.js';
import { createMultisigCommand } from './lib/legacy/multisig.js';
import { createKycCommand } from './lib/legacy/kyc.js';
import { config } from './lib/core/config.js';
import { ResonNetClient } from './lib/core/client.js';

const program = new Command();

// Configure main program
program
  .name('resonnet')
  .description('ResonNet - Unified CLI for quantum-inspired distributed computing network deployments')
  .version('1.0.0')
  .option('-e, --endpoint <url>', 'RPC endpoint URL', config.getEndpoint())
  .option('-n, --network <name>', 'Network name', config.get('network'))
  .option('-f, --format <format>', 'Output format (json, table, human)', config.get('outputFormat'))
  .option('-v, --verbose', 'Verbose output')
  .option('--no-color', 'Disable colored output')
  .option('-d, --deployment <path>', 'Deployment directory path', process.cwd());

// Global error handler
process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('Unhandled Rejection at:'), promise, chalk.red('reason:'), reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught Exception:'), error);
  process.exit(1);
});

// Core deployment commands
program.addCommand(createDeploymentCommand());
program.addCommand(createNetworkCommand());
program.addCommand(createNodeCommand());
program.addCommand(createConfigCommand());
program.addCommand(createKeystoreCommand());
program.addCommand(createRuntimeCommand());
program.addCommand(createPackageCommand());

// Legacy commands (preserved for backward compatibility)
program.addCommand(createIdentityCommand());
program.addCommand(createDomainCommand());
program.addCommand(createValidatorCommand());
program.addCommand(createQuantumCommand());
program.addCommand(createWatchCommand());
program.addCommand(createMemoryCommand());
program.addCommand(createEntanglementCommand());
program.addCommand(createTransactionCommand());
program.addCommand(createBridgeCommand());
program.addCommand(createMultisigCommand());
program.addCommand(createKycCommand());

// Global status command
program
  .command('status')
  .description('Show overall system status')
  .action(async () => {
    const ora = (await import('ora')).default;
    const spinner = ora('Checking system status...').start();
    
    try {
      const client = new ResonNetClient(program.opts().endpoint);
      const status = await client.getSystemStatus();
      
      spinner.succeed('System status retrieved');
      console.log('\n' + chalk.bold.blue('ResonNet System Status:'));
      console.log(`Network:          ${status.network}`);
      console.log(`Deployment:       ${status.deployment || 'None'}`);
      console.log(`Active Nodes:     ${status.activeNodes}`);
      console.log(`Block Height:     ${status.blockHeight}`);
      console.log(`Connected Peers:  ${status.connectedPeers}`);
      console.log(`Active Validators: ${status.activeValidators}`);
      console.log(`Total Domains:    ${status.totalDomains}`);
      console.log(`Quantum Coherence: ${status.quantumCoherence.toFixed(4)}`);
      console.log(`System Health:    ${getHealthColor(status.health)}`);
      
      if (status.version) {
        console.log(`Version:          ${status.version}`);
      }
      
      if (program.opts().verbose && status.details) {
        console.log('\n' + chalk.bold.cyan('Detailed Status:'));
        Object.entries(status.details).forEach(([key, value]) => {
          console.log(`  ${key}: ${value}`);
        });
      }
    } catch (error) {
      spinner.fail('Failed to get system status');
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

// Parse command line arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
  console.log('\n' + chalk.bold.blue('Core Deployment Commands:'));
  console.log('  resonnet init <name>               # Initialize new deployment');
  console.log('  resonnet up                        # Start deployment');
  console.log('  resonnet down                      # Stop deployment');
  console.log('  resonnet status                    # Show system status');
  console.log('  resonnet logs                      # View deployment logs');
  
  console.log('\n' + chalk.bold.green('Network Management:'));
  console.log('  resonnet network create <name>     # Create network configuration');
  console.log('  resonnet network join <network>    # Join existing network');
  console.log('  resonnet network list              # List available networks');
  console.log('  resonnet network info              # Show network information');
  
  console.log('\n' + chalk.bold.cyan('Node Operations:'));
  console.log('  resonnet node start <node>         # Start specific node');
  console.log('  resonnet node stop <node>          # Stop specific node');
  console.log('  resonnet node restart <node>       # Restart node');
  console.log('  resonnet node status <node>        # Show node status');
  
  console.log('\n' + chalk.bold.yellow('Legacy Commands (preserved):'));
  console.log('  resonnet identity create           # Create new identity');
  console.log('  resonnet domain list               # List domains');
  console.log('  resonnet validator list            # List validators');
  console.log('  resonnet quantum coherence         # Check quantum coherence');
  
  console.log('\n' + chalk.bold.magenta('Get started:'));
  console.log('  resonnet init my-testnet --template testnet');
  console.log('  resonnet up');
}

// Helper function
function getHealthColor(health) {
  switch (health?.toLowerCase()) {
    case 'excellent': return chalk.green(health);
    case 'good': return chalk.green(health);
    case 'fair': return chalk.yellow(health);
    case 'poor': return chalk.red(health);
    case 'critical': return chalk.red.bold(health);
    default: return health || 'Unknown';
  }
}