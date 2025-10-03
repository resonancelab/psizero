import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { DeploymentManager } from '../core/deployment-manager.js';
import { ConfigManager } from '../core/config-manager.js';
import { TemplateManager } from '../core/template-manager.js';
import { LogManager } from '../core/log-manager.js';

export function createDeploymentCommand() {
  const cmd = new Command('deploy')
    .alias('deployment')
    .description('Deployment management commands');

  // Initialize deployment
  cmd
    .command('init <name>')
    .description('Initialize a new ResonNet deployment')
    .option('-t, --template <template>', 'Deployment template (testnet, mainnet, development)', 'testnet')
    .option('-d, --directory <path>', 'Deployment directory', process.cwd())
    .option('--force', 'Overwrite existing deployment')
    .action(async (name, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Initializing deployment...').start();
      
      try {
        const deploymentPath = path.join(options.directory, name);
        
        // Check if deployment already exists
        if (await fs.pathExists(deploymentPath) && !options.force) {
          spinner.fail('Deployment already exists');
          const { overwrite } = await inquirer.prompt([{
            type: 'confirm',
            name: 'overwrite',
            message: `Deployment '${name}' already exists. Overwrite?`,
            default: false
          }]);
          
          if (!overwrite) {
            console.log(chalk.yellow('Deployment initialization cancelled'));
            return;
          }
        }
        
        const templateManager = new TemplateManager();
        const configManager = new ConfigManager();
        
        // Create deployment structure
        await fs.ensureDir(deploymentPath);
        await fs.ensureDir(path.join(deploymentPath, 'config'));
        await fs.ensureDir(path.join(deploymentPath, 'data'));
        await fs.ensureDir(path.join(deploymentPath, 'logs'));
        await fs.ensureDir(path.join(deploymentPath, 'keys'));
        
        // Generate configuration from template
        const template = await templateManager.getTemplate(options.template);
        const config = await configManager.generateConfig(name, template);
        
        // Write configuration files
        await fs.writeJson(path.join(deploymentPath, 'resonnet.json'), config, { spaces: 2 });
        await fs.writeJson(path.join(deploymentPath, 'config', 'network.json'), config.network, { spaces: 2 });
        await fs.writeJson(path.join(deploymentPath, 'config', 'validators.json'), config.validators, { spaces: 2 });
        await fs.writeJson(path.join(deploymentPath, 'config', 'quantum.json'), config.quantum, { spaces: 2 });
        
        // Create deployment manifest
        const manifest = {
          name,
          template: options.template,
          version: '1.0.0',
          created: new Date().toISOString(),
          status: 'initialized',
          nodes: config.nodes || [],
          services: config.services || []
        };
        
        await fs.writeJson(path.join(deploymentPath, 'manifest.json'), manifest, { spaces: 2 });
        
        // Create docker-compose equivalent file
        const composeConfig = await templateManager.generateComposeConfig(config);
        await fs.writeJson(path.join(deploymentPath, 'resonnet-compose.json'), composeConfig, { spaces: 2 });
        
        spinner.succeed(`Deployment '${name}' initialized successfully`);
        console.log(chalk.green(`\nDeployment created at: ${deploymentPath}`));
        console.log(chalk.blue('\nNext steps:'));
        console.log(`  cd ${name}`);
        console.log('  resonnet config show');
        console.log('  resonnet up');
        
      } catch (error) {
        spinner.fail('Failed to initialize deployment');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Start deployment
  cmd
    .command('up')
    .description('Start the deployment')
    .option('-d, --detach', 'Run in background')
    .option('--build', 'Rebuild services before starting')
    .option('--scale <service=num>', 'Scale service to num instances', [])
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Starting deployment...').start();
      
      try {
        const deploymentManager = new DeploymentManager(process.cwd());
        await deploymentManager.validateDeployment();
        
        const result = await deploymentManager.start({
          detach: options.detach,
          build: options.build,
          scale: options.scale
        });
        
        spinner.succeed('Deployment started successfully');
        
        if (result.services) {
          console.log('\n' + chalk.bold.blue('Services Status:'));
          result.services.forEach(service => {
            const status = service.running ? chalk.green('Running') : chalk.red('Stopped');
            console.log(`  ${service.name}: ${status} (${service.endpoint || 'N/A'})`);
          });
        }
        
        if (!options.detach) {
          console.log(chalk.yellow('\nPress Ctrl+C to stop the deployment'));
          // Keep process alive to show logs
          process.on('SIGINT', async () => {
            console.log(chalk.yellow('\nStopping deployment...'));
            await deploymentManager.stop();
            process.exit(0);
          });
        }
        
      } catch (error) {
        spinner.fail('Failed to start deployment');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Stop deployment
  cmd
    .command('down')
    .description('Stop the deployment')
    .option('--remove-volumes', 'Remove volumes')
    .option('--timeout <seconds>', 'Shutdown timeout', '30')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Stopping deployment...').start();
      
      try {
        const deploymentManager = new DeploymentManager(process.cwd());
        await deploymentManager.stop({
          removeVolumes: options.removeVolumes,
          timeout: parseInt(options.timeout)
        });
        
        spinner.succeed('Deployment stopped successfully');
        
      } catch (error) {
        spinner.fail('Failed to stop deployment');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Show deployment status
  cmd
    .command('status')
    .description('Show deployment status')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Checking deployment status...').start();
      
      try {
        const deploymentManager = new DeploymentManager(process.cwd());
        const status = await deploymentManager.getStatus();
        
        spinner.succeed('Status retrieved');
        
        if (options.json) {
          console.log(JSON.stringify(status, null, 2));
          return;
        }
        
        console.log('\n' + chalk.bold.blue('Deployment Status:'));
        console.log(`Name:             ${status.name}`);
        console.log(`Status:           ${getStatusColor(status.status)}`);
        console.log(`Template:         ${status.template}`);
        console.log(`Created:          ${new Date(status.created).toLocaleString()}`);
        console.log(`Running Services: ${status.runningServices}/${status.totalServices}`);
        console.log(`Active Nodes:     ${status.activeNodes}`);
        console.log(`Network Health:   ${getHealthColor(status.health)}`);
        
        if (status.services && status.services.length > 0) {
          console.log('\n' + chalk.bold.cyan('Services:'));
          status.services.forEach(service => {
            const serviceStatus = service.running ? chalk.green('Running') : chalk.red('Stopped');
            console.log(`  ${service.name}: ${serviceStatus}`);
            if (service.endpoint) {
              console.log(`    Endpoint: ${service.endpoint}`);
            }
            if (service.uptime) {
              console.log(`    Uptime: ${service.uptime}`);
            }
          });
        }
        
      } catch (error) {
        spinner.fail('Failed to get deployment status');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Show deployment logs
  cmd
    .command('logs [service]')
    .description('Show deployment logs')
    .option('-f, --follow', 'Follow log output')
    .option('-n, --lines <number>', 'Number of lines to show', '100')
    .option('--since <timestamp>', 'Show logs since timestamp')
    .action(async (service, options) => {
      try {
        const logManager = new LogManager(process.cwd());
        await logManager.showLogs(service, {
          follow: options.follow,
          lines: parseInt(options.lines),
          since: options.since
        });
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Restart deployment
  cmd
    .command('restart [service]')
    .description('Restart deployment or specific service')
    .option('--timeout <seconds>', 'Restart timeout', '30')
    .action(async (service, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora(`Restarting ${service || 'deployment'}...`).start();
      
      try {
        const deploymentManager = new DeploymentManager(process.cwd());
        await deploymentManager.restart(service, {
          timeout: parseInt(options.timeout)
        });
        
        spinner.succeed(`${service || 'Deployment'} restarted successfully`);
        
      } catch (error) {
        spinner.fail(`Failed to restart ${service || 'deployment'}`);
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  return cmd;
}

// Helper functions
function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'running': return chalk.green(status);
    case 'starting': return chalk.yellow(status);
    case 'stopping': return chalk.yellow(status);
    case 'stopped': return chalk.red(status);
    case 'error': return chalk.red.bold(status);
    default: return status || 'Unknown';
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