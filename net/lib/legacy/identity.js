import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createIdentityCommand() {
  const identityCmd = new Command('identity')
    .alias('id')
    .description('Identity management commands');

  identityCmd
    .command('create')
    .description('Create a new identity')
    .option('-n, --name <name>', 'Identity name')
    .option('-e, --email <email>', 'Email address')
    .option('-p, --profile <profile>', 'Profile data (JSON string)')
    .action(async (options) => {
      let name = options.name;
      let email = options.email;
      let profile = options.profile;

      // Interactive prompts if options not provided
      if (!name || !email) {
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'name',
            message: 'Enter identity name:',
            when: !name,
            validate: (input) => input.trim() !== '' || 'Name is required'
          },
          {
            type: 'input',
            name: 'email',
            message: 'Enter email address:',
            when: !email,
            validate: (input) => {
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              return emailRegex.test(input) || 'Please enter a valid email address';
            }
          }
        ]);
        
        name = name || answers.name;
        email = email || answers.email;
      }

      const spinner = ora('Creating identity...').start();
      
      try {
        const client = new ResonNetClient();
        const identity = await client.createIdentity({
          name,
          email,
          profile: profile ? JSON.parse(profile) : {}
        });
        
        spinner.succeed('Identity created successfully');
        output.print(identity, { title: 'New Identity Created' });
      } catch (error) {
        spinner.fail('Failed to create identity');
        output.error(error.message);
        process.exit(1);
      }
    });

  identityCmd
    .command('get <did>')
    .description('Get identity information')
    .action(async (did) => {
      const spinner = ora('Fetching identity...').start();
      
      try {
        const client = new ResonNetClient();
        const identity = await client.getIdentity(did);
        
        spinner.succeed('Identity retrieved');
        output.print(identity, { title: `Identity: ${did}` });
      } catch (error) {
        spinner.fail('Failed to get identity');
        output.error(error.message);
        process.exit(1);
      }
    });

  identityCmd
    .command('list')
    .description('List all identities')
    .option('-l, --limit <number>', 'Limit number of results', '10')
    .action(async (options) => {
      const spinner = ora('Fetching identities...').start();
      
      try {
        const client = new ResonNetClient();
        const identities = await client.listIdentities({
          limit: parseInt(options.limit)
        });
        
        spinner.succeed('Identities retrieved');
        output.print(identities, { title: 'Identities' });
      } catch (error) {
        spinner.fail('Failed to list identities');
        output.error(error.message);
        process.exit(1);
      }
    });

  identityCmd
    .command('update <did>')
    .description('Update identity information')
    .option('-n, --name <name>', 'New name')
    .option('-e, --email <email>', 'New email')
    .option('-p, --profile <profile>', 'New profile data (JSON string)')
    .action(async (did, options) => {
      const updates = {};
      if (options.name) updates.name = options.name;
      if (options.email) updates.email = options.email;
      if (options.profile) updates.profile = JSON.parse(options.profile);

      if (Object.keys(updates).length === 0) {
        output.error('No updates provided. Use --name, --email, or --profile options.');
        process.exit(1);
      }

      const spinner = ora('Updating identity...').start();
      
      try {
        const client = new ResonNetClient();
        const identity = await client.updateIdentity(did, updates);
        
        spinner.succeed('Identity updated successfully');
        output.print(identity, { title: `Updated Identity: ${did}` });
      } catch (error) {
        spinner.fail('Failed to update identity');
        output.error(error.message);
        process.exit(1);
      }
    });

  identityCmd
    .command('export <did>')
    .description('Export identity to file')
    .option('-f, --file <filename>', 'Output filename', 'identity.json')
    .action(async (did, options) => {
      const spinner = ora('Exporting identity...').start();
      
      try {
        const client = new ResonNetClient();
        const exported = await client.exportIdentity(did);
        
        spinner.succeed('Identity exported');
        console.log(`\nExported to: ${options.file}`);
        console.log(`DID: ${exported.did}`);
        console.log(`Keys: ${exported.keys ? 'Included' : 'Not included'}`);
      } catch (error) {
        spinner.fail('Failed to export identity');
        output.error(error.message);
        process.exit(1);
      }
    });

  identityCmd
    .command('import <file>')
    .description('Import identity from file')
    .action(async (file) => {
      const spinner = ora('Importing identity...').start();
      
      try {
        const client = new ResonNetClient();
        const identity = await client.importIdentity(file);
        
        spinner.succeed('Identity imported successfully');
        output.print(identity, { title: 'Imported Identity' });
      } catch (error) {
        spinner.fail('Failed to import identity');
        output.error(error.message);
        process.exit(1);
      }
    });

  return identityCmd;
}