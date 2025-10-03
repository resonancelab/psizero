import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { NodeManager } from '../core/node-manager.js';
import { LogManager } from '../core/log-manager.js';

export function createNodeCommand() {
  const cmd = new Command('node')
    .description('Node management commands');

  // Start specific node
  cmd
    .command('start <node>')
    .description('Start a specific node')
    .option('-d, --detach', 'Run in background')
    .option('--config <path>', 'Custom configuration file')
    .option('--data-dir <path>', 'Custom data directory')
    .action(async (nodeName, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Starting node '${nodeName}'...`).start();
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        
        const result = await nodeManager.startNode(nodeName, {
          detach: options.detach,
          configPath: options.config,
          dataDir: options.dataDir
        });
        
        spinner.succeed(`Node '${nodeName}' started successfully`);
        
        console.log(chalk.green('\nNode Details:'));
        console.log(`  Name: ${result.name}`);
        console.log(`  Type: ${result.type}`);
        console.log(`  Status: ${chalk.green('Running')}`);
        console.log(`  PID: ${result.pid}`);
        console.log(`  Endpoint: ${result.endpoint || 'N/A'}`);
        console.log(`  Data Directory: ${result.dataDir}`);
        
        if (result.peers && result.peers.length > 0) {
          console.log(`  Connected Peers: ${result.peers.length}`);
        }
        
        if (!options.detach) {
          console.log(chalk.yellow('\nPress Ctrl+C to stop the node'));
          // Keep process alive and show logs
          process.on('SIGINT', async () => {
            console.log(chalk.yellow(`\nStopping node '${nodeName}'...`));
            await nodeManager.stopNode(nodeName);
            process.exit(0);
          });
          
          // Stream logs
          const logManager = new LogManager(process.cwd());
          await logManager.streamNodeLogs(nodeName);
        }
        
      } catch (error) {
        spinner.fail(`Failed to start node '${nodeName}'`);
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Stop specific node
  cmd
    .command('stop <node>')
    .description('Stop a specific node')
    .option('--timeout <seconds>', 'Shutdown timeout', '30')
    .option('--force', 'Force stop the node')
    .action(async (nodeName, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Stopping node '${nodeName}'...`).start();
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        
        await nodeManager.stopNode(nodeName, {
          timeout: parseInt(options.timeout),
          force: options.force
        });
        
        spinner.succeed(`Node '${nodeName}' stopped successfully`);
        
      } catch (error) {
        spinner.fail(`Failed to stop node '${nodeName}'`);
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Restart specific node
  cmd
    .command('restart <node>')
    .description('Restart a specific node')
    .option('--timeout <seconds>', 'Restart timeout', '30')
    .option('--config <path>', 'Custom configuration file')
    .action(async (nodeName, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Restarting node '${nodeName}'...`).start();
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        
        await nodeManager.restartNode(nodeName, {
          timeout: parseInt(options.timeout),
          configPath: options.config
        });
        
        spinner.succeed(`Node '${nodeName}' restarted successfully`);
        
      } catch (error) {
        spinner.fail(`Failed to restart node '${nodeName}'`);
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Show node status
  cmd
    .command('status [node]')
    .description('Show status of specific node or all nodes')
    .option('--json', 'Output as JSON')
    .option('--watch', 'Watch status continuously')
    .action(async (nodeName, options) => {
      const ora = (await import('ora')).default;
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        
        if (options.watch) {
          // Continuous monitoring
          console.log(chalk.blue('Watching node status... (Press Ctrl+C to exit)'));
          
          const updateStatus = async () => {
            process.stdout.write('\x1Bc'); // Clear screen
            const status = await nodeManager.getNodeStatus(nodeName);
            displayNodeStatus(status, options.json);
          };
          
          await updateStatus();
          const interval = setInterval(updateStatus, 2000);
          
          process.on('SIGINT', () => {
            clearInterval(interval);
            process.exit(0);
          });
          
        } else {
          // Single status check
          const spinner = ora('Checking node status...').start();
          const status = await nodeManager.getNodeStatus(nodeName);
          spinner.succeed('Status retrieved');
          
          displayNodeStatus(status, options.json);
        }
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Show node logs
  cmd
    .command('logs <node>')
    .description('Show logs for a specific node')
    .option('-f, --follow', 'Follow log output')
    .option('-n, --lines <number>', 'Number of lines to show', '100')
    .option('--since <timestamp>', 'Show logs since timestamp')
    .option('--level <level>', 'Filter by log level (debug, info, warn, error)')
    .action(async (nodeName, options) => {
      try {
        const logManager = new LogManager(process.cwd());
        await logManager.showNodeLogs(nodeName, {
          follow: options.follow,
          lines: parseInt(options.lines),
          since: options.since,
          level: options.level
        });
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // List all nodes
  cmd
    .command('list')
    .alias('ls')
    .description('List all nodes in the deployment')
    .option('--status', 'Show node status')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Loading nodes...').start();
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        const nodes = await nodeManager.listNodes(options.status);
        
        spinner.succeed('Nodes loaded');
        
        if (options.json) {
          console.log(JSON.stringify(nodes, null, 2));
          return;
        }
        
        if (nodes.length === 0) {
          console.log(chalk.yellow('No nodes found in deployment'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue('Deployment Nodes:'));
        nodes.forEach((node, index) => {
          console.log(`${index + 1}. ${chalk.bold(node.name)} (${node.type})`);
          
          if (options.status && node.status) {
            const statusColor = getNodeStatusColor(node.status.state);
            console.log(`   Status: ${statusColor}`);
            console.log(`   Uptime: ${node.status.uptime || 'N/A'}`);
            console.log(`   Endpoint: ${node.status.endpoint || 'N/A'}`);
            
            if (node.status.peers !== undefined) {
              console.log(`   Peers: ${node.status.peers}`);
            }
            
            if (node.status.blockHeight !== undefined) {
              console.log(`   Block Height: ${node.status.blockHeight}`);
            }
          } else {
            console.log(`   Config: ${node.configPath}`);
            console.log(`   Data Dir: ${node.dataDir}`);
          }
          
          console.log('');
        });
        
      } catch (error) {
        spinner.fail('Failed to load nodes');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Execute command on node
  cmd
    .command('exec <node> <command>')
    .description('Execute command on a specific node')
    .option('--timeout <seconds>', 'Command timeout', '30')
    .action(async (nodeName, command, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Executing command on node '${nodeName}'...`).start();
      
      try {
        const nodeManager = new NodeManager(process.cwd());
        
        const result = await nodeManager.execCommand(nodeName, command, {
          timeout: parseInt(options.timeout)
        });
        
        spinner.succeed('Command executed');
        
        console.log(chalk.green('\nCommand Output:'));
        if (result.stdout) {
          console.log(result.stdout);
        }
        
        if (result.stderr) {
          console.log(chalk.red('Errors:'));
          console.log(result.stderr);
        }
        
        console.log(chalk.blue(`\nExit Code: ${result.exitCode}`));
        
      } catch (error) {
        spinner.fail('Failed to execute command');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  return cmd;
}

// Helper function to display node status
function displayNodeStatus(status, asJson = false) {
  if (asJson) {
    console.log(JSON.stringify(status, null, 2));
    return;
  }
  
  if (Array.isArray(status)) {
    // Multiple nodes
    console.log('\n' + chalk.bold.blue('Node Status Summary:'));
    status.forEach(node => {
      const statusColor = getNodeStatusColor(node.state);
      console.log(`  ${node.name}: ${statusColor}`);
      if (node.uptime) {
        console.log(`    Uptime: ${node.uptime}`);
      }
      if (node.endpoint) {
        console.log(`    Endpoint: ${node.endpoint}`);
      }
    });
  } else {
    // Single node
    console.log('\n' + chalk.bold.blue(`Node Status: ${status.name}`));
    console.log(`State:        ${getNodeStatusColor(status.state)}`);
    console.log(`Type:         ${status.type}`);
    console.log(`Uptime:       ${status.uptime || 'N/A'}`);
    console.log(`PID:          ${status.pid || 'N/A'}`);
    console.log(`Endpoint:     ${status.endpoint || 'N/A'}`);
    console.log(`Data Dir:     ${status.dataDir}`);
    console.log(`Config:       ${status.configPath}`);
    
    if (status.peers !== undefined) {
      console.log(`Peers:        ${status.peers}`);
    }
    
    if (status.blockHeight !== undefined) {
      console.log(`Block Height: ${status.blockHeight}`);
    }
    
    if (status.memoryUsage) {
      console.log(`Memory:       ${status.memoryUsage}`);
    }
    
    if (status.cpuUsage) {
      console.log(`CPU:          ${status.cpuUsage}%`);
    }
    
    if (status.health) {
      console.log(`Health:       ${getHealthColor(status.health)}`);
    }
    
    if (status.latency !== null && status.latency !== undefined) {
      console.log(`Latency:      ${status.latency}ms`);
    }
    
    if (status.version) {
      console.log(`Version:      ${status.version}`);
    }
  }
}

// Helper functions
function getNodeStatusColor(state) {
  switch (state?.toLowerCase()) {
    case 'running': return chalk.green(state);
    case 'starting': return chalk.yellow(state);
    case 'stopping': return chalk.yellow(state);
    case 'stopped': return chalk.red(state);
    case 'error': return chalk.red.bold(state);
    case 'syncing': return chalk.blue(state);
    default: return state || 'Unknown';
  }
}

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