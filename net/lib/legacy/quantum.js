import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createQuantumCommand() {
  const quantumCmd = new Command('quantum')
    .alias('q')
    .description('Quantum field operations');

  quantumCmd
    .command('coherence')
    .description('Show quantum field coherence')
    .option('-r, --region <region>', 'Specific region to measure')
    .option('-d, --detailed', 'Show detailed coherence breakdown')
    .action(async (options) => {
      const spinner = ora('Measuring quantum coherence...').start();
      
      try {
        const client = new ResonNetClient();
        const coherence = await client.getQuantumCoherence({
          region: options.region,
          detailed: options.detailed
        });
        
        spinner.succeed('Quantum coherence measured');
        output.printQuantumCoherence(coherence);
        
        if (options.detailed && coherence.breakdown) {
          console.log('\n' + chalk.bold.cyan('Detailed Coherence Breakdown:'));
          Object.entries(coherence.breakdown).forEach(([component, value]) => {
            const color = getCoherenceColor(value);
            console.log(`  ${component.padEnd(20)}: ${color(value.toFixed(4))}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to measure coherence');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('resonance <did>')
    .description('Get quantum resonance for an identity')
    .option('-h, --history <days>', 'Show resonance history for N days', '7')
    .action(async (did, options) => {
      const spinner = ora('Calculating resonance...').start();
      
      try {
        const client = new ResonNetClient();
        const resonance = await client.getQuantumResonance(did, {
          includeHistory: options.history > 0,
          historyDays: parseInt(options.history)
        });
        
        spinner.succeed('Resonance calculated');
        console.log('\n' + chalk.bold.blue(`Quantum Resonance for ${did}:`));
        console.log(`Current Value:    ${getResonanceColor(resonance.current)}`);
        console.log(`Stability:        ${getStabilityColor(resonance.stability)}`);
        console.log(`Frequency:        ${resonance.frequency} Hz`);
        console.log(`Phase:            ${resonance.phase}°`);
        console.log(`Amplitude:        ${resonance.amplitude}`);
        
        if (resonance.entanglements && resonance.entanglements.length > 0) {
          console.log('\n' + chalk.bold.magenta('Quantum Entanglements:'));
          resonance.entanglements.forEach(entanglement => {
            console.log(`  ${entanglement.target}: ${entanglement.strength.toFixed(4)}`);
          });
        }
        
        if (options.history > 0 && resonance.history) {
          console.log('\n' + chalk.bold.yellow(`Resonance History (${options.history} days):`));
          resonance.history.forEach(entry => {
            console.log(`  ${entry.date}: ${entry.value.toFixed(4)}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to calculate resonance');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('entangle <did1> <did2>')
    .description('Create quantum entanglement between two identities')
    .option('-s, --strength <strength>', 'Entanglement strength (0.0-1.0)', '0.5')
    .option('-t, --type <type>', 'Entanglement type (symmetric, asymmetric)', 'symmetric')
    .action(async (did1, did2, options) => {
      const spinner = ora('Creating quantum entanglement...').start();
      
      try {
        const client = new ResonNetClient();
        const entanglement = await client.createQuantumEntanglement({
          identity1: did1,
          identity2: did2,
          strength: parseFloat(options.strength),
          type: options.type
        });
        
        spinner.succeed('Quantum entanglement created');
        console.log('\n' + chalk.bold.blue('Entanglement Created:'));
        console.log(`Identity 1:   ${entanglement.identity1}`);
        console.log(`Identity 2:   ${entanglement.identity2}`);
        console.log(`Strength:     ${entanglement.strength}`);
        console.log(`Type:         ${entanglement.type}`);
        console.log(`Created:      ${entanglement.timestamp}`);
        console.log(`ID:           ${entanglement.id}`);
      } catch (error) {
        spinner.fail('Failed to create entanglement');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('field')
    .description('Show quantum field status')
    .option('-m, --metrics', 'Include detailed field metrics')
    .action(async (options) => {
      const spinner = ora('Analyzing quantum field...').start();
      
      try {
        const client = new ResonNetClient();
        const field = await client.getQuantumField({
          includeMetrics: options.metrics
        });
        
        spinner.succeed('Quantum field analyzed');
        console.log('\n' + chalk.bold.blue('Quantum Field Status:'));
        console.log(`Overall Health:   ${getHealthColor(field.health)}`);
        console.log(`Energy Level:     ${field.energyLevel.toFixed(2)} QU`);
        console.log(`Stability Index:  ${field.stabilityIndex.toFixed(4)}`);
        console.log(`Active Nodes:     ${field.activeNodes}`);
        console.log(`Entanglements:    ${field.totalEntanglements}`);
        
        if (options.metrics && field.metrics) {
          console.log('\n' + chalk.bold.cyan('Field Metrics:'));
          console.log(`  Coherence Variance:    ${field.metrics.coherenceVariance.toFixed(6)}`);
          console.log(`  Resonance Frequency:   ${field.metrics.resonanceFrequency} Hz`);
          console.log(`  Phase Synchronization: ${field.metrics.phaseSynchronization.toFixed(4)}`);
          console.log(`  Quantum Noise Level:   ${field.metrics.noiseLevel.toFixed(4)}`);
          console.log(`  Field Density:         ${field.metrics.density.toFixed(2)} nodes/QU³`);
        }
        
        if (field.regions && field.regions.length > 0) {
          console.log('\n' + chalk.bold.yellow('Regional Status:'));
          field.regions.forEach(region => {
            console.log(`  ${region.name}: ${getHealthColor(region.health)} (${region.nodeCount} nodes)`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to analyze quantum field');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('sync')
    .description('Synchronize with quantum field')
    .option('-f, --force', 'Force synchronization even if field is unstable')
    .action(async (options) => {
      const spinner = ora('Synchronizing with quantum field...').start();
      
      try {
        const client = new ResonNetClient();
        const syncResult = await client.synchronizeQuantumField({
          force: options.force
        });
        
        spinner.succeed('Quantum field synchronization complete');
        console.log('\n' + chalk.bold.blue('Synchronization Result:'));
        console.log(`Status:           ${syncResult.success ? chalk.green('Success') : chalk.red('Failed')}`);
        console.log(`Sync Time:        ${syncResult.syncTime}ms`);
        console.log(`Nodes Synced:     ${syncResult.nodesSynced}`);
        console.log(`Phase Drift:      ${syncResult.phaseDrift.toFixed(6)}°`);
        
        if (syncResult.warnings && syncResult.warnings.length > 0) {
          console.log('\n' + chalk.bold.yellow('Warnings:'));
          syncResult.warnings.forEach(warning => {
            console.log(`  ${warning}`);
          });
        }
        
        if (syncResult.errors && syncResult.errors.length > 0) {
          console.log('\n' + chalk.bold.red('Errors:'));
          syncResult.errors.forEach(error => {
            console.log(`  ${error}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to synchronize quantum field');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('measure <target>')
    .description('Perform quantum measurement on target')
    .option('-t, --type <type>', 'Measurement type (position, momentum, spin)', 'position')
    .option('-p, --precision <precision>', 'Measurement precision', '0.001')
    .action(async (target, options) => {
      const spinner = ora(`Performing quantum measurement on ${target}...`).start();
      
      try {
        const client = new ResonNetClient();
        const measurement = await client.performQuantumMeasurement({
          target,
          type: options.type,
          precision: parseFloat(options.precision)
        });
        
        spinner.succeed('Quantum measurement complete');
        console.log('\n' + chalk.bold.blue('Measurement Result:'));
        console.log(`Target:       ${measurement.target}`);
        console.log(`Type:         ${measurement.type}`);
        console.log(`Value:        ${measurement.value}`);
        console.log(`Uncertainty:  ±${measurement.uncertainty}`);
        console.log(`Confidence:   ${measurement.confidence}%`);
        console.log(`Timestamp:    ${measurement.timestamp}`);
        
        if (measurement.waveFunction) {
          console.log('\n' + chalk.bold.cyan('Wave Function Collapse:'));
          console.log(`  Before:  ${measurement.waveFunction.before}`);
          console.log(`  After:   ${measurement.waveFunction.after}`);
          console.log(`  Entropy: ${measurement.waveFunction.entropy.toFixed(6)}`);
        }
      } catch (error) {
        spinner.fail('Failed to perform quantum measurement');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('tunnel <from> <to>')
    .description('Create quantum tunnel between two points')
    .option('-s, --stability <level>', 'Tunnel stability level (0.0-1.0)', '0.8')
    .option('-b, --bandwidth <mbps>', 'Tunnel bandwidth in Mbps', '100')
    .action(async (from, to, options) => {
      const spinner = ora('Creating quantum tunnel...').start();
      
      try {
        const client = new ResonNetClient();
        const tunnel = await client.createQuantumTunnel({
          from,
          to,
          stability: parseFloat(options.stability),
          bandwidth: parseInt(options.bandwidth)
        });
        
        spinner.succeed('Quantum tunnel created');
        console.log('\n' + chalk.bold.blue('Quantum Tunnel Established:'));
        console.log(`From:         ${tunnel.from}`);
        console.log(`To:           ${tunnel.to}`);
        console.log(`Tunnel ID:    ${tunnel.id}`);
        console.log(`Stability:    ${getStabilityColor(tunnel.stability)}`);
        console.log(`Bandwidth:    ${tunnel.bandwidth} Mbps`);
        console.log(`Latency:      ${tunnel.latency}ms`);
        console.log(`Status:       ${tunnel.status}`);
        
        if (tunnel.quantumProperties) {
          console.log('\n' + chalk.bold.cyan('Quantum Properties:'));
          console.log(`  Entanglement:     ${tunnel.quantumProperties.entanglement.toFixed(4)}`);
          console.log(`  Coherence Time:   ${tunnel.quantumProperties.coherenceTime}ms`);
          console.log(`  Fidelity:         ${tunnel.quantumProperties.fidelity.toFixed(4)}`);
        }
      } catch (error) {
        spinner.fail('Failed to create quantum tunnel');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('teleport <data> <destination>')
    .description('Quantum teleport data to destination')
    .option('-v, --verify', 'Verify teleportation integrity')
    .option('-e, --encrypt', 'Use quantum encryption')
    .action(async (data, destination, options) => {
      const spinner = ora('Initiating quantum teleportation...').start();
      
      try {
        const client = new ResonNetClient();
        const result = await client.quantumTeleport({
          data,
          destination,
          verify: options.verify,
          encrypt: options.encrypt
        });
        
        spinner.succeed('Quantum teleportation complete');
        console.log('\n' + chalk.bold.blue('Teleportation Result:'));
        console.log(`Data Size:        ${result.dataSize} bytes`);
        console.log(`Destination:      ${result.destination}`);
        console.log(`Teleport Time:    ${result.teleportTime}ms`);
        console.log(`Success Rate:     ${result.successRate}%`);
        console.log(`Integrity Check:  ${result.integrityCheck ? chalk.green('✓ Passed') : chalk.red('✗ Failed')}`);
        
        if (options.encrypt && result.encryption) {
          console.log('\n' + chalk.bold.yellow('Encryption Details:'));
          console.log(`  Algorithm:    ${result.encryption.algorithm}`);
          console.log(`  Key Length:   ${result.encryption.keyLength} bits`);
          console.log(`  Quantum Key:  ${result.encryption.quantumKey ? 'Yes' : 'No'}`);
        }
      } catch (error) {
        spinner.fail('Failed to teleport data');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('superposition <identity>')
    .description('Create quantum superposition state for identity')
    .option('-s, --states <count>', 'Number of superposition states', '2')
    .option('-d, --duration <seconds>', 'Superposition duration', '60')
    .action(async (identity, options) => {
      const spinner = ora('Creating quantum superposition...').start();
      
      try {
        const client = new ResonNetClient();
        const superposition = await client.createQuantumSuperposition({
          identity,
          states: parseInt(options.states),
          duration: parseInt(options.duration)
        });
        
        spinner.succeed('Quantum superposition created');
        console.log('\n' + chalk.bold.blue('Superposition State:'));
        console.log(`Identity:         ${superposition.identity}`);
        console.log(`States:           ${superposition.states.length}`);
        console.log(`Duration:         ${superposition.duration}s`);
        console.log(`Coherence:        ${superposition.coherence.toFixed(4)}`);
        console.log(`Collapse Time:    ${superposition.collapseTime}`);
        
        console.log('\n' + chalk.bold.cyan('State Amplitudes:'));
        superposition.states.forEach((state, index) => {
          const probability = Math.pow(state.amplitude, 2) * 100;
          console.log(`  State ${index + 1}: ${state.amplitude.toFixed(4)} (${probability.toFixed(1)}%)`);
        });
        
        if (superposition.observables) {
          console.log('\n' + chalk.bold.magenta('Observable Properties:'));
          Object.entries(superposition.observables).forEach(([property, value]) => {
            console.log(`  ${property}: ${value}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to create superposition');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('decohere <target>')
    .description('Measure quantum decoherence for target')
    .option('-t, --time <seconds>', 'Measurement time window', '10')
    .action(async (target, options) => {
      const spinner = ora('Measuring quantum decoherence...').start();
      
      try {
        const client = new ResonNetClient();
        const decoherence = await client.measureQuantumDecoherence({
          target,
          timeWindow: parseInt(options.time)
        });
        
        spinner.succeed('Decoherence measurement complete');
        console.log('\n' + chalk.bold.blue('Decoherence Analysis:'));
        console.log(`Target:           ${decoherence.target}`);
        console.log(`Decoherence Rate: ${decoherence.rate.toFixed(6)} /s`);
        console.log(`Half-life:        ${decoherence.halfLife.toFixed(2)}s`);
        console.log(`Environment:      ${decoherence.environment}`);
        console.log(`Temperature:      ${decoherence.temperature}K`);
        
        if (decoherence.sources && decoherence.sources.length > 0) {
          console.log('\n' + chalk.bold.yellow('Decoherence Sources:'));
          decoherence.sources.forEach(source => {
            console.log(`  ${source.type}: ${source.contribution.toFixed(2)}% (${source.strength})`);
          });
        }
        
        if (decoherence.mitigation) {
          console.log('\n' + chalk.bold.green('Mitigation Strategies:'));
          decoherence.mitigation.forEach(strategy => {
            console.log(`  ${strategy.method}: ${strategy.effectiveness}% effective`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to measure decoherence');
        output.error(error.message);
        process.exit(1);
      }
    });

  quantumCmd
    .command('error-correct <data>')
    .description('Apply quantum error correction to data')
    .option('-c, --code <type>', 'Error correction code type', 'surface')
    .option('-r, --redundancy <level>', 'Redundancy level', '3')
    .action(async (data, options) => {
      const spinner = ora('Applying quantum error correction...').start();
      
      try {
        const client = new ResonNetClient();
        const correction = await client.applyQuantumErrorCorrection({
          data,
          codeType: options.code,
          redundancy: parseInt(options.redundancy)
        });
        
        spinner.succeed('Quantum error correction applied');
        console.log('\n' + chalk.bold.blue('Error Correction Result:'));
        console.log(`Original Size:    ${correction.originalSize} qubits`);
        console.log(`Encoded Size:     ${correction.encodedSize} qubits`);
        console.log(`Code Type:        ${correction.codeType}`);
        console.log(`Redundancy:       ${correction.redundancy}x`);
        console.log(`Errors Detected:  ${correction.errorsDetected}`);
        console.log(`Errors Corrected: ${correction.errorsCorrected}`);
        console.log(`Success Rate:     ${correction.successRate}%`);
        
        if (correction.syndrome) {
          console.log('\n' + chalk.bold.cyan('Error Syndrome:'));
          console.log(`  Pattern:      ${correction.syndrome.pattern}`);
          console.log(`  Confidence:   ${correction.syndrome.confidence}%`);
          console.log(`  Location:     ${correction.syndrome.location}`);
        }
        
        if (correction.performance) {
          console.log('\n' + chalk.bold.yellow('Performance Metrics:'));
          console.log(`  Threshold:    ${correction.performance.threshold}%`);
          console.log(`  Overhead:     ${correction.performance.overhead}%`);
          console.log(`  Latency:      ${correction.performance.latency}ms`);
        }
      } catch (error) {
        spinner.fail('Failed to apply error correction');
        output.error(error.message);
        process.exit(1);
      }
    });

  return quantumCmd;
}

// Helper functions
function getCoherenceColor(value) {
  if (value >= 0.8) return chalk.green;
  if (value >= 0.6) return chalk.yellow;
  return chalk.red;
}

function getResonanceColor(value) {
  const color = getCoherenceColor(value);
  return color(value.toFixed(4));
}

function getStabilityColor(value) {
  if (value >= 0.9) return chalk.green(value.toFixed(4));
  if (value >= 0.7) return chalk.yellow(value.toFixed(4));
  return chalk.red(value.toFixed(4));
}

function getHealthColor(health) {
  switch (health.toLowerCase()) {
    case 'excellent': return chalk.green(health);
    case 'good': return chalk.green(health);
    case 'fair': return chalk.yellow(health);
    case 'poor': return chalk.red(health);
    case 'critical': return chalk.red.bold(health);
    default: return health;
  }
}