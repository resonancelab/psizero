import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createBridgeCommand() {
  const bridgeCmd = new Command('bridge')
    .alias('br')
    .description('Cross-network bridge operations for PRN interoperability');

  bridgeCmd
    .command('create <sourceNetwork> <targetNetwork>')
    .description('Create a quantum bridge between networks')
    .option('-t, --type <type>', 'Bridge type (quantum, classical, hybrid)', 'quantum')
    .option('-c, --capacity <amount>', 'Bridge capacity in QU', '1000000')
    .option('-f, --fee <percentage>', 'Bridge fee percentage', '0.1')
    .option('-s, --security <level>', 'Security level (standard, high, quantum)', 'high')
    .option('--entanglement-pairs <count>', 'Number of entanglement pairs', '100')
    .action(async (sourceNetwork, targetNetwork, options) => {
      const spinner = ora('Creating quantum bridge...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Validate network compatibility
        const compatibility = await client.checkNetworkCompatibility(sourceNetwork, targetNetwork);
        if (!compatibility.compatible) {
          spinner.fail('Networks are not compatible for bridging');
          console.log(chalk.red(`Reason: ${compatibility.reason}`));
          console.log(chalk.yellow('Suggestions:'));
          compatibility.suggestions.forEach(suggestion => {
            console.log(`  • ${suggestion}`);
          });
          return;
        }
        
        const bridge = await client.createBridge({
          sourceNetwork,
          targetNetwork,
          type: options.type,
          capacity: parseInt(options.capacity),
          feePercentage: parseFloat(options.fee),
          securityLevel: options.security,
          entanglementPairs: parseInt(options.entanglementPairs)
        });
        
        spinner.succeed('Quantum bridge created');
        console.log('\n' + chalk.bold.blue('Bridge Details:'));
        console.log(`Bridge ID:          ${bridge.id}`);
        console.log(`Source Network:     ${bridge.sourceNetwork}`);
        console.log(`Target Network:     ${bridge.targetNetwork}`);
        console.log(`Type:               ${bridge.type}`);
        console.log(`Status:             ${getBridgeStatusColor(bridge.status)}`);
        console.log(`Capacity:           ${bridge.capacity.toLocaleString()} QU`);
        console.log(`Available:          ${bridge.available.toLocaleString()} QU`);
        console.log(`Fee:                ${bridge.feePercentage}%`);
        console.log(`Security Level:     ${getSecurityColor(bridge.securityLevel)}`);
        console.log(`Created:            ${bridge.timestamp}`);
        
        if (bridge.quantumProperties) {
          console.log('\n' + chalk.bold.magenta('Quantum Properties:'));
          console.log(`Entanglement Pairs: ${bridge.quantumProperties.entanglementPairs}`);
          console.log(`Coherence Time:     ${bridge.quantumProperties.coherenceTime}ms`);
          console.log(`Fidelity:           ${bridge.quantumProperties.fidelity.toFixed(4)}`);
          console.log(`Error Rate:         ${bridge.quantumProperties.errorRate.toFixed(6)}`);
          console.log(`Teleportation Rate: ${bridge.quantumProperties.teleportationRate} ops/s`);
        }
        
        if (bridge.securityFeatures) {
          console.log('\n' + chalk.bold.green('Security Features:'));
          bridge.securityFeatures.forEach(feature => {
            console.log(`  ✓ ${feature}`);
          });
        }
        
        if (bridge.endpoints) {
          console.log('\n' + chalk.bold.cyan('Network Endpoints:'));
          console.log(`Source:             ${bridge.endpoints.source}`);
          console.log(`Target:             ${bridge.endpoints.target}`);
          console.log(`Relay Nodes:        ${bridge.endpoints.relayNodes.length}`);
        }
        
        console.log('\n' + chalk.bold.yellow('Bridge is initializing...'));
        console.log('Use `resonnet bridge status ' + bridge.id + '` to monitor progress');
      } catch (error) {
        spinner.fail('Failed to create bridge');
        output.error(error.message);
        process.exit(1);
      }
    });

  bridgeCmd
    .command('list')
    .description('List all bridges')
    .option('-s, --status <status>', 'Filter by status (active, inactive, initializing, error)')
    .option('-n, --network <network>', 'Filter by network')
    .option('-t, --type <type>', 'Filter by bridge type')
    .action(async (options) => {
      const spinner = ora('Fetching bridges...').start();
      
      try {
        const client = new ResonNetClient();
        const bridges = await client.listBridges({
          status: options.status,
          network: options.network,
          type: options.type
        });
        
        spinner.succeed('Bridges retrieved');
        
        if (bridges.length === 0) {
          console.log(chalk.yellow('No bridges found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Bridges (${bridges.length}):`));
        console.log(chalk.gray('─'.repeat(100)));
        
        bridges.forEach(bridge => {
          const statusColor = getBridgeStatusColor(bridge.status);
          const securityColor = getSecurityColor(bridge.securityLevel);
          const utilizationPercent = ((bridge.capacity - bridge.available) / bridge.capacity * 100).toFixed(1);
          
          console.log(`${chalk.cyan(bridge.id.substring(0, 12))}... ${statusColor} ${securityColor}`);
          console.log(`  ${bridge.sourceNetwork} ⟷ ${bridge.targetNetwork} | ${bridge.type} | ${bridge.feePercentage}% fee`);
          console.log(`  Capacity: ${bridge.available.toLocaleString()}/${bridge.capacity.toLocaleString()} QU (${utilizationPercent}% used)`);
          
          if (bridge.quantumProperties) {
            console.log(`  Fidelity: ${bridge.quantumProperties.fidelity.toFixed(4)} | Pairs: ${bridge.quantumProperties.entanglementPairs}`);
          }
          
          if (bridge.recentActivity) {
            console.log(`  24h Volume: ${bridge.recentActivity.volume.toLocaleString()} QU | Transfers: ${bridge.recentActivity.transfers}`);
          }
          
          console.log('');
        });
        
        // Network summary
        const networks = new Set();
        bridges.forEach(bridge => {
          networks.add(bridge.sourceNetwork);
          networks.add(bridge.targetNetwork);
        });
        
        const totalCapacity = bridges.reduce((sum, bridge) => sum + bridge.capacity, 0);
        const totalAvailable = bridges.reduce((sum, bridge) => sum + bridge.available, 0);
        const avgFee = bridges.reduce((sum, bridge) => sum + bridge.feePercentage, 0) / bridges.length;
        
        console.log(chalk.bold.yellow('Network Summary:'));
        console.log(`  Connected Networks: ${networks.size}`);
        console.log(`  Total Capacity:     ${totalCapacity.toLocaleString()} QU`);
        console.log(`  Available:          ${totalAvailable.toLocaleString()} QU`);
        console.log(`  Average Fee:        ${avgFee.toFixed(2)}%`);
        console.log(`  Active Bridges:     ${bridges.filter(b => b.status === 'active').length}`);
      } catch (error) {
        spinner.fail('Failed to list bridges');
        output.error(error.message);
        process.exit(1);
      }
    });

  bridgeCmd
    .command('transfer <bridgeId> <amount>')
    .description('Transfer assets across a bridge')
    .option('-f, --from <identity>', 'Source identity')
    .option('-t, --to <identity>', 'Target identity')
    .option('-a, --asset <type>', 'Asset type to transfer', 'QU')
    .option('-p, --priority <level>', 'Transfer priority (low, normal, high)', 'normal')
    .option('--memo <text>', 'Transfer memo')
    .option('--dry-run', 'Simulate transfer without executing')
    .action(async (bridgeId, amount, options) => {
      const spinner = ora('Initiating bridge transfer...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Get bridge details first
        const bridge = await client.getBridge(bridgeId);
        if (!bridge) {
          spinner.fail('Bridge not found');
          return;
        }
        
        if (bridge.status !== 'active') {
          spinner.fail('Bridge is not active');
          console.log(chalk.red(`Bridge status: ${bridge.status}`));
          return;
        }
        
        // Interactive prompts for missing fields
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'from',
            message: 'Source identity:',
            when: !options.from,
            validate: input => input.length > 0 || 'Source identity is required'
          },
          {
            type: 'input',
            name: 'to',
            message: 'Target identity:',
            when: !options.to,
            validate: input => input.length > 0 || 'Target identity is required'
          }
        ]);
        
        const transferParams = { ...options, ...answers };
        const transferAmount = parseFloat(amount);
        
        // Calculate fees
        const fee = transferAmount * (bridge.feePercentage / 100);
        const totalCost = transferAmount + fee;
        
        if (!options.dryRun) {
          console.log('\n' + chalk.bold.yellow('Transfer Summary:'));
          console.log(`Bridge:             ${bridge.sourceNetwork} → ${bridge.targetNetwork}`);
          console.log(`Amount:             ${transferAmount.toLocaleString()} ${transferParams.asset}`);
          console.log(`Fee:                ${fee.toLocaleString()} ${transferParams.asset} (${bridge.feePercentage}%)`);
          console.log(`Total Cost:         ${totalCost.toLocaleString()} ${transferParams.asset}`);
          console.log(`Estimated Time:     ${bridge.estimatedTransferTime || 'Unknown'}`);
          
          const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: 'Proceed with transfer?',
            default: false
          }]);
          
          if (!confirm) {
            spinner.stop();
            console.log(chalk.yellow('Transfer cancelled'));
            return;
          }
        }
        
        const transfer = await client.bridgeTransfer({
          bridgeId,
          amount: transferAmount,
          from: transferParams.from,
          to: transferParams.to,
          asset: transferParams.asset,
          priority: transferParams.priority,
          memo: transferParams.memo,
          dryRun: options.dryRun
        });
        
        if (options.dryRun) {
          spinner.succeed('Transfer simulation complete');
          console.log('\n' + chalk.bold.yellow('Simulation Results:'));
        } else {
          spinner.succeed('Bridge transfer initiated');
          console.log('\n' + chalk.bold.blue('Transfer Details:'));
        }
        
        console.log(`Transfer ID:        ${transfer.id}`);
        console.log(`Bridge:             ${transfer.bridgeId}`);
        console.log(`From:               ${transfer.from} (${transfer.sourceNetwork})`);
        console.log(`To:                 ${transfer.to} (${transfer.targetNetwork})`);
        console.log(`Amount:             ${transfer.amount.toLocaleString()} ${transfer.asset}`);
        console.log(`Fee:                ${transfer.fee.toLocaleString()} ${transfer.asset}`);
        console.log(`Status:             ${getTransferStatusColor(transfer.status)}`);
        console.log(`Priority:           ${transfer.priority}`);
        console.log(`Created:            ${transfer.timestamp}`);
        
        if (transfer.quantumSignature) {
          console.log('\n' + chalk.bold.magenta('Quantum Signature:'));
          console.log(`Algorithm:          ${transfer.quantumSignature.algorithm}`);
          console.log(`Entanglement ID:    ${transfer.quantumSignature.entanglementId}`);
          console.log(`Verification:       ${transfer.quantumSignature.verified ? '✓' : 'Pending'}`);
        }
        
        if (transfer.estimatedCompletion) {
          console.log(`Estimated Completion: ${transfer.estimatedCompletion}`);
        }
        
        if (!options.dryRun) {
          console.log('\n' + chalk.bold.cyan('Track your transfer:'));
          console.log(`resonnet bridge track ${transfer.id}`);
        }
      } catch (error) {
        spinner.fail('Failed to initiate transfer');
        output.error(error.message);
        process.exit(1);
      }
    });

  bridgeCmd
    .command('track <transferId>')
    .description('Track a bridge transfer')
    .option('-w, --watch', 'Watch transfer progress in real-time')
    .action(async (transferId, options) => {
      const spinner = ora('Fetching transfer details...').start();
      
      try {
        const client = new ResonNetClient();
        let transfer = await client.getBridgeTransfer(transferId);
        
        if (options.watch && ['pending', 'processing'].includes(transfer.status)) {
          spinner.succeed('Watching transfer progress...');
          
          // Real-time tracking
          const watchTransfer = async () => {
            while (['pending', 'processing'].includes(transfer.status)) {
              console.clear();
              displayTransferStatus(transfer);
              
              await new Promise(resolve => setTimeout(resolve, 3000));
              transfer = await client.getBridgeTransfer(transferId);
            }
            
            console.clear();
            displayTransferStatus(transfer);
            
            if (transfer.status === 'completed') {
              console.log('\n' + chalk.bold.green('✓ Transfer completed successfully!'));
            } else if (transfer.status === 'failed') {
              console.log('\n' + chalk.bold.red('✗ Transfer failed'));
              if (transfer.error) {
                console.log(chalk.red(`Error: ${transfer.error}`));
              }
            }
          };
          
          await watchTransfer();
        } else {
          spinner.succeed('Transfer details retrieved');
          displayTransferStatus(transfer);
        }
      } catch (error) {
        spinner.fail('Failed to track transfer');
        output.error(error.message);
        process.exit(1);
      }
    });

  bridgeCmd
    .command('status <bridgeId>')
    .description('Get bridge status and health')
    .option('-d, --detailed', 'Show detailed status information')
    .action(async (bridgeId, options) => {
      const spinner = ora('Fetching bridge status...').start();
      
      try {
        const client = new ResonNetClient();
        const status = await client.getBridgeStatus(bridgeId, { detailed: options.detailed });
        
        spinner.succeed('Bridge status retrieved');
        console.log('\n' + chalk.bold.blue('Bridge Status:'));
        console.log(`Bridge ID:          ${status.bridgeId}`);
        console.log(`Status:             ${getBridgeStatusColor(status.status)}`);
        console.log(`Health:             ${getHealthColor(status.health)}`);
        console.log(`Uptime:             ${status.uptime}`);
        console.log(`Last Activity:      ${status.lastActivity}`);
        
        console.log('\n' + chalk.bold.cyan('Capacity:'));
        console.log(`Total:              ${status.capacity.total.toLocaleString()} QU`);
        console.log(`Available:          ${status.capacity.available.toLocaleString()} QU`);
        console.log(`Reserved:           ${status.capacity.reserved.toLocaleString()} QU`);
        console.log(`Utilization:        ${status.capacity.utilizationPercent.toFixed(1)}%`);
        
        if (status.quantumMetrics) {
          console.log('\n' + chalk.bold.magenta('Quantum Metrics:'));
          console.log(`Entanglement Pairs: ${status.quantumMetrics.activePairs}/${status.quantumMetrics.totalPairs}`);
          console.log(`Average Fidelity:   ${status.quantumMetrics.averageFidelity.toFixed(4)}`);
          console.log(`Coherence Time:     ${status.quantumMetrics.coherenceTime}ms`);
          console.log(`Error Rate:         ${status.quantumMetrics.errorRate.toFixed(6)}`);
          console.log(`Decoherence Rate:   ${status.quantumMetrics.decoherenceRate.toFixed(6)}/s`);
        }
        
        if (status.performance) {
          console.log('\n' + chalk.bold.yellow('Performance:'));
          console.log(`Avg Transfer Time:  ${status.performance.averageTransferTime}ms`);
          console.log(`Success Rate:       ${status.performance.successRate.toFixed(2)}%`);
          console.log(`Throughput:         ${status.performance.throughput} transfers/min`);
          console.log(`Peak Throughput:    ${status.performance.peakThroughput} transfers/min`);
        }
        
        if (status.recentTransfers && options.detailed) {
          console.log('\n' + chalk.bold.green('Recent Transfers:'));
          status.recentTransfers.forEach(transfer => {
            const statusColor = getTransferStatusColor(transfer.status);
            console.log(`  ${transfer.id.substring(0, 12)}... ${statusColor} ${transfer.amount} ${transfer.asset} (${transfer.duration}ms)`);
          });
        }
        
        if (status.alerts && status.alerts.length > 0) {
          console.log('\n' + chalk.bold.red('Alerts:'));
          status.alerts.forEach(alert => {
            const severity = alert.severity === 'critical' ? chalk.red.bold(alert.severity) :
                           alert.severity === 'warning' ? chalk.yellow(alert.severity) :
                           chalk.blue(alert.severity);
            console.log(`  ${severity}: ${alert.message}`);
          });
        }
        
        if (status.maintenance && status.maintenance.scheduled) {
          console.log('\n' + chalk.bold.yellow('Scheduled Maintenance:'));
          console.log(`Start:              ${status.maintenance.startTime}`);
          console.log(`Duration:           ${status.maintenance.duration}`);
          console.log(`Description:        ${status.maintenance.description}`);
        }
      } catch (error) {
        spinner.fail('Failed to get bridge status');
        output.error(error.message);
        process.exit(1);
      }
    });

  bridgeCmd
    .command('topology')
    .description('Show bridge network topology')
    .option('-f, --format <format>', 'Output format (tree, graph, json)', 'tree')
    .action(async (options) => {
      const spinner = ora('Analyzing bridge topology...').start();
      
      try {
        const client = new ResonNetClient();
        const topology = await client.getBridgeTopology();
        
        spinner.succeed('Topology analysis complete');
        
        if (options.format === 'json') {
          console.log(JSON.stringify(topology, null, 2));
          return;
        }
        
        console.log('\n' + chalk.bold.blue('Bridge Network Topology:'));
        console.log(chalk.gray('─'.repeat(60)));
        
        if (options.format === 'tree') {
          displayTopologyTree(topology.networks, 0);
        } else if (options.format === 'graph') {
          displayTopologyGraph(topology);
        }
        
        console.log('\n' + chalk.bold.yellow('Network Statistics:'));
        console.log(`Total Networks:     ${topology.stats.totalNetworks}`);
        console.log(`Total Bridges:      ${topology.stats.totalBridges}`);
        console.log(`Active Bridges:     ${topology.stats.activeBridges}`);
        console.log(`Average Connectivity: ${topology.stats.averageConnectivity.toFixed(2)}`);
        console.log(`Network Diameter:   ${topology.stats.diameter}`);
        console.log(`Clustering Coeff:   ${topology.stats.clusteringCoefficient.toFixed(4)}`);
        
        if (topology.criticalPaths && topology.criticalPaths.length > 0) {
          console.log('\n' + chalk.bold.red('Critical Paths:'));
          topology.criticalPaths.forEach(path => {
            console.log(`  ${path.source} → ${path.target}: ${path.hops} hops (${path.reliability.toFixed(2)}% reliable)`);
          });
        }
        
        if (topology.recommendations && topology.recommendations.length > 0) {
          console.log('\n' + chalk.bold.green('Topology Recommendations:'));
          topology.recommendations.forEach(rec => {
            console.log(`  ${rec.type}: ${rec.description}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to analyze topology');
        output.error(error.message);
        process.exit(1);
      }
    });

  return bridgeCmd;
}

// Helper functions
function getBridgeStatusColor(status) {
  switch (status) {
    case 'active': return chalk.green(status);
    case 'inactive': return chalk.gray(status);
    case 'initializing': return chalk.yellow(status);
    case 'error': return chalk.red(status);
    case 'maintenance': return chalk.blue(status);
    default: return chalk.white(status);
  }
}

function getSecurityColor(level) {
  switch (level) {
    case 'quantum': return chalk.magenta.bold(level);
    case 'high': return chalk.green(level);
    case 'standard': return chalk.yellow(level);
    case 'low': return chalk.red(level);
    default: return chalk.white(level);
  }
}

function getTransferStatusColor(status) {
  switch (status) {
    case 'pending': return chalk.yellow(status);
    case 'processing': return chalk.blue(status);
    case 'completed': return chalk.green(status);
    case 'failed': return chalk.red(status);
    case 'cancelled': return chalk.gray(status);
    default: return chalk.white(status);
  }
}

function getHealthColor(health) {
  switch (health) {
    case 'excellent': return chalk.green.bold(health);
    case 'good': return chalk.green(health);
    case 'fair': return chalk.yellow(health);
    case 'poor': return chalk.red(health);
    case 'critical': return chalk.red.bold(health);
    default: return chalk.white(health);
  }
}

function displayTransferStatus(transfer) {
  console.log('\n' + chalk.bold.blue('Transfer Status:'));
  console.log(`Transfer ID:        ${transfer.id}`);
  console.log(`Status:             ${getTransferStatusColor(transfer.status)}`);
  console.log(`Progress:           ${transfer.progress || 0}%`);
  console.log(`Current Step:       ${transfer.currentStep || 'Unknown'}`);
  
  if (transfer.steps) {
    console.log('\n' + chalk.bold.cyan('Progress Steps:'));
    transfer.steps.forEach((step, index) => {
      const icon = step.completed ? '✓' : step.active ? '⟳' : '○';
      const color = step.completed ? chalk.green : step.active ? chalk.blue : chalk.gray;
      console.log(`  ${color(icon)} ${step.name} ${step.completed ? `(${step.duration}ms)` : ''}`);
    });
  }
  
  if (transfer.estimatedCompletion) {
    console.log(`\nEstimated Completion: ${transfer.estimatedCompletion}`);
  }
}

function displayTopologyTree(networks, depth, prefix = '') {
  const indent = '  '.repeat(depth);
  
  networks.forEach((network, index) => {
    const isLast = index === networks.length - 1;
    const nodePrefix = isLast ? '└─ ' : '├─ ';
    
    console.log(`${indent}${prefix}${nodePrefix}${chalk.cyan(network.name)} (${network.bridges.length} bridges)`);
    
    if (network.connectedNetworks && depth < 2) {
      const childPrefix = isLast ? '   ' : '│  ';
      displayTopologyTree(network.connectedNetworks, depth + 1, childPrefix);
    }
  });
}

function displayTopologyGraph(topology) {
  console.log('Graph visualization not implemented in CLI mode');
  console.log('Use --format json to get raw topology data for external visualization');
}