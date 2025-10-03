import { Command } from 'commander';
import chalk from 'chalk';
import { watchManager, WatchManager } from '../lib/websocket.js';

export function createWatchCommand() {
  const watchCmd = new Command('watch')
    .alias('w')
    .description('Real-time monitoring commands');

  watchCmd
    .command('blocks')
    .description('Watch for new blocks')
    .option('-v, --verbose', 'Show detailed block information')
    .action(async (options) => {
      console.log(chalk.blue('🔍 Watching for new blocks... (Press Ctrl+C to stop)'));
      
      try {
        await watchManager.start();
        
        const handler = options.verbose ? 
          (block) => {
            console.log(chalk.blue(`\n📦 Block #${block.number}`));
            console.log(`  Hash:         ${block.hash}`);
            console.log(`  Parent:       ${block.parentHash}`);
            console.log(`  Timestamp:    ${block.timestamp}`);
            console.log(`  Transactions: ${block.transactions.length}`);
            console.log(`  Gas Used:     ${block.gasUsed}`);
            console.log(`  Validator:    ${block.validator}`);
            if (block.quantumSignature) {
              console.log(`  Quantum Sig:  ${block.quantumSignature.substring(0, 20)}...`);
            }
          } :
          WatchManager.createBlockHandler();
        
        watchManager.addWatch('newBlocks', handler);
        
        // Handle graceful shutdown
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping block watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start block watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('transactions')
    .description('Watch for new transactions')
    .option('-f, --filter <type>', 'Filter by transaction type')
    .option('-a, --address <address>', 'Filter by address')
    .action(async (options) => {
      console.log(chalk.blue('🔍 Watching for new transactions... (Press Ctrl+C to stop)'));
      
      try {
        await watchManager.start();
        
        const handler = (tx) => {
          // Apply filters
          if (options.filter && tx.type !== options.filter) return;
          if (options.address && tx.from !== options.address && tx.to !== options.address) return;
          
          console.log(chalk.cyan(`💸 Transaction ${tx.hash.substring(0, 10)}...`));
          console.log(`  From:    ${tx.from.substring(0, 12)}...`);
          console.log(`  To:      ${tx.to.substring(0, 12)}...`);
          console.log(`  Value:   ${tx.value} RESO`);
          console.log(`  Type:    ${tx.type}`);
          console.log(`  Status:  ${tx.status === 'success' ? chalk.green('✓') : chalk.red('✗')} ${tx.status}`);
          console.log('');
        };
        
        watchManager.addWatch('newTransactions', handler, {
          filter: options.filter,
          address: options.address
        });
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping transaction watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start transaction watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('quantum')
    .description('Watch quantum field coherence changes')
    .option('-t, --threshold <value>', 'Alert threshold for coherence changes', '5.0')
    .action(async (options) => {
      console.log(chalk.blue('🔍 Watching quantum field coherence... (Press Ctrl+C to stop)'));
      
      try {
        await watchManager.start();
        
        let lastCoherence = null;
        const threshold = parseFloat(options.threshold);
        
        const handler = (coherence) => {
          const change = lastCoherence ? coherence.value - lastCoherence : 0;
          const changeStr = change !== 0 ? 
            (change > 0 ? chalk.green(`+${change.toFixed(2)}%`) : chalk.red(`${change.toFixed(2)}%`)) : '';
          
          console.log(chalk.blue('🌊 Quantum Coherence:'), 
                      getCoherenceColor(coherence.value)(`${coherence.value.toFixed(2)}%`),
                      changeStr,
                      chalk.gray(`anchors: ${coherence.anchors}`));
          
          // Alert on significant changes
          if (Math.abs(change) >= threshold) {
            console.log(chalk.yellow(`⚠️  Significant coherence change detected: ${change.toFixed(2)}%`));
          }
          
          // Show resonance field if available
          if (coherence.resonanceField) {
            const fields = Object.entries(coherence.resonanceField)
              .map(([field, strength]) => `${field}: ${strength.toFixed(1)}%`)
              .join(', ');
            console.log(chalk.gray(`   Fields: ${fields}`));
          }
          
          lastCoherence = coherence.value;
        };
        
        watchManager.addWatch('quantumCoherence', handler);
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping quantum watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start quantum watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('validators')
    .description('Watch validator network changes')
    .option('-s, --status <status>', 'Filter by validator status')
    .action(async (options) => {
      console.log(chalk.blue('🔍 Watching validator network... (Press Ctrl+C to stop)'));
      
      try {
        await watchManager.start();
        
        const handler = (validator) => {
          if (options.status && validator.status !== options.status) return;
          
          const statusColor = validator.status === 'active' ? chalk.green : 
                             validator.status === 'inactive' ? chalk.yellow : chalk.red;
          
          console.log(chalk.blue('👥 Validator Update:'));
          console.log(`  Address:    ${validator.address}`);
          console.log(`  Status:     ${statusColor(validator.status)}`);
          console.log(`  Stake:      ${validator.stake} RESO`);
          console.log(`  Uptime:     ${validator.uptime}%`);
          console.log(`  Event:      ${validator.event}`);
          console.log(`  Timestamp:  ${validator.timestamp}`);
          console.log('');
        };
        
        watchManager.addWatch('validatorUpdates', handler, {
          status: options.status
        });
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping validator watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start validator watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('domains')
    .description('Watch domain hierarchy changes')
    .option('-d, --domain <name>', 'Watch specific domain')
    .action(async (options) => {
      const watchTarget = options.domain ? `domain "${options.domain}"` : 'all domains';
      console.log(chalk.blue(`🔍 Watching ${watchTarget}... (Press Ctrl+C to stop)`));
      
      try {
        await watchManager.start();
        
        const handler = (domain) => {
          console.log(chalk.blue('🏗️  Domain Change:'));
          console.log(`  Name:       ${domain.name}`);
          console.log(`  Parent:     ${domain.parent || 'root'}`);
          console.log(`  Action:     ${getActionColor(domain.action)}`);
          console.log(`  Timestamp:  ${domain.timestamp}`);
          
          if (domain.metadata) {
            console.log(`  Metadata:   ${JSON.stringify(domain.metadata)}`);
          }
          console.log('');
        };
        
        watchManager.addWatch('domainChanges', handler, {
          domain: options.domain
        });
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping domain watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start domain watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('identities')
    .description('Watch identity events')
    .option('-i, --identity <did>', 'Watch specific identity')
    .action(async (options) => {
      const watchTarget = options.identity ? `identity "${options.identity}"` : 'all identities';
      console.log(chalk.blue(`🔍 Watching ${watchTarget}... (Press Ctrl+C to stop)`));
      
      try {
        await watchManager.start();
        
        const handler = (identity) => {
          console.log(chalk.blue('👤 Identity Event:'));
          console.log(`  DID:        ${identity.did}`);
          console.log(`  Event:      ${getEventColor(identity.event)}`);
          console.log(`  Timestamp:  ${identity.timestamp}`);
          
          if (identity.details) {
            console.log(`  Details:    ${JSON.stringify(identity.details)}`);
          }
          console.log('');
        };
        
        watchManager.addWatch('identityEvents', handler, {
          did: options.identity
        });
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping identity watcher...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start identity watcher:'), error.message);
        process.exit(1);
      }
    });

  watchCmd
    .command('all')
    .description('Watch all network events')
    .option('-q, --quiet', 'Reduce output verbosity')
    .action(async (options) => {
      console.log(chalk.blue('🔍 Watching all network events... (Press Ctrl+C to stop)'));
      
      try {
        await watchManager.start();
        
        // Add all watchers with compact handlers
        if (!options.quiet) {
          watchManager.addWatch('newBlocks', WatchManager.createBlockHandler());
          watchManager.addWatch('newTransactions', WatchManager.createTransactionHandler());
        }
        
        watchManager.addWatch('quantumCoherence', WatchManager.createQuantumCoherenceHandler());
        watchManager.addWatch('validatorUpdates', WatchManager.createValidatorHandler());
        watchManager.addWatch('domainChanges', WatchManager.createDomainHandler());
        watchManager.addWatch('identityEvents', WatchManager.createIdentityHandler());
        
        process.on('SIGINT', () => {
          console.log(chalk.yellow('\n⏹️  Stopping all watchers...'));
          watchManager.stop();
          process.exit(0);
        });
        
      } catch (error) {
        console.error(chalk.red('✗ Failed to start watchers:'), error.message);
        process.exit(1);
      }
    });

  return watchCmd;
}

// Helper functions
function getCoherenceColor(value) {
  if (value >= 95) return chalk.green;
  if (value >= 90) return chalk.yellow;
  if (value >= 80) return chalk.red;
  return chalk.red.bold;
}

function getActionColor(action) {
  switch (action) {
    case 'created': return chalk.green(action);
    case 'updated': return chalk.yellow(action);
    case 'deleted': return chalk.red(action);
    default: return action;
  }
}

function getEventColor(event) {
  switch (event) {
    case 'created': return chalk.green(event);
    case 'updated': return chalk.yellow(event);
    case 'verified': return chalk.blue(event);
    case 'revoked': return chalk.red(event);
    default: return event;
  }
}