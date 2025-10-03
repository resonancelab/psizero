import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createEntanglementCommand() {
  const entangleCmd = new Command('entanglement')
    .alias('ent')
    .description('Quantum entanglement network operations');

  entangleCmd
    .command('create <nodeA> <nodeB>')
    .description('Create quantum entanglement between two nodes')
    .option('-s, --strength <value>', 'Target entanglement strength (0.0-1.0)', '0.85')
    .option('-d, --duration <seconds>', 'Entanglement duration in seconds', '3600')
    .option('-t, --type <type>', 'Entanglement type (bell, ghz, cluster)', 'bell')
    .action(async (nodeA, nodeB, options) => {
      const spinner = ora('Creating quantum entanglement...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Check if nodes are compatible for entanglement
        const compatibility = await client.checkEntanglementCompatibility(nodeA, nodeB);
        if (!compatibility.compatible) {
          spinner.fail('Nodes are not compatible for entanglement');
          console.log(chalk.red(`Reason: ${compatibility.reason}`));
          return;
        }
        
        const entanglement = await client.createEntanglement({
          nodeA,
          nodeB,
          targetStrength: parseFloat(options.strength),
          duration: parseInt(options.duration),
          type: options.type
        });
        
        spinner.succeed('Quantum entanglement created');
        console.log('\n' + chalk.bold.blue('Entanglement Details:'));
        console.log(`Entanglement ID:  ${entanglement.id}`);
        console.log(`Node A:           ${entanglement.nodeA}`);
        console.log(`Node B:           ${entanglement.nodeB}`);
        console.log(`Type:             ${entanglement.type}`);
        console.log(`Strength:         ${getStrengthColor(entanglement.strength)}`);
        console.log(`Phase Coherence:  ${entanglement.phaseCoherence.toFixed(4)}`);
        console.log(`Duration:         ${entanglement.duration}s`);
        console.log(`Created:          ${entanglement.timestamp}`);
        
        if (entanglement.bellPairs) {
          console.log('\n' + chalk.bold.cyan('Bell Pairs:'));
          entanglement.bellPairs.forEach((pair, index) => {
            console.log(`  Pair ${index + 1}: |${pair.state}⟩ (fidelity: ${pair.fidelity.toFixed(4)})`);
          });
        }
        
        if (entanglement.quantumChannels) {
          console.log('\n' + chalk.bold.magenta('Quantum Channels:'));
          console.log(`  Capacity:       ${entanglement.quantumChannels.capacity} qubits/s`);
          console.log(`  Error Rate:     ${entanglement.quantumChannels.errorRate.toFixed(6)}`);
          console.log(`  Decoherence:    ${entanglement.quantumChannels.decoherenceTime}ms`);
        }
      } catch (error) {
        spinner.fail('Failed to create entanglement');
        output.error(error.message);
        process.exit(1);
      }
    });

  entangleCmd
    .command('list')
    .description('List all active entanglements')
    .option('-n, --node <nodeId>', 'Filter by node ID')
    .option('-s, --min-strength <value>', 'Minimum strength threshold', '0.0')
    .option('-t, --type <type>', 'Filter by entanglement type')
    .action(async (options) => {
      const spinner = ora('Fetching entanglements...').start();
      
      try {
        const client = new ResonNetClient();
        const entanglements = await client.listEntanglements({
          nodeId: options.node,
          minStrength: parseFloat(options.minStrength),
          type: options.type
        });
        
        spinner.succeed('Entanglements retrieved');
        
        if (entanglements.length === 0) {
          console.log(chalk.yellow('No entanglements found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Active Entanglements (${entanglements.length}):`));
        console.log(chalk.gray('─'.repeat(80)));
        
        entanglements.forEach(ent => {
          const strengthColor = getStrengthColor(ent.strength);
          const statusColor = ent.status === 'active' ? chalk.green : 
                             ent.status === 'degrading' ? chalk.yellow : chalk.red;
          
          console.log(`${chalk.cyan(ent.id.substring(0, 12))}... ${strengthColor} ${statusColor(ent.status)}`);
          console.log(`  ${ent.nodeA} ⟷ ${ent.nodeB} | ${ent.type} | ${ent.age}s old`);
          console.log(`  Phase: ${ent.phaseCoherence.toFixed(4)} | Decoherence: ${ent.decoherenceRate.toFixed(6)}/s`);
          console.log('');
        });
        
        // Network topology summary
        const nodes = new Set();
        entanglements.forEach(ent => {
          nodes.add(ent.nodeA);
          nodes.add(ent.nodeB);
        });
        
        const avgStrength = entanglements.reduce((sum, ent) => sum + ent.strength, 0) / entanglements.length;
        
        console.log(chalk.bold.yellow('Network Summary:'));
        console.log(`  Connected Nodes:    ${nodes.size}`);
        console.log(`  Average Strength:   ${avgStrength.toFixed(4)}`);
        console.log(`  Strong Links (>0.9): ${entanglements.filter(e => e.strength > 0.9).length}`);
        console.log(`  Weak Links (<0.5):   ${entanglements.filter(e => e.strength < 0.5).length}`);
      } catch (error) {
        spinner.fail('Failed to list entanglements');
        output.error(error.message);
        process.exit(1);
      }
    });

  entangleCmd
    .command('strengthen <entanglementId>')
    .description('Strengthen an existing entanglement')
    .option('-t, --target <strength>', 'Target strength (0.0-1.0)', '0.95')
    .option('-m, --method <method>', 'Strengthening method (purification, distillation)', 'purification')
    .action(async (entanglementId, options) => {
      const spinner = ora('Strengthening entanglement...').start();
      
      try {
        const client = new ResonNetClient();
        const result = await client.strengthenEntanglement({
          entanglementId,
          targetStrength: parseFloat(options.target),
          method: options.method
        });
        
        spinner.succeed('Entanglement strengthened');
        console.log('\n' + chalk.bold.blue('Strengthening Result:'));
        console.log(`Entanglement ID:    ${result.entanglementId}`);
        console.log(`Original Strength:  ${result.originalStrength.toFixed(4)}`);
        console.log(`New Strength:       ${getStrengthColor(result.newStrength)}`);
        console.log(`Improvement:        ${chalk.green('+' + (result.newStrength - result.originalStrength).toFixed(4))}`);
        console.log(`Method Used:        ${result.method}`);
        console.log(`Success Rate:       ${result.successRate.toFixed(2)}%`);
        
        if (result.operations) {
          console.log('\n' + chalk.bold.cyan('Operations Performed:'));
          result.operations.forEach((op, index) => {
            console.log(`  ${index + 1}. ${op.type}: ${op.description} (fidelity: ${op.fidelity.toFixed(4)})`);
          });
        }
        
        if (result.resourceCost) {
          console.log('\n' + chalk.bold.yellow('Resource Cost:'));
          console.log(`  Bell Pairs Used:  ${result.resourceCost.bellPairs}`);
          console.log(`  Time Required:    ${result.resourceCost.timeMs}ms`);
          console.log(`  Energy Cost:      ${result.resourceCost.energy} QU`);
        }
      } catch (error) {
        spinner.fail('Failed to strengthen entanglement');
        output.error(error.message);
        process.exit(1);
      }
    });

  entangleCmd
    .command('measure <entanglementId>')
    .description('Measure entanglement properties')
    .option('-p, --property <prop>', 'Property to measure (strength, coherence, fidelity, all)', 'all')
    .option('-b, --basis <basis>', 'Measurement basis (computational, bell, pauli)', 'computational')
    .action(async (entanglementId, options) => {
      const spinner = ora('Measuring entanglement...').start();
      
      try {
        const client = new ResonNetClient();
        const measurement = await client.measureEntanglement({
          entanglementId,
          property: options.property,
          basis: options.basis
        });
        
        spinner.succeed('Entanglement measurement complete');
        console.log('\n' + chalk.bold.blue('Measurement Results:'));
        console.log(`Entanglement ID:  ${measurement.entanglementId}`);
        console.log(`Measurement Time: ${measurement.timestamp}`);
        console.log(`Basis Used:       ${measurement.basis}`);
        
        if (measurement.strength !== undefined) {
          console.log(`Strength:         ${getStrengthColor(measurement.strength)}`);
        }
        
        if (measurement.coherence !== undefined) {
          console.log(`Coherence:        ${measurement.coherence.toFixed(4)}`);
        }
        
        if (measurement.fidelity !== undefined) {
          console.log(`Fidelity:         ${measurement.fidelity.toFixed(4)}`);
        }
        
        if (measurement.concurrence !== undefined) {
          console.log(`Concurrence:      ${measurement.concurrence.toFixed(4)}`);
        }
        
        if (measurement.bellViolation !== undefined) {
          console.log(`Bell Violation:   ${measurement.bellViolation.toFixed(4)}`);
          if (measurement.bellViolation > 2.0) {
            console.log(chalk.green('  ✓ Quantum entanglement confirmed'));
          } else {
            console.log(chalk.yellow('  ⚠ Classical correlation detected'));
          }
        }
        
        if (measurement.decoherenceRate !== undefined) {
          console.log(`Decoherence Rate: ${measurement.decoherenceRate.toFixed(6)}/s`);
          const halfLife = Math.log(2) / measurement.decoherenceRate;
          console.log(`Half-life:        ${halfLife.toFixed(2)}s`);
        }
        
        if (measurement.uncertainty) {
          console.log('\n' + chalk.bold.cyan('Measurement Uncertainty:'));
          Object.entries(measurement.uncertainty).forEach(([prop, value]) => {
            console.log(`  ${prop}: ±${value.toFixed(6)}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to measure entanglement');
        output.error(error.message);
        process.exit(1);
      }
    });

  entangleCmd
    .command('topology')
    .description('Show network entanglement topology')
    .option('-d, --depth <levels>', 'Maximum depth to display', '3')
    .option('-m, --min-strength <value>', 'Minimum strength to show', '0.5')
    .action(async (options) => {
      const spinner = ora('Analyzing entanglement topology...').start();
      
      try {
        const client = new ResonNetClient();
        const topology = await client.getEntanglementTopology({
          maxDepth: parseInt(options.depth),
          minStrength: parseFloat(options.minStrength)
        });
        
        spinner.succeed('Topology analysis complete');
        console.log('\n' + chalk.bold.blue('Entanglement Network Topology:'));
        console.log(chalk.gray('─'.repeat(60)));
        
        // Display topology tree
        displayTopologyNode(topology.root, 0, options.minStrength);
        
        console.log('\n' + chalk.bold.yellow('Network Statistics:'));
        console.log(`Total Nodes:        ${topology.stats.totalNodes}`);
        console.log(`Total Entanglements: ${topology.stats.totalEntanglements}`);
        console.log(`Average Degree:     ${topology.stats.averageDegree.toFixed(2)}`);
        console.log(`Clustering Coeff:   ${topology.stats.clusteringCoefficient.toFixed(4)}`);
        console.log(`Network Diameter:   ${topology.stats.diameter}`);
        console.log(`Connected Components: ${topology.stats.connectedComponents}`);
        
        if (topology.criticalNodes && topology.criticalNodes.length > 0) {
          console.log('\n' + chalk.bold.red('Critical Nodes (high centrality):'));
          topology.criticalNodes.forEach(node => {
            console.log(`  ${node.id}: centrality ${node.centrality.toFixed(4)}`);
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

  entangleCmd
    .command('purify <entanglementId>')
    .description('Purify entanglement to remove decoherence')
    .option('-r, --rounds <count>', 'Number of purification rounds', '3')
    .option('-p, --protocol <protocol>', 'Purification protocol (bennett, deutsch)', 'bennett')
    .action(async (entanglementId, options) => {
      const spinner = ora('Purifying entanglement...').start();
      
      try {
        const client = new ResonNetClient();
        const result = await client.purifyEntanglement({
          entanglementId,
          rounds: parseInt(options.rounds),
          protocol: options.protocol
        });
        
        spinner.succeed('Entanglement purification complete');
        console.log('\n' + chalk.bold.blue('Purification Result:'));
        console.log(`Entanglement ID:    ${result.entanglementId}`);
        console.log(`Protocol Used:      ${result.protocol}`);
        console.log(`Rounds Completed:   ${result.roundsCompleted}/${result.roundsRequested}`);
        console.log(`Original Fidelity:  ${result.originalFidelity.toFixed(4)}`);
        console.log(`Final Fidelity:     ${result.finalFidelity.toFixed(4)}`);
        console.log(`Improvement:        ${chalk.green('+' + (result.finalFidelity - result.originalFidelity).toFixed(4))}`);
        console.log(`Success Rate:       ${result.successRate.toFixed(2)}%`);
        
        if (result.roundDetails) {
          console.log('\n' + chalk.bold.cyan('Round Details:'));
          result.roundDetails.forEach((round, index) => {
            console.log(`  Round ${index + 1}: ${round.fidelityBefore.toFixed(4)} → ${round.fidelityAfter.toFixed(4)} (${round.success ? '✓' : '✗'})`);
          });
        }
        
        if (result.resourceUsage) {
          console.log('\n' + chalk.bold.yellow('Resource Usage:'));
          console.log(`  Ancilla Pairs:    ${result.resourceUsage.ancillaPairs}`);
          console.log(`  Operations:       ${result.resourceUsage.operations}`);
          console.log(`  Time:             ${result.resourceUsage.timeMs}ms`);
        }
      } catch (error) {
        spinner.fail('Failed to purify entanglement');
        output.error(error.message);
        process.exit(1);
      }
    });

  return entangleCmd;
}

// Helper functions
function getStrengthColor(strength) {
  const strengthStr = strength.toFixed(4);
  if (strength >= 0.95) return chalk.green.bold(strengthStr);
  if (strength >= 0.85) return chalk.green(strengthStr);
  if (strength >= 0.7) return chalk.yellow(strengthStr);
  if (strength >= 0.5) return chalk.red(strengthStr);
  return chalk.red.bold(strengthStr);
}

function displayTopologyNode(node, depth, minStrength, prefix = '') {
  const indent = '  '.repeat(depth);
  const strengthColor = getStrengthColor(node.averageStrength || 0);
  
  console.log(`${indent}${prefix}${chalk.cyan(node.id)} ${strengthColor} (${node.connections || 0} connections)`);
  
  if (node.children && depth < 3) {
    node.children.forEach((child, index) => {
      const isLast = index === node.children.length - 1;
      const childPrefix = isLast ? '└─ ' : '├─ ';
      displayTopologyNode(child, depth + 1, minStrength, childPrefix);
    });
  }
}