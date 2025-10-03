import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createMemoryCommand() {
  const memoryCmd = new Command('memory')
    .alias('mem')
    .description('Holographic memory operations');

  memoryCmd
    .command('encode <data>')
    .description('Encode data as holographic memory fragment')
    .option('-p, --primes <count>', 'Number of prime coefficients', '8')
    .option('-r, --redundancy <factor>', 'Redundancy factor for fault tolerance', '3')
    .option('-c, --coherence <threshold>', 'Minimum coherence threshold', '0.85')
    .action(async (data, options) => {
      const spinner = ora('Encoding holographic memory...').start();
      
      try {
        const client = new ResonNetClient();
        const fragment = await client.encodeHolographicMemory({
          data,
          primeCount: parseInt(options.primes),
          redundancy: parseInt(options.redundancy),
          coherenceThreshold: parseFloat(options.coherence)
        });
        
        spinner.succeed('Memory encoded successfully');
        console.log('\n' + chalk.bold.blue('Holographic Memory Fragment:'));
        console.log(`Fragment ID:      ${fragment.id}`);
        console.log(`Data Size:        ${fragment.originalSize} bytes`);
        console.log(`Encoded Size:     ${fragment.encodedSize} coefficients`);
        console.log(`Prime Basis:      ${fragment.primeBasis.join(', ')}`);
        console.log(`Coherence:        ${fragment.coherence.toFixed(4)}`);
        console.log(`Redundancy:       ${fragment.redundancy}x`);
        
        if (fragment.coefficients && fragment.coefficients.length <= 10) {
          console.log('\n' + chalk.bold.cyan('Prime Coefficients:'));
          fragment.coefficients.forEach((coeff, index) => {
            console.log(`  p${fragment.primeBasis[index]}: ${coeff.amplitude.toFixed(4)} ∠ ${coeff.phase.toFixed(2)}°`);
          });
        }
        
        console.log('\n' + chalk.bold.yellow('Holographic Properties:'));
        console.log(`  Reconstruction Threshold: ${fragment.reconstructionThreshold} fragments`);
        console.log(`  Information Density:      ${fragment.informationDensity.toFixed(2)} bits/prime`);
        console.log(`  Entropy:                  ${fragment.entropy.toFixed(4)}`);
      } catch (error) {
        spinner.fail('Failed to encode memory');
        output.error(error.message);
        process.exit(1);
      }
    });

  memoryCmd
    .command('decode <fragmentId>')
    .description('Decode holographic memory fragment')
    .option('-f, --fragments <ids>', 'Additional fragment IDs for reconstruction (comma-separated)')
    .action(async (fragmentId, options) => {
      const spinner = ora('Decoding holographic memory...').start();
      
      try {
        const client = new ResonNetClient();
        const fragmentIds = [fragmentId];
        if (options.fragments) {
          fragmentIds.push(...options.fragments.split(','));
        }
        
        const decoded = await client.decodeHolographicMemory({
          fragmentIds
        });
        
        spinner.succeed('Memory decoded successfully');
        console.log('\n' + chalk.bold.blue('Decoded Memory:'));
        console.log(`Data:             "${decoded.data}"`);
        console.log(`Reconstruction:   ${decoded.reconstructionQuality.toFixed(4)}`);
        console.log(`Fragments Used:   ${decoded.fragmentsUsed}/${decoded.fragmentsAvailable}`);
        console.log(`Fidelity:         ${decoded.fidelity.toFixed(4)}`);
        
        if (decoded.missingFragments && decoded.missingFragments.length > 0) {
          console.log('\n' + chalk.bold.yellow('Missing Fragments:'));
          decoded.missingFragments.forEach(id => {
            console.log(`  ${id}`);
          });
        }
        
        if (decoded.reconstructionQuality < 0.95) {
          console.log('\n' + chalk.bold.red('⚠️  Low reconstruction quality - consider obtaining more fragments'));
        }
      } catch (error) {
        spinner.fail('Failed to decode memory');
        output.error(error.message);
        process.exit(1);
      }
    });

  memoryCmd
    .command('teleport <fragmentId> <targetNode>')
    .description('Teleport memory fragment to target node using quantum entanglement')
    .option('-v, --verify', 'Verify teleportation fidelity')
    .option('-f, --force', 'Force teleportation even with weak entanglement')
    .action(async (fragmentId, targetNode, options) => {
      const spinner = ora('Initiating memory teleportation...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Check entanglement strength first
        const entanglement = await client.getEntanglementStrength(targetNode);
        if (entanglement < 0.85 && !options.force) {
          spinner.fail('Insufficient entanglement strength for teleportation');
          console.log(chalk.yellow(`Current entanglement: ${entanglement.toFixed(4)} (minimum: 0.85)`));
          console.log(chalk.gray('Use --force to attempt anyway, or strengthen entanglement first'));
          return;
        }
        
        const result = await client.teleportMemoryFragment({
          fragmentId,
          targetNode,
          verify: options.verify,
          force: options.force
        });
        
        spinner.succeed('Memory teleportation complete');
        console.log('\n' + chalk.bold.blue('Teleportation Result:'));
        console.log(`Fragment ID:      ${result.fragmentId}`);
        console.log(`Target Node:      ${result.targetNode}`);
        console.log(`Entanglement:     ${result.entanglementStrength.toFixed(4)}`);
        console.log(`Teleport Time:    ${result.teleportTime}ms`);
        console.log(`Fidelity:         ${result.fidelity.toFixed(4)}`);
        console.log(`Status:           ${result.success ? chalk.green('✓ Success') : chalk.red('✗ Failed')}`);
        
        if (result.measurements) {
          console.log('\n' + chalk.bold.cyan('Bell Measurements:'));
          result.measurements.forEach((measurement, index) => {
            console.log(`  Measurement ${index + 1}: ${measurement.basis} → ${measurement.result} (confidence: ${measurement.confidence.toFixed(3)})`);
          });
        }
        
        if (options.verify && result.verification) {
          console.log('\n' + chalk.bold.yellow('Verification:'));
          console.log(`  Original Hash:    ${result.verification.originalHash}`);
          console.log(`  Teleported Hash:  ${result.verification.teleportedHash}`);
          console.log(`  Match:            ${result.verification.match ? chalk.green('✓') : chalk.red('✗')}`);
        }
      } catch (error) {
        spinner.fail('Failed to teleport memory');
        output.error(error.message);
        process.exit(1);
      }
    });

  memoryCmd
    .command('fragments')
    .description('List available memory fragments')
    .option('-n, --node <nodeId>', 'Filter by node ID')
    .option('-c, --coherence <min>', 'Minimum coherence threshold', '0.0')
    .action(async (options) => {
      const spinner = ora('Fetching memory fragments...').start();
      
      try {
        const client = new ResonNetClient();
        const fragments = await client.listMemoryFragments({
          nodeId: options.node,
          minCoherence: parseFloat(options.coherence)
        });
        
        spinner.succeed('Memory fragments retrieved');
        
        if (fragments.length === 0) {
          console.log(chalk.yellow('No memory fragments found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Memory Fragments (${fragments.length}):`));
        console.log(chalk.gray('─'.repeat(80)));
        
        fragments.forEach(fragment => {
          const coherenceColor = fragment.coherence >= 0.9 ? chalk.green : 
                                fragment.coherence >= 0.7 ? chalk.yellow : chalk.red;
          
          console.log(`${chalk.cyan(fragment.id.substring(0, 12))}... ${coherenceColor(fragment.coherence.toFixed(3))} ${chalk.gray(fragment.node)}`);
          console.log(`  Size: ${fragment.size} bytes | Primes: ${fragment.primeCount} | Age: ${fragment.age}ms`);
          
          if (fragment.entanglements && fragment.entanglements.length > 0) {
            const entangled = fragment.entanglements.map(e => e.node).join(', ');
            console.log(`  Entangled: ${chalk.magenta(entangled)}`);
          }
          console.log('');
        });
        
        // Summary statistics
        const avgCoherence = fragments.reduce((sum, f) => sum + f.coherence, 0) / fragments.length;
        const totalSize = fragments.reduce((sum, f) => sum + f.size, 0);
        
        console.log(chalk.bold.yellow('Summary:'));
        console.log(`  Total Size:       ${totalSize} bytes`);
        console.log(`  Average Coherence: ${avgCoherence.toFixed(4)}`);
        console.log(`  High Coherence:   ${fragments.filter(f => f.coherence >= 0.9).length} fragments`);
      } catch (error) {
        spinner.fail('Failed to list memory fragments');
        output.error(error.message);
        process.exit(1);
      }
    });

  memoryCmd
    .command('reconstruct <pattern>')
    .description('Reconstruct data from partial memory fragments')
    .option('-t, --threshold <value>', 'Reconstruction quality threshold', '0.95')
    .option('-m, --max-fragments <count>', 'Maximum fragments to use', '10')
    .action(async (pattern, options) => {
      const spinner = ora('Reconstructing from memory fragments...').start();
      
      try {
        const client = new ResonNetClient();
        const reconstruction = await client.reconstructFromFragments({
          pattern,
          qualityThreshold: parseFloat(options.threshold),
          maxFragments: parseInt(options.maxFragments)
        });
        
        spinner.succeed('Memory reconstruction complete');
        console.log('\n' + chalk.bold.blue('Reconstruction Result:'));
        console.log(`Pattern:          "${pattern}"`);
        console.log(`Quality:          ${reconstruction.quality.toFixed(4)}`);
        console.log(`Fragments Used:   ${reconstruction.fragmentsUsed}`);
        console.log(`Confidence:       ${reconstruction.confidence.toFixed(4)}`);
        
        if (reconstruction.quality >= parseFloat(options.threshold)) {
          console.log(`\nReconstructed Data: ${chalk.green('"' + reconstruction.data + '"')}`);
        } else {
          console.log(`\n${chalk.yellow('⚠️  Reconstruction quality below threshold')}`);
          console.log(`Partial Data: ${chalk.gray('"' + reconstruction.partialData + '"')}`);
        }
        
        if (reconstruction.alternatives && reconstruction.alternatives.length > 0) {
          console.log('\n' + chalk.bold.cyan('Alternative Reconstructions:'));
          reconstruction.alternatives.forEach((alt, index) => {
            console.log(`  ${index + 1}. "${alt.data}" (quality: ${alt.quality.toFixed(4)})`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to reconstruct memory');
        output.error(error.message);
        process.exit(1);
      }
    });

  memoryCmd
    .command('sync')
    .description('Synchronize memory fragments across the network')
    .option('-f, --force', 'Force synchronization even with low coherence')
    .action(async (options) => {
      const spinner = ora('Synchronizing memory network...').start();
      
      try {
        const client = new ResonNetClient();
        const syncResult = await client.synchronizeMemoryNetwork({
          force: options.force
        });
        
        spinner.succeed('Memory synchronization complete');
        console.log('\n' + chalk.bold.blue('Synchronization Result:'));
        console.log(`Nodes Synchronized: ${syncResult.nodesSynced}`);
        console.log(`Fragments Synced:   ${syncResult.fragmentsSynced}`);
        console.log(`Sync Time:          ${syncResult.syncTime}ms`);
        console.log(`Network Coherence:  ${syncResult.networkCoherence.toFixed(4)}`);
        console.log(`Status:             ${syncResult.success ? chalk.green('✓ Success') : chalk.red('✗ Failed')}`);
        
        if (syncResult.conflicts && syncResult.conflicts.length > 0) {
          console.log('\n' + chalk.bold.yellow('Conflicts Resolved:'));
          syncResult.conflicts.forEach(conflict => {
            console.log(`  Fragment ${conflict.fragmentId}: ${conflict.resolution}`);
          });
        }
        
        if (syncResult.improvements) {
          console.log('\n' + chalk.bold.green('Network Improvements:'));
          console.log(`  Coherence Gain:   +${syncResult.improvements.coherenceGain.toFixed(4)}`);
          console.log(`  Entropy Reduction: -${syncResult.improvements.entropyReduction.toFixed(4)}`);
          console.log(`  New Entanglements: ${syncResult.improvements.newEntanglements}`);
        }
      } catch (error) {
        spinner.fail('Failed to synchronize memory');
        output.error(error.message);
        process.exit(1);
      }
    });

  return memoryCmd;
}