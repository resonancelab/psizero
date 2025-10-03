import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createValidatorCommand() {
  const validatorCmd = new Command('validator')
    .alias('val')
    .description('Validator network commands');

  validatorCmd
    .command('list')
    .description('List all validators')
    .option('-s, --status <status>', 'Filter by status (active, inactive, jailed)')
    .option('-l, --limit <number>', 'Limit number of results', '20')
    .option('--sort <field>', 'Sort by field (stake, uptime, commission)', 'stake')
    .action(async (options) => {
      const spinner = ora('Fetching validators...').start();
      
      try {
        const client = new ResonNetClient();
        const validators = await client.listValidators({
          status: options.status,
          limit: parseInt(options.limit),
          sortBy: options.sort
        });
        
        spinner.succeed('Validators retrieved');
        output.printValidators(validators);
      } catch (error) {
        spinner.fail('Failed to list validators');
        output.error(error.message);
        process.exit(1);
      }
    });

  validatorCmd
    .command('info <address>')
    .description('Get detailed validator information')
    .action(async (address) => {
      const spinner = ora('Fetching validator info...').start();
      
      try {
        const client = new ResonNetClient();
        const validator = await client.getValidatorInfo(address);
        
        spinner.succeed('Validator information retrieved');
        console.log('\n' + chalk.bold.blue('Validator Information:'));
        console.log(`Address:     ${validator.address}`);
        console.log(`Status:      ${getStatusColor(validator.status)}`);
        console.log(`Stake:       ${chalk.green(validator.stake)} RESO`);
        console.log(`Commission:  ${validator.commission}%`);
        console.log(`Uptime:      ${getUptimeColor(validator.uptime)}%`);
        console.log(`Joined:      ${validator.joined}`);
        
        if (validator.metadata) {
          console.log('\n' + chalk.bold.cyan('Metadata:'));
          console.log(`  Name:        ${validator.metadata.name || 'N/A'}`);
          console.log(`  Website:     ${validator.metadata.website || 'N/A'}`);
          console.log(`  Description: ${validator.metadata.description || 'N/A'}`);
        }
        
        if (validator.performance) {
          console.log('\n' + chalk.bold.yellow('Performance:'));
          console.log(`  Blocks Proposed: ${validator.performance.blocksProposed}`);
          console.log(`  Blocks Missed:   ${validator.performance.blocksMissed}`);
          console.log(`  Last Active:     ${validator.performance.lastActive}`);
          console.log(`  Efficiency:      ${calculateEfficiency(validator.performance)}%`);
        }
        
        if (validator.delegations) {
          console.log('\n' + chalk.bold.magenta('Delegations:'));
          console.log(`  Total Delegated: ${validator.delegations.total} RESO`);
          console.log(`  Delegator Count: ${validator.delegations.count}`);
          console.log(`  Self Stake:      ${validator.delegations.selfStake} RESO`);
        }
      } catch (error) {
        spinner.fail('Failed to get validator info');
        output.error(error.message);
        process.exit(1);
      }
    });

  validatorCmd
    .command('performance <address>')
    .description('Get validator performance metrics')
    .option('-d, --days <days>', 'Number of days to analyze', '30')
    .action(async (address, options) => {
      const spinner = ora('Analyzing validator performance...').start();
      
      try {
        const client = new ResonNetClient();
        const performance = await client.getValidatorPerformance(address, {
          days: parseInt(options.days)
        });
        
        spinner.succeed('Performance analysis complete');
        console.log('\n' + chalk.bold.blue(`Performance Analysis (${options.days} days):`));
        console.log(`Validator:       ${address}`);
        console.log(`Blocks Proposed: ${performance.blocksProposed}`);
        console.log(`Blocks Missed:   ${performance.blocksMissed}`);
        console.log(`Success Rate:    ${performance.successRate}%`);
        console.log(`Average Uptime:  ${performance.averageUptime}%`);
        console.log(`Rewards Earned:  ${performance.rewardsEarned} RESO`);
        
        if (performance.penalties) {
          console.log('\n' + chalk.bold.red('Penalties:'));
          performance.penalties.forEach(penalty => {
            console.log(`  ${penalty.date}: ${penalty.type} - ${penalty.amount} RESO`);
          });
        }
        
        if (performance.trends) {
          console.log('\n' + chalk.bold.green('Trends:'));
          console.log(`  Uptime Trend:     ${performance.trends.uptime}`);
          console.log(`  Performance Trend: ${performance.trends.performance}`);
          console.log(`  Stake Trend:      ${performance.trends.stake}`);
        }
      } catch (error) {
        spinner.fail('Failed to analyze validator performance');
        output.error(error.message);
        process.exit(1);
      }
    });

  validatorCmd
    .command('rewards <address>')
    .description('Get validator rewards information')
    .option('-e, --epoch <epoch>', 'Specific epoch to query')
    .action(async (address, options) => {
      const spinner = ora('Fetching validator rewards...').start();
      
      try {
        const client = new ResonNetClient();
        const rewards = await client.getValidatorRewards(address, {
          epoch: options.epoch
        });
        
        spinner.succeed('Validator rewards retrieved');
        console.log('\n' + chalk.bold.blue('Validator Rewards:'));
        console.log(`Validator:        ${address}`);
        console.log(`Current Epoch:    ${rewards.currentEpoch}`);
        console.log(`Total Rewards:    ${rewards.totalRewards} RESO`);
        console.log(`Commission Earned: ${rewards.commissionEarned} RESO`);
        console.log(`Delegator Rewards: ${rewards.delegatorRewards} RESO`);
        
        if (rewards.history && rewards.history.length > 0) {
          console.log('\n' + chalk.bold.cyan('Recent Reward History:'));
          rewards.history.slice(0, 10).forEach(entry => {
            console.log(`  Epoch ${entry.epoch}: ${entry.amount} RESO`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to get validator rewards');
        output.error(error.message);
        process.exit(1);
      }
    });

  validatorCmd
    .command('top')
    .description('Show top validators by various metrics')
    .option('-m, --metric <metric>', 'Metric to rank by (stake, uptime, performance)', 'stake')
    .option('-l, --limit <number>', 'Number of validators to show', '10')
    .action(async (options) => {
      const spinner = ora(`Fetching top validators by ${options.metric}...`).start();
      
      try {
        const client = new ResonNetClient();
        const topValidators = await client.getTopValidators({
          metric: options.metric,
          limit: parseInt(options.limit)
        });
        
        spinner.succeed(`Top validators by ${options.metric} retrieved`);
        console.log('\n' + chalk.bold.blue(`Top ${options.limit} Validators by ${options.metric.toUpperCase()}:`));
        
        topValidators.forEach((validator, index) => {
          const rank = (index + 1).toString().padStart(2, ' ');
          const metricValue = getMetricValue(validator, options.metric);
          console.log(`${rank}. ${validator.address} - ${metricValue}`);
        });
      } catch (error) {
        spinner.fail('Failed to get top validators');
        output.error(error.message);
        process.exit(1);
      }
    });

  return validatorCmd;
}

// Helper functions
function getStatusColor(status) {
  switch (status) {
    case 'active': return chalk.green(status);
    case 'inactive': return chalk.yellow(status);
    case 'jailed': return chalk.red(status);
    default: return status;
  }
}

function getUptimeColor(uptime) {
  if (uptime >= 95) return chalk.green(uptime);
  if (uptime >= 90) return chalk.yellow(uptime);
  return chalk.red(uptime);
}

function calculateEfficiency(performance) {
  const total = performance.blocksProposed + performance.blocksMissed;
  if (total === 0) return 0;
  return ((performance.blocksProposed / total) * 100).toFixed(2);
}

function getMetricValue(validator, metric) {
  switch (metric) {
    case 'stake': return `${validator.stake} RESO`;
    case 'uptime': return `${validator.uptime}%`;
    case 'performance': return `${validator.performance || 'N/A'}%`;
    default: return 'N/A';
  }
}