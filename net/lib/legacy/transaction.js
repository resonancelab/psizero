import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createTransactionCommand() {
  const txCmd = new Command('transaction')
    .alias('tx')
    .description('Prime Resonance Network transaction operations');

  txCmd
    .command('create')
    .description('Create a new PRN transaction')
    .option('-t, --type <type>', 'Transaction type (state, compute, memory, entangle)', 'state')
    .option('-f, --from <identity>', 'Source identity')
    .option('-o, --to <identity>', 'Target identity')
    .option('-d, --data <data>', 'Transaction data (JSON or file path)')
    .option('-p, --priority <level>', 'Priority level (low, normal, high, urgent)', 'normal')
    .option('-q, --quantum-signature', 'Use quantum signature')
    .option('--dry-run', 'Simulate transaction without broadcasting')
    .action(async (options) => {
      const spinner = ora('Creating PRN transaction...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Interactive prompts for missing required fields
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
            when: !options.to && options.type !== 'compute',
            validate: input => input.length > 0 || 'Target identity is required'
          },
          {
            type: 'editor',
            name: 'data',
            message: 'Transaction data (JSON):',
            when: !options.data,
            default: JSON.stringify({
              operation: 'example',
              parameters: {}
            }, null, 2)
          }
        ]);
        
        // Merge options with answers
        const txParams = { ...options, ...answers };
        
        // Parse data if it's a JSON string
        let txData;
        try {
          txData = typeof txParams.data === 'string' ? JSON.parse(txParams.data) : txParams.data;
        } catch (error) {
          spinner.fail('Invalid JSON data');
          console.log(chalk.red('Error parsing transaction data:'), error.message);
          return;
        }
        
        const transaction = await client.createTransaction({
          type: txParams.type,
          from: txParams.from,
          to: txParams.to,
          data: txData,
          priority: txParams.priority,
          quantumSignature: txParams.quantumSignature,
          dryRun: txParams.dryRun
        });
        
        if (txParams.dryRun) {
          spinner.succeed('Transaction simulation complete');
          console.log('\n' + chalk.bold.yellow('Simulation Results:'));
        } else {
          spinner.succeed('Transaction created and broadcasted');
          console.log('\n' + chalk.bold.blue('Transaction Details:'));
        }
        
        console.log(`Transaction ID:     ${transaction.id}`);
        console.log(`Type:               ${transaction.type}`);
        console.log(`From:               ${transaction.from}`);
        console.log(`To:                 ${transaction.to || 'N/A'}`);
        console.log(`Priority:           ${getPriorityColor(transaction.priority)}`);
        console.log(`Quantum Signature:  ${transaction.quantumSignature ? '✓' : '✗'}`);
        console.log(`Status:             ${getStatusColor(transaction.status)}`);
        console.log(`Created:            ${transaction.timestamp}`);
        
        if (transaction.primeEncoding) {
          console.log('\n' + chalk.bold.cyan('Prime Encoding:'));
          console.log(`  Base Primes:      ${transaction.primeEncoding.basePrimes.join(', ')}`);
          console.log(`  Encoding Size:    ${transaction.primeEncoding.size} bits`);
          console.log(`  Compression:      ${transaction.primeEncoding.compressionRatio.toFixed(2)}x`);
        }
        
        if (transaction.quantumState) {
          console.log('\n' + chalk.bold.magenta('Quantum State:'));
          console.log(`  Coherence:        ${transaction.quantumState.coherence.toFixed(4)}`);
          console.log(`  Entanglement:     ${transaction.quantumState.entanglement || 'None'}`);
          console.log(`  Phase:            ${transaction.quantumState.phase.toFixed(4)} rad`);
        }
        
        if (transaction.fees) {
          console.log('\n' + chalk.bold.yellow('Transaction Fees:'));
          console.log(`  Base Fee:         ${transaction.fees.base} QU`);
          console.log(`  Priority Fee:     ${transaction.fees.priority} QU`);
          console.log(`  Quantum Fee:      ${transaction.fees.quantum} QU`);
          console.log(`  Total:            ${transaction.fees.total} QU`);
        }
        
        if (transaction.validation) {
          console.log('\n' + chalk.bold.green('Validation:'));
          console.log(`  Prime Verification: ${transaction.validation.primeVerification ? '✓' : '✗'}`);
          console.log(`  Signature Valid:    ${transaction.validation.signatureValid ? '✓' : '✗'}`);
          console.log(`  State Consistent:   ${transaction.validation.stateConsistent ? '✓' : '✗'}`);
        }
        
        if (txParams.dryRun && transaction.estimatedGas) {
          console.log('\n' + chalk.bold.cyan('Resource Estimates:'));
          console.log(`  Computation:      ${transaction.estimatedGas.computation} CU`);
          console.log(`  Memory:           ${transaction.estimatedGas.memory} MU`);
          console.log(`  Network:          ${transaction.estimatedGas.network} NU`);
          console.log(`  Total Cost:       ${transaction.estimatedGas.totalCost} QU`);
        }
      } catch (error) {
        spinner.fail('Failed to create transaction');
        output.error(error.message);
        process.exit(1);
      }
    });

  txCmd
    .command('get <txId>')
    .description('Get transaction details')
    .option('-w, --wait', 'Wait for transaction completion')
    .option('-t, --timeout <seconds>', 'Wait timeout in seconds', '300')
    .action(async (txId, options) => {
      const spinner = ora('Fetching transaction...').start();
      
      try {
        const client = new ResonNetClient();
        let transaction = await client.getTransaction(txId);
        
        if (options.wait && transaction.status === 'pending') {
          spinner.text = 'Waiting for transaction completion...';
          
          const timeout = parseInt(options.timeout) * 1000;
          const startTime = Date.now();
          
          while (transaction.status === 'pending' && (Date.now() - startTime) < timeout) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            transaction = await client.getTransaction(txId);
          }
          
          if (transaction.status === 'pending') {
            spinner.warn('Transaction still pending after timeout');
          } else {
            spinner.succeed('Transaction completed');
          }
        } else {
          spinner.succeed('Transaction retrieved');
        }
        
        console.log('\n' + chalk.bold.blue('Transaction Details:'));
        console.log(`Transaction ID:     ${transaction.id}`);
        console.log(`Type:               ${transaction.type}`);
        console.log(`From:               ${transaction.from}`);
        console.log(`To:                 ${transaction.to || 'N/A'}`);
        console.log(`Status:             ${getStatusColor(transaction.status)}`);
        console.log(`Priority:           ${getPriorityColor(transaction.priority)}`);
        console.log(`Block Height:       ${transaction.blockHeight || 'Pending'}`);
        console.log(`Block Hash:         ${transaction.blockHash || 'Pending'}`);
        console.log(`Created:            ${transaction.timestamp}`);
        console.log(`Confirmed:          ${transaction.confirmedAt || 'Pending'}`);
        
        if (transaction.data) {
          console.log('\n' + chalk.bold.cyan('Transaction Data:'));
          console.log(JSON.stringify(transaction.data, null, 2));
        }
        
        if (transaction.result) {
          console.log('\n' + chalk.bold.green('Execution Result:'));
          if (transaction.result.success) {
            console.log(chalk.green('✓ Success'));
            if (transaction.result.output) {
              console.log('Output:', JSON.stringify(transaction.result.output, null, 2));
            }
          } else {
            console.log(chalk.red('✗ Failed'));
            console.log('Error:', transaction.result.error);
          }
          
          if (transaction.result.gasUsed) {
            console.log(`Gas Used:           ${transaction.result.gasUsed.computation} CU`);
            console.log(`Memory Used:        ${transaction.result.gasUsed.memory} MU`);
            console.log(`Network Used:       ${transaction.result.gasUsed.network} NU`);
          }
        }
        
        if (transaction.quantumMetrics) {
          console.log('\n' + chalk.bold.magenta('Quantum Metrics:'));
          console.log(`Coherence Time:     ${transaction.quantumMetrics.coherenceTime}ms`);
          console.log(`Entanglement Depth: ${transaction.quantumMetrics.entanglementDepth}`);
          console.log(`Phase Stability:    ${transaction.quantumMetrics.phaseStability.toFixed(4)}`);
          console.log(`Decoherence Rate:   ${transaction.quantumMetrics.decoherenceRate.toFixed(6)}/s`);
        }
        
        if (transaction.primeSignature) {
          console.log('\n' + chalk.bold.yellow('Prime Signature:'));
          console.log(`Algorithm:          ${transaction.primeSignature.algorithm}`);
          console.log(`Key Size:           ${transaction.primeSignature.keySize} bits`);
          console.log(`Signature:          ${transaction.primeSignature.signature.substring(0, 64)}...`);
          console.log(`Verification:       ${transaction.primeSignature.verified ? '✓' : '✗'}`);
        }
      } catch (error) {
        spinner.fail('Failed to fetch transaction');
        output.error(error.message);
        process.exit(1);
      }
    });

  txCmd
    .command('list')
    .description('List transactions')
    .option('-f, --from <identity>', 'Filter by sender identity')
    .option('-t, --to <identity>', 'Filter by recipient identity')
    .option('-s, --status <status>', 'Filter by status (pending, confirmed, failed)')
    .option('-T, --type <type>', 'Filter by transaction type')
    .option('-l, --limit <count>', 'Maximum number of transactions', '20')
    .option('-o, --offset <count>', 'Skip number of transactions', '0')
    .option('--sort <field>', 'Sort by field (timestamp, priority, status)', 'timestamp')
    .option('--order <order>', 'Sort order (asc, desc)', 'desc')
    .action(async (options) => {
      const spinner = ora('Fetching transactions...').start();
      
      try {
        const client = new ResonNetClient();
        const transactions = await client.listTransactions({
          from: options.from,
          to: options.to,
          status: options.status,
          type: options.type,
          limit: parseInt(options.limit),
          offset: parseInt(options.offset),
          sort: options.sort,
          order: options.order
        });
        
        spinner.succeed('Transactions retrieved');
        
        if (transactions.length === 0) {
          console.log(chalk.yellow('No transactions found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Transactions (${transactions.length}):`));
        console.log(chalk.gray('─'.repeat(100)));
        
        transactions.forEach(tx => {
          const statusColor = getStatusColor(tx.status);
          const priorityColor = getPriorityColor(tx.priority);
          const age = getRelativeTime(tx.timestamp);
          
          console.log(`${chalk.cyan(tx.id.substring(0, 12))}... ${statusColor} ${priorityColor} ${tx.type}`);
          console.log(`  ${tx.from} → ${tx.to || 'N/A'} | ${age} | Block: ${tx.blockHeight || 'Pending'}`);
          
          if (tx.fees) {
            console.log(`  Fee: ${tx.fees.total} QU | Gas: ${tx.gasUsed || 'N/A'}`);
          }
          
          console.log('');
        });
        
        // Summary statistics
        const statusCounts = transactions.reduce((acc, tx) => {
          acc[tx.status] = (acc[tx.status] || 0) + 1;
          return acc;
        }, {});
        
        const totalFees = transactions.reduce((sum, tx) => sum + (tx.fees?.total || 0), 0);
        
        console.log(chalk.bold.yellow('Summary:'));
        Object.entries(statusCounts).forEach(([status, count]) => {
          console.log(`  ${getStatusColor(status)}: ${count}`);
        });
        console.log(`  Total Fees: ${totalFees} QU`);
      } catch (error) {
        spinner.fail('Failed to list transactions');
        output.error(error.message);
        process.exit(1);
      }
    });

  txCmd
    .command('cancel <txId>')
    .description('Cancel a pending transaction')
    .option('-f, --force', 'Force cancellation even if partially processed')
    .action(async (txId, options) => {
      const spinner = ora('Cancelling transaction...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Check transaction status first
        const transaction = await client.getTransaction(txId);
        
        if (transaction.status !== 'pending') {
          spinner.fail('Transaction cannot be cancelled');
          console.log(chalk.red(`Transaction status is '${transaction.status}', only pending transactions can be cancelled`));
          return;
        }
        
        if (!options.force && transaction.partiallyProcessed) {
          const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: 'Transaction is partially processed. Force cancellation?',
            default: false
          }]);
          
          if (!confirm) {
            spinner.stop();
            console.log(chalk.yellow('Cancellation aborted'));
            return;
          }
        }
        
        const result = await client.cancelTransaction({
          transactionId: txId,
          force: options.force
        });
        
        spinner.succeed('Transaction cancelled');
        console.log('\n' + chalk.bold.blue('Cancellation Result:'));
        console.log(`Transaction ID:     ${result.transactionId}`);
        console.log(`Status:             ${getStatusColor(result.newStatus)}`);
        console.log(`Cancelled At:       ${result.cancelledAt}`);
        console.log(`Refund Amount:      ${result.refundAmount} QU`);
        
        if (result.partialExecution) {
          console.log('\n' + chalk.bold.yellow('Partial Execution:'));
          console.log(`Steps Completed:    ${result.partialExecution.stepsCompleted}`);
          console.log(`Resources Used:     ${result.partialExecution.resourcesUsed} QU`);
          console.log(`State Changes:      ${result.partialExecution.stateChanges ? 'Yes' : 'No'}`);
        }
      } catch (error) {
        spinner.fail('Failed to cancel transaction');
        output.error(error.message);
        process.exit(1);
      }
    });

  txCmd
    .command('replay <txId>')
    .description('Replay a transaction for debugging')
    .option('-s, --step', 'Step through execution')
    .option('-v, --verbose', 'Verbose output')
    .action(async (txId, options) => {
      const spinner = ora('Replaying transaction...').start();
      
      try {
        const client = new ResonNetClient();
        const replay = await client.replayTransaction({
          transactionId: txId,
          stepMode: options.step,
          verbose: options.verbose
        });
        
        spinner.succeed('Transaction replay complete');
        console.log('\n' + chalk.bold.blue('Replay Results:'));
        console.log(`Transaction ID:     ${replay.transactionId}`);
        console.log(`Original Status:    ${getStatusColor(replay.originalStatus)}`);
        console.log(`Replay Status:      ${getStatusColor(replay.replayStatus)}`);
        console.log(`Execution Time:     ${replay.executionTime}ms`);
        console.log(`Steps Executed:     ${replay.stepsExecuted}`);
        
        if (replay.differences && replay.differences.length > 0) {
          console.log('\n' + chalk.bold.red('Differences Found:'));
          replay.differences.forEach((diff, index) => {
            console.log(`  ${index + 1}. ${diff.type}: ${diff.description}`);
            console.log(`     Expected: ${diff.expected}`);
            console.log(`     Actual:   ${diff.actual}`);
          });
        } else {
          console.log('\n' + chalk.bold.green('✓ Replay matched original execution'));
        }
        
        if (replay.steps && options.verbose) {
          console.log('\n' + chalk.bold.cyan('Execution Steps:'));
          replay.steps.forEach((step, index) => {
            console.log(`  ${index + 1}. ${step.operation} (${step.duration}ms)`);
            if (step.result) {
              console.log(`     Result: ${JSON.stringify(step.result)}`);
            }
            if (step.error) {
              console.log(`     Error: ${chalk.red(step.error)}`);
            }
          });
        }
        
        if (replay.resourceUsage) {
          console.log('\n' + chalk.bold.yellow('Resource Usage:'));
          console.log(`  Computation:      ${replay.resourceUsage.computation} CU`);
          console.log(`  Memory:           ${replay.resourceUsage.memory} MU`);
          console.log(`  Network:          ${replay.resourceUsage.network} NU`);
          console.log(`  Quantum:          ${replay.resourceUsage.quantum} QU`);
        }
      } catch (error) {
        spinner.fail('Failed to replay transaction');
        output.error(error.message);
        process.exit(1);
      }
    });

  return txCmd;
}

// Helper functions
function getStatusColor(status) {
  switch (status) {
    case 'pending': return chalk.yellow(status);
    case 'confirmed': return chalk.green(status);
    case 'failed': return chalk.red(status);
    case 'cancelled': return chalk.gray(status);
    default: return chalk.white(status);
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'urgent': return chalk.red.bold(priority);
    case 'high': return chalk.red(priority);
    case 'normal': return chalk.yellow(priority);
    case 'low': return chalk.gray(priority);
    default: return chalk.white(priority);
  }
}

function getRelativeTime(timestamp) {
  const now = new Date();
  const time = new Date(timestamp);
  const diff = now - time;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return `${seconds}s ago`;
}