import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createMultisigCommand() {
  const multisigCmd = new Command('multisig')
    .alias('ms')
    .description('Multi-signature wallet and transaction operations');

  multisigCmd
    .command('create')
    .description('Create a new multi-signature wallet')
    .option('-n, --name <name>', 'Wallet name')
    .option('-t, --threshold <count>', 'Required signatures threshold')
    .option('-s, --signers <identities>', 'Comma-separated list of signer identities')
    .option('-q, --quantum', 'Use quantum multi-signature scheme')
    .option('-d, --description <text>', 'Wallet description')
    .action(async (options) => {
      const spinner = ora('Creating multi-signature wallet...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Interactive prompts for missing required fields
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'name',
            message: 'Wallet name:',
            when: !options.name,
            validate: input => input.length > 0 || 'Wallet name is required'
          },
          {
            type: 'input',
            name: 'signers',
            message: 'Signer identities (comma-separated):',
            when: !options.signers,
            validate: input => {
              const signers = input.split(',').map(s => s.trim()).filter(s => s.length > 0);
              return signers.length >= 2 || 'At least 2 signers are required';
            }
          },
          {
            type: 'number',
            name: 'threshold',
            message: 'Required signatures threshold:',
            when: !options.threshold,
            validate: (input, answers) => {
              const signers = (options.signers || answers.signers).split(',').map(s => s.trim()).filter(s => s.length > 0);
              return input >= 1 && input <= signers.length || `Threshold must be between 1 and ${signers.length}`;
            }
          }
        ]);
        
        // Merge options with answers
        const walletParams = { ...options, ...answers };
        const signers = walletParams.signers.split(',').map(s => s.trim()).filter(s => s.length > 0);
        const threshold = parseInt(walletParams.threshold);
        
        const wallet = await client.createMultisigWallet({
          name: walletParams.name,
          signers,
          threshold,
          quantum: walletParams.quantum,
          description: walletParams.description
        });
        
        spinner.succeed('Multi-signature wallet created');
        console.log('\n' + chalk.bold.blue('Wallet Details:'));
        console.log(`Wallet ID:          ${wallet.id}`);
        console.log(`Name:               ${wallet.name}`);
        console.log(`Address:            ${wallet.address}`);
        console.log(`Threshold:          ${wallet.threshold}/${wallet.signers.length}`);
        console.log(`Quantum Enabled:    ${wallet.quantum ? '✓' : '✗'}`);
        console.log(`Created:            ${wallet.timestamp}`);
        
        if (wallet.description) {
          console.log(`Description:        ${wallet.description}`);
        }
        
        console.log('\n' + chalk.bold.cyan('Signers:'));
        wallet.signers.forEach((signer, index) => {
          const status = signer.verified ? chalk.green('✓') : chalk.yellow('⚠');
          console.log(`  ${index + 1}. ${signer.identity} ${status} ${signer.verified ? 'verified' : 'pending'}`);
          if (signer.publicKey) {
            console.log(`     Public Key: ${signer.publicKey.substring(0, 32)}...`);
          }
        });
        
        if (wallet.quantum && wallet.quantumProperties) {
          console.log('\n' + chalk.bold.magenta('Quantum Properties:'));
          console.log(`Entanglement Scheme: ${wallet.quantumProperties.scheme}`);
          console.log(`Key Distribution:    ${wallet.quantumProperties.keyDistribution}`);
          console.log(`Security Level:      ${wallet.quantumProperties.securityLevel} bits`);
          console.log(`Coherence Time:      ${wallet.quantumProperties.coherenceTime}ms`);
        }
        
        if (wallet.policies) {
          console.log('\n' + chalk.bold.yellow('Policies:'));
          wallet.policies.forEach(policy => {
            console.log(`  • ${policy.name}: ${policy.description}`);
          });
        }
        
        console.log('\n' + chalk.bold.green('Next Steps:'));
        console.log(`1. Share wallet ID with signers: ${wallet.id}`);
        console.log(`2. Have signers verify their participation: resonnet multisig verify ${wallet.id}`);
        console.log(`3. Fund the wallet: resonnet multisig fund ${wallet.id} <amount>`);
      } catch (error) {
        spinner.fail('Failed to create multi-signature wallet');
        output.error(error.message);
        process.exit(1);
      }
    });

  multisigCmd
    .command('list')
    .description('List multi-signature wallets')
    .option('-o, --owner <identity>', 'Filter by owner identity')
    .option('-s, --signer <identity>', 'Filter by signer identity')
    .option('-t, --status <status>', 'Filter by status (active, pending, disabled)')
    .action(async (options) => {
      const spinner = ora('Fetching multi-signature wallets...').start();
      
      try {
        const client = new ResonNetClient();
        const wallets = await client.listMultisigWallets({
          owner: options.owner,
          signer: options.signer,
          status: options.status
        });
        
        spinner.succeed('Wallets retrieved');
        
        if (wallets.length === 0) {
          console.log(chalk.yellow('No multi-signature wallets found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Multi-signature Wallets (${wallets.length}):`));
        console.log(chalk.gray('─'.repeat(100)));
        
        wallets.forEach(wallet => {
          const statusColor = getWalletStatusColor(wallet.status);
          const quantumIcon = wallet.quantum ? chalk.magenta('⚛') : '';
          
          console.log(`${chalk.cyan(wallet.id.substring(0, 12))}... ${statusColor} ${quantumIcon}`);
          console.log(`  Name: ${wallet.name} | ${wallet.threshold}/${wallet.signers.length} threshold`);
          console.log(`  Address: ${wallet.address}`);
          console.log(`  Balance: ${wallet.balance ? wallet.balance.toLocaleString() + ' QU' : 'Unknown'}`);
          
          if (wallet.pendingTransactions > 0) {
            console.log(`  Pending: ${chalk.yellow(wallet.pendingTransactions + ' transactions')}`);
          }
          
          if (wallet.recentActivity) {
            console.log(`  Last Activity: ${wallet.recentActivity}`);
          }
          
          console.log('');
        });
        
        // Summary statistics
        const totalBalance = wallets.reduce((sum, wallet) => sum + (wallet.balance || 0), 0);
        const quantumWallets = wallets.filter(w => w.quantum).length;
        const activeWallets = wallets.filter(w => w.status === 'active').length;
        
        console.log(chalk.bold.yellow('Summary:'));
        console.log(`  Active Wallets:     ${activeWallets}`);
        console.log(`  Quantum Wallets:    ${quantumWallets}`);
        console.log(`  Total Balance:      ${totalBalance.toLocaleString()} QU`);
      } catch (error) {
        spinner.fail('Failed to list wallets');
        output.error(error.message);
        process.exit(1);
      }
    });

  multisigCmd
    .command('propose <walletId>')
    .description('Propose a new transaction')
    .option('-t, --to <address>', 'Recipient address')
    .option('-a, --amount <value>', 'Transaction amount')
    .option('-d, --data <data>', 'Transaction data (JSON)')
    .option('-p, --priority <level>', 'Transaction priority (low, normal, high)', 'normal')
    .option('-e, --expiry <hours>', 'Proposal expiry in hours', '24')
    .option('-m, --memo <text>', 'Transaction memo')
    .action(async (walletId, options) => {
      const spinner = ora('Creating transaction proposal...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Get wallet details first
        const wallet = await client.getMultisigWallet(walletId);
        if (!wallet) {
          spinner.fail('Wallet not found');
          return;
        }
        
        // Interactive prompts for missing fields
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'to',
            message: 'Recipient address:',
            when: !options.to,
            validate: input => input.length > 0 || 'Recipient address is required'
          },
          {
            type: 'number',
            name: 'amount',
            message: 'Transaction amount:',
            when: !options.amount,
            validate: input => input > 0 || 'Amount must be greater than 0'
          },
          {
            type: 'editor',
            name: 'data',
            message: 'Transaction data (JSON, optional):',
            when: !options.data && options.data !== '',
            default: '{}'
          }
        ]);
        
        const proposalParams = { ...options, ...answers };
        
        // Parse transaction data
        let txData = {};
        if (proposalParams.data) {
          try {
            txData = JSON.parse(proposalParams.data);
          } catch (error) {
            spinner.fail('Invalid JSON data');
            console.log(chalk.red('Error parsing transaction data:'), error.message);
            return;
          }
        }
        
        const proposal = await client.proposeMultisigTransaction({
          walletId,
          to: proposalParams.to,
          amount: parseFloat(proposalParams.amount),
          data: txData,
          priority: proposalParams.priority,
          expiryHours: parseInt(proposalParams.expiry),
          memo: proposalParams.memo
        });
        
        spinner.succeed('Transaction proposal created');
        console.log('\n' + chalk.bold.blue('Proposal Details:'));
        console.log(`Proposal ID:        ${proposal.id}`);
        console.log(`Wallet:             ${proposal.walletId}`);
        console.log(`To:                 ${proposal.to}`);
        console.log(`Amount:             ${proposal.amount.toLocaleString()} QU`);
        console.log(`Priority:           ${proposal.priority}`);
        console.log(`Status:             ${getProposalStatusColor(proposal.status)}`);
        console.log(`Signatures:         ${proposal.signatures.length}/${wallet.threshold} required`);
        console.log(`Created:            ${proposal.timestamp}`);
        console.log(`Expires:            ${proposal.expiryTime}`);
        
        if (proposal.memo) {
          console.log(`Memo:               ${proposal.memo}`);
        }
        
        if (proposal.data && Object.keys(proposal.data).length > 0) {
          console.log('\n' + chalk.bold.cyan('Transaction Data:'));
          console.log(JSON.stringify(proposal.data, null, 2));
        }
        
        if (proposal.fees) {
          console.log('\n' + chalk.bold.yellow('Estimated Fees:'));
          console.log(`Base Fee:           ${proposal.fees.base} QU`);
          console.log(`Priority Fee:       ${proposal.fees.priority} QU`);
          console.log(`Multisig Fee:       ${proposal.fees.multisig} QU`);
          console.log(`Total:              ${proposal.fees.total} QU`);
        }
        
        console.log('\n' + chalk.bold.green('Next Steps:'));
        console.log(`1. Share proposal ID with signers: ${proposal.id}`);
        console.log(`2. Signers can review: resonnet multisig review ${proposal.id}`);
        console.log(`3. Signers can approve: resonnet multisig sign ${proposal.id}`);
        console.log(`4. Execute when threshold reached: resonnet multisig execute ${proposal.id}`);
      } catch (error) {
        spinner.fail('Failed to create proposal');
        output.error(error.message);
        process.exit(1);
      }
    });

  multisigCmd
    .command('sign <proposalId>')
    .description('Sign a transaction proposal')
    .option('-m, --message <text>', 'Signature message/comment')
    .option('--quantum', 'Use quantum signature')
    .action(async (proposalId, options) => {
      const spinner = ora('Signing transaction proposal...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Get proposal details first
        const proposal = await client.getMultisigProposal(proposalId);
        if (!proposal) {
          spinner.fail('Proposal not found');
          return;
        }
        
        if (proposal.status !== 'pending') {
          spinner.fail('Proposal is not pending');
          console.log(chalk.red(`Proposal status: ${proposal.status}`));
          return;
        }
        
        // Check if user has already signed
        const currentIdentity = await client.getCurrentIdentity();
        const existingSignature = proposal.signatures.find(sig => sig.signer === currentIdentity.id);
        
        if (existingSignature) {
          spinner.fail('You have already signed this proposal');
          console.log(chalk.yellow(`Signed at: ${existingSignature.timestamp}`));
          return;
        }
        
        // Display proposal details for review
        spinner.stop();
        console.log('\n' + chalk.bold.blue('Proposal Review:'));
        console.log(`Proposal ID:        ${proposal.id}`);
        console.log(`Wallet:             ${proposal.walletName || proposal.walletId}`);
        console.log(`To:                 ${proposal.to}`);
        console.log(`Amount:             ${proposal.amount.toLocaleString()} QU`);
        console.log(`Current Signatures: ${proposal.signatures.length}/${proposal.requiredSignatures}`);
        console.log(`Expires:            ${proposal.expiryTime}`);
        
        if (proposal.memo) {
          console.log(`Memo:               ${proposal.memo}`);
        }
        
        // Confirmation prompt
        const { confirm } = await inquirer.prompt([{
          type: 'confirm',
          name: 'confirm',
          message: 'Do you want to sign this proposal?',
          default: false
        }]);
        
        if (!confirm) {
          console.log(chalk.yellow('Signature cancelled'));
          return;
        }
        
        spinner.start('Signing proposal...');
        
        const signature = await client.signMultisigProposal({
          proposalId,
          message: options.message,
          quantum: options.quantum
        });
        
        spinner.succeed('Proposal signed successfully');
        console.log('\n' + chalk.bold.blue('Signature Details:'));
        console.log(`Signature ID:       ${signature.id}`);
        console.log(`Signer:             ${signature.signer}`);
        console.log(`Timestamp:          ${signature.timestamp}`);
        console.log(`Quantum:            ${signature.quantum ? '✓' : '✗'}`);
        
        if (signature.message) {
          console.log(`Message:            ${signature.message}`);
        }
        
        console.log('\n' + chalk.bold.cyan('Updated Status:'));
        console.log(`Total Signatures:   ${signature.totalSignatures}/${proposal.requiredSignatures}`);
        
        if (signature.totalSignatures >= proposal.requiredSignatures) {
          console.log(chalk.bold.green('✓ Threshold reached! Proposal can now be executed.'));
          console.log(`Execute with: resonnet multisig execute ${proposalId}`);
        } else {
          const remaining = proposal.requiredSignatures - signature.totalSignatures;
          console.log(chalk.yellow(`${remaining} more signature(s) needed`));
        }
        
        if (signature.quantumProperties) {
          console.log('\n' + chalk.bold.magenta('Quantum Signature:'));
          console.log(`Algorithm:          ${signature.quantumProperties.algorithm}`);
          console.log(`Entanglement:       ${signature.quantumProperties.entanglementId}`);
          console.log(`Verification:       ${signature.quantumProperties.verified ? '✓' : 'Pending'}`);
        }
      } catch (error) {
        spinner.fail('Failed to sign proposal');
        output.error(error.message);
        process.exit(1);
      }
    });

  multisigCmd
    .command('execute <proposalId>')
    .description('Execute a fully signed proposal')
    .option('--force', 'Force execution even with warnings')
    .action(async (proposalId, options) => {
      const spinner = ora('Executing transaction proposal...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Get proposal details first
        const proposal = await client.getMultisigProposal(proposalId);
        if (!proposal) {
          spinner.fail('Proposal not found');
          return;
        }
        
        if (proposal.status !== 'pending') {
          spinner.fail('Proposal cannot be executed');
          console.log(chalk.red(`Proposal status: ${proposal.status}`));
          return;
        }
        
        if (proposal.signatures.length < proposal.requiredSignatures) {
          spinner.fail('Insufficient signatures');
          console.log(chalk.red(`Required: ${proposal.requiredSignatures}, Current: ${proposal.signatures.length}`));
          return;
        }
        
        // Check for warnings
        const warnings = await client.checkProposalWarnings(proposalId);
        if (warnings.length > 0 && !options.force) {
          spinner.stop();
          console.log('\n' + chalk.bold.yellow('Execution Warnings:'));
          warnings.forEach(warning => {
            console.log(`  ⚠ ${warning.message}`);
          });
          
          const { proceed } = await inquirer.prompt([{
            type: 'confirm',
            name: 'proceed',
            message: 'Proceed with execution despite warnings?',
            default: false
          }]);
          
          if (!proceed) {
            console.log(chalk.yellow('Execution cancelled'));
            return;
          }
          
          spinner.start('Executing proposal...');
        }
        
        const execution = await client.executeMultisigProposal({
          proposalId,
          force: options.force
        });
        
        spinner.succeed('Transaction executed successfully');
        console.log('\n' + chalk.bold.blue('Execution Result:'));
        console.log(`Transaction ID:     ${execution.transactionId}`);
        console.log(`Proposal ID:        ${execution.proposalId}`);
        console.log(`Status:             ${getTransactionStatusColor(execution.status)}`);
        console.log(`Block Height:       ${execution.blockHeight || 'Pending'}`);
        console.log(`Executed At:        ${execution.timestamp}`);
        console.log(`Gas Used:           ${execution.gasUsed || 'Unknown'}`);
        
        if (execution.fees) {
          console.log('\n' + chalk.bold.yellow('Transaction Fees:'));
          console.log(`Total Paid:         ${execution.fees.total} QU`);
          console.log(`Per Signer:         ${execution.fees.perSigner} QU`);
        }
        
        if (execution.result) {
          console.log('\n' + chalk.bold.green('Transaction Result:'));
          if (execution.result.success) {
            console.log(chalk.green('✓ Transaction completed successfully'));
            if (execution.result.output) {
              console.log('Output:', JSON.stringify(execution.result.output, null, 2));
            }
          } else {
            console.log(chalk.red('✗ Transaction failed'));
            console.log('Error:', execution.result.error);
          }
        }
        
        console.log('\n' + chalk.bold.cyan('Track transaction:'));
        console.log(`resonnet transaction get ${execution.transactionId}`);
      } catch (error) {
        spinner.fail('Failed to execute proposal');
        output.error(error.message);
        process.exit(1);
      }
    });

  multisigCmd
    .command('proposals <walletId>')
    .description('List proposals for a wallet')
    .option('-s, --status <status>', 'Filter by status (pending, executed, expired, cancelled)')
    .option('-l, --limit <count>', 'Maximum number of proposals', '20')
    .action(async (walletId, options) => {
      const spinner = ora('Fetching proposals...').start();
      
      try {
        const client = new ResonNetClient();
        const proposals = await client.getMultisigProposals({
          walletId,
          status: options.status,
          limit: parseInt(options.limit)
        });
        
        spinner.succeed('Proposals retrieved');
        
        if (proposals.length === 0) {
          console.log(chalk.yellow('No proposals found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`Proposals (${proposals.length}):`));
        console.log(chalk.gray('─'.repeat(100)));
        
        proposals.forEach(proposal => {
          const statusColor = getProposalStatusColor(proposal.status);
          const progress = `${proposal.signatures.length}/${proposal.requiredSignatures}`;
          const progressColor = proposal.signatures.length >= proposal.requiredSignatures ? 
                               chalk.green(progress) : chalk.yellow(progress);
          
          console.log(`${chalk.cyan(proposal.id.substring(0, 12))}... ${statusColor} ${progressColor}`);
          console.log(`  To: ${proposal.to} | Amount: ${proposal.amount.toLocaleString()} QU`);
          console.log(`  Created: ${proposal.timestamp} | Expires: ${proposal.expiryTime}`);
          
          if (proposal.memo) {
            console.log(`  Memo: ${proposal.memo}`);
          }
          
          if (proposal.signatures.length > 0) {
            console.log(`  Signers: ${proposal.signatures.map(s => s.signer.substring(0, 8)).join(', ')}`);
          }
          
          console.log('');
        });
        
        // Summary
        const statusCounts = proposals.reduce((acc, proposal) => {
          acc[proposal.status] = (acc[proposal.status] || 0) + 1;
          return acc;
        }, {});
        
        console.log(chalk.bold.yellow('Summary:'));
        Object.entries(statusCounts).forEach(([status, count]) => {
          console.log(`  ${getProposalStatusColor(status)}: ${count}`);
        });
      } catch (error) {
        spinner.fail('Failed to fetch proposals');
        output.error(error.message);
        process.exit(1);
      }
    });

  return multisigCmd;
}

// Helper functions
function getWalletStatusColor(status) {
  switch (status) {
    case 'active': return chalk.green(status);
    case 'pending': return chalk.yellow(status);
    case 'disabled': return chalk.red(status);
    case 'frozen': return chalk.blue(status);
    default: return chalk.white(status);
  }
}

function getProposalStatusColor(status) {
  switch (status) {
    case 'pending': return chalk.yellow(status);
    case 'executed': return chalk.green(status);
    case 'expired': return chalk.gray(status);
    case 'cancelled': return chalk.red(status);
    default: return chalk.white(status);
  }
}

function getTransactionStatusColor(status) {
  switch (status) {
    case 'pending': return chalk.yellow(status);
    case 'confirmed': return chalk.green(status);
    case 'failed': return chalk.red(status);
    default: return chalk.white(status);
  }
}