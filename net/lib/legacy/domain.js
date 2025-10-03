import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createDomainCommand() {
  const domainCmd = new Command('domain')
    .alias('dom')
    .description('Domain management commands');

  domainCmd
    .command('create <name>')
    .description('Create a new domain')
    .option('-p, --parent <parent>', 'Parent domain name')
    .option('-d, --description <description>', 'Domain description')
    .option('-m, --metadata <metadata>', 'Domain metadata (JSON string)')
    .action(async (name, options) => {
      const spinner = ora('Creating domain...').start();
      
      try {
        const client = new ResonNetClient();
        const domainData = {
          name,
          parent: options.parent || null,
          description: options.description || '',
          metadata: options.metadata ? JSON.parse(options.metadata) : {}
        };
        
        const domain = await client.createDomain(domainData);
        
        spinner.succeed('Domain created successfully');
        output.print(domain, { title: `New Domain: ${name}` });
      } catch (error) {
        spinner.fail('Failed to create domain');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('get <name>')
    .description('Get domain information')
    .action(async (name) => {
      const spinner = ora('Fetching domain...').start();
      
      try {
        const client = new ResonNetClient();
        const domain = await client.getDomain(name);
        
        spinner.succeed('Domain retrieved');
        output.print(domain, { title: `Domain: ${name}` });
      } catch (error) {
        spinner.fail('Failed to get domain');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('list')
    .description('List all domains')
    .option('-p, --parent <parent>', 'Filter by parent domain')
    .option('-l, --limit <number>', 'Limit number of results', '20')
    .action(async (options) => {
      const spinner = ora('Fetching domains...').start();
      
      try {
        const client = new ResonNetClient();
        const domains = await client.listDomains({
          parent: options.parent,
          limit: parseInt(options.limit)
        });
        
        spinner.succeed('Domains retrieved');
        output.print(domains, { title: 'Domains' });
      } catch (error) {
        spinner.fail('Failed to list domains');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('tree')
    .description('Show domain hierarchy tree')
    .option('-r, --root <root>', 'Root domain to start from')
    .option('-d, --depth <depth>', 'Maximum depth to show', '5')
    .action(async (options) => {
      const spinner = ora('Building domain tree...').start();
      
      try {
        const client = new ResonNetClient();
        const hierarchy = await client.getDomainHierarchy({
          root: options.root,
          maxDepth: parseInt(options.depth)
        });
        
        spinner.succeed('Domain tree built');
        output.printDomainTree(hierarchy);
      } catch (error) {
        spinner.fail('Failed to build domain tree');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('update <name>')
    .description('Update domain information')
    .option('-d, --description <description>', 'New description')
    .option('-m, --metadata <metadata>', 'New metadata (JSON string)')
    .action(async (name, options) => {
      const updates = {};
      if (options.description) updates.description = options.description;
      if (options.metadata) updates.metadata = JSON.parse(options.metadata);

      if (Object.keys(updates).length === 0) {
        output.error('No updates provided. Use --description or --metadata options.');
        process.exit(1);
      }

      const spinner = ora('Updating domain...').start();
      
      try {
        const client = new ResonNetClient();
        const domain = await client.updateDomain(name, updates);
        
        spinner.succeed('Domain updated successfully');
        output.print(domain, { title: `Updated Domain: ${name}` });
      } catch (error) {
        spinner.fail('Failed to update domain');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('delete <name>')
    .description('Delete a domain')
    .option('-f, --force', 'Force deletion without confirmation')
    .action(async (name, options) => {
      if (!options.force) {
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: `Are you sure you want to delete domain "${name}"?`,
            default: false
          }
        ]);
        
        if (!confirm) {
          console.log('Domain deletion cancelled.');
          return;
        }
      }

      const spinner = ora('Deleting domain...').start();
      
      try {
        const client = new ResonNetClient();
        await client.deleteDomain(name);
        
        spinner.succeed(`Domain "${name}" deleted successfully`);
      } catch (error) {
        spinner.fail('Failed to delete domain');
        output.error(error.message);
        process.exit(1);
      }
    });

  domainCmd
    .command('resolve <path>')
    .description('Resolve a domain path')
    .action(async (path) => {
      const spinner = ora('Resolving domain path...').start();
      
      try {
        const client = new ResonNetClient();
        const resolved = await client.resolveDomainPath(path);
        
        spinner.succeed('Domain path resolved');
        console.log('\n' + chalk.bold.blue('Resolution Result:'));
        console.log(`Path:     ${resolved.path}`);
        console.log(`Domain:   ${resolved.domain}`);
        console.log(`Type:     ${resolved.type}`);
        console.log(`Status:   ${resolved.status}`);
        
        if (resolved.metadata) {
          console.log('\nMetadata:');
          Object.entries(resolved.metadata).forEach(([key, value]) => {
            console.log(`  ${key}: ${value}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to resolve domain path');
        output.error(error.message);
        process.exit(1);
      }
    });

  return domainCmd;
}