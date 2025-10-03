import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { KeystoreManager } from '../core/keystore-manager.js';

export function createKeystoreCommand() {
  const cmd = new Command('keystore')
    .alias('keys')
    .description('Keystore management commands');

  // Initialize keystore
  cmd
    .command('init')
    .description('Initialize keystore')
    .option('-p, --password <password>', 'Keystore password')
    .option('--path <path>', 'Custom keystore path')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      
      let password = options.password;
      if (!password) {
        const answers = await inquirer.prompt([
          {
            type: 'password',
            name: 'password',
            message: 'Enter keystore password:',
            validate: (input) => input.length >= 8 || 'Password must be at least 8 characters'
          },
          {
            type: 'password',
            name: 'confirmPassword',
            message: 'Confirm password:',
            validate: (input, answers) => input === answers.password || 'Passwords do not match'
          }
        ]);
        password = answers.password;
      }
      
      const spinner = ora('Initializing keystore...').start();
      
      try {
        const keystoreManager = new KeystoreManager(options.path);
        await keystoreManager.initialize(password);
        
        spinner.succeed('Keystore initialized successfully');
        console.log(chalk.green('Keystore is ready for use'));
        
        if (options.path) {
          console.log(chalk.blue(`Keystore location: ${options.path}`));
        }
        
      } catch (error) {
        spinner.fail('Failed to initialize keystore');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // List keys in keystore
  cmd
    .command('list')
    .alias('ls')
    .description('List keys in keystore')
    .option('--type <type>', 'Filter by key type')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Loading keystore...').start();
      
      try {
        const keystoreManager = new KeystoreManager();
        const keys = await keystoreManager.listKeys(options.type);
        
        spinner.succeed('Keys loaded');
        
        if (options.json) {
          console.log(JSON.stringify(keys, null, 2));
          return;
        }
        
        if (keys.length === 0) {
          console.log(chalk.yellow('No keys found in keystore'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue('Keystore Contents:'));
        keys.forEach((key, index) => {
          console.log(`${index + 1}. ${chalk.bold(key.address)} (${key.type})`);
          if (key.metadata?.name) {
            console.log(`   Name: ${key.metadata.name}`);
          }
          if (key.created) {
            console.log(`   Created: ${new Date(key.created).toLocaleString()}`);
          }
          console.log('');
        });
        
      } catch (error) {
        spinner.fail('Failed to list keys');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Generate new key
  cmd
    .command('generate')
    .description('Generate a new key pair')
    .option('-t, --type <type>', 'Key type (ed25519, secp256k1)', 'ed25519')
    .option('-n, --name <name>', 'Key name/label')
    .option('--export', 'Export public key after generation')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Generating key pair...').start();
      
      try {
        const keystoreManager = new KeystoreManager();
        const keyPair = await keystoreManager.generateKey({
          type: options.type,
          name: options.name
        });
        
        spinner.succeed('Key pair generated successfully');
        
        console.log(chalk.green('\nNew Key Generated:'));
        console.log(`Address: ${keyPair.address}`);
        console.log(`Type: ${keyPair.type}`);
        if (keyPair.name) {
          console.log(`Name: ${keyPair.name}`);
        }
        
        if (options.export) {
          console.log(`\nPublic Key: ${keyPair.publicKey}`);
        }
        
      } catch (error) {
        spinner.fail('Failed to generate key pair');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Import key
  cmd
    .command('import <file>')
    .description('Import key from file')
    .option('-n, --name <name>', 'Key name/label')
    .option('-t, --type <type>', 'Key type (if not auto-detected)')
    .action(async (file, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Importing key...').start();
      
      try {
        const keystoreManager = new KeystoreManager();
        const keyInfo = await keystoreManager.importKey(file, {
          name: options.name,
          type: options.type
        });
        
        spinner.succeed('Key imported successfully');
        
        console.log(chalk.green('\nImported Key:'));
        console.log(`Address: ${keyInfo.address}`);
        console.log(`Type: ${keyInfo.type}`);
        if (keyInfo.name) {
          console.log(`Name: ${keyInfo.name}`);
        }
        
      } catch (error) {
        spinner.fail('Failed to import key');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Export key
  cmd
    .command('export <address> <file>')
    .description('Export key to file')
    .option('--public-only', 'Export only public key')
    .option('--format <format>', 'Export format (pem, json)', 'json')
    .action(async (address, file, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Exporting key...').start();
      
      try {
        const keystoreManager = new KeystoreManager();
        await keystoreManager.exportKey(address, file, {
          publicOnly: options.publicOnly,
          format: options.format
        });
        
        spinner.succeed(`Key exported to: ${file}`);
        
        if (options.publicOnly) {
          console.log(chalk.yellow('Note: Only public key was exported'));
        } else {
          console.log(chalk.red('Warning: Private key exported - keep secure!'));
        }
        
      } catch (error) {
        spinner.fail('Failed to export key');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Remove key
  cmd
    .command('remove <address>')
    .alias('rm')
    .description('Remove key from keystore')
    .option('--force', 'Skip confirmation prompt')
    .action(async (address, options) => {
      try {
        if (!options.force) {
          const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: `Remove key ${address} from keystore?`,
            default: false
          }]);
          
          if (!confirm) {
            console.log(chalk.yellow('Key removal cancelled'));
            return;
          }
        }
        
        const keystoreManager = new KeystoreManager();
        await keystoreManager.removeKey(address);
        
        console.log(chalk.green(`Key ${address} removed from keystore`));
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Change keystore password
  cmd
    .command('passwd')
    .description('Change keystore password')
    .action(async () => {
      try {
        const answers = await inquirer.prompt([
          {
            type: 'password',
            name: 'currentPassword',
            message: 'Enter current password:'
          },
          {
            type: 'password',
            name: 'newPassword',
            message: 'Enter new password:',
            validate: (input) => input.length >= 8 || 'Password must be at least 8 characters'
          },
          {
            type: 'password',
            name: 'confirmPassword',
            message: 'Confirm new password:',
            validate: (input, answers) => input === answers.newPassword || 'Passwords do not match'
          }
        ]);
        
        const ora = (await import('ora')).default;
        const spinner = ora('Changing keystore password...').start();
        
        const keystoreManager = new KeystoreManager();
        await keystoreManager.changePassword(answers.currentPassword, answers.newPassword);
        
        spinner.succeed('Keystore password changed successfully');
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Backup keystore
  cmd
    .command('backup <file>')
    .description('Create keystore backup')
    .option('--encrypt', 'Encrypt backup file')
    .action(async (file, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Creating keystore backup...').start();
      
      try {
        const keystoreManager = new KeystoreManager();
        await keystoreManager.backup(file, {
          encrypt: options.encrypt
        });
        
        spinner.succeed(`Keystore backup created: ${file}`);
        console.log(chalk.yellow('Store backup file securely!'));
        
      } catch (error) {
        spinner.fail('Failed to create backup');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Restore keystore
  cmd
    .command('restore <file>')
    .description('Restore keystore from backup')
    .option('--merge', 'Merge with existing keystore')
    .action(async (file, options) => {
      try {
        if (!options.merge) {
          const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: 'This will replace the current keystore. Continue?',
            default: false
          }]);
          
          if (!confirm) {
            console.log(chalk.yellow('Restore cancelled'));
            return;
          }
        }
        
        const ora = (await import('ora')).default;
        const spinner = ora('Restoring keystore...').start();
        
        const keystoreManager = new KeystoreManager();
        const result = await keystoreManager.restore(file, {
          merge: options.merge
        });
        
        spinner.succeed('Keystore restored successfully');
        console.log(chalk.green(`Restored ${result.keysCount} keys`));
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  return cmd;
}