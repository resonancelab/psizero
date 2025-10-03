import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { ConfigManager } from '../core/config-manager.js';

export function createConfigCommand() {
  const cmd = new Command('config')
    .description('Configuration management commands');

  // Show current configuration
  cmd
    .command('show [key]')
    .description('Show configuration values')
    .option('--json', 'Output as JSON')
    .option('--global', 'Show global configuration')
    .action(async (key, options) => {
      try {
        const configManager = new ConfigManager(process.cwd());
        const config = await configManager.getConfig(options.global);
        
        if (options.json) {
          const output = key ? { [key]: config[key] } : config;
          console.log(JSON.stringify(output, null, 2));
          return;
        }
        
        if (key) {
          const value = config[key];
          if (value === undefined) {
            console.log(chalk.red(`Configuration key '${key}' not found`));
            process.exit(1);
          }
          console.log(`${key}: ${JSON.stringify(value, null, 2)}`);
        } else {
          console.log('\n' + chalk.bold.blue('Current Configuration:'));
          displayConfig(config);
        }
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Set configuration value
  cmd
    .command('set <key> <value>')
    .description('Set configuration value')
    .option('--global', 'Set global configuration')
    .option('--type <type>', 'Value type (string, number, boolean, json)', 'string')
    .action(async (key, value, options) => {
      try {
        const configManager = new ConfigManager(process.cwd());
        
        // Parse value based on type
        let parsedValue = value;
        switch (options.type) {
          case 'number':
            parsedValue = parseFloat(value);
            if (isNaN(parsedValue)) {
              throw new Error(`Invalid number: ${value}`);
            }
            break;
          case 'boolean':
            parsedValue = value.toLowerCase() === 'true';
            break;
          case 'json':
            try {
              parsedValue = JSON.parse(value);
            } catch (e) {
              throw new Error(`Invalid JSON: ${value}`);
            }
            break;
        }
        
        await configManager.setConfig(key, parsedValue, options.global);
        
        console.log(chalk.green(`Configuration updated: ${key} = ${JSON.stringify(parsedValue)}`));
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Unset configuration value
  cmd
    .command('unset <key>')
    .description('Remove configuration value')
    .option('--global', 'Remove from global configuration')
    .action(async (key, options) => {
      try {
        const configManager = new ConfigManager(process.cwd());
        await configManager.unsetConfig(key, options.global);
        
        console.log(chalk.green(`Configuration key '${key}' removed`));
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // List all configuration keys
  cmd
    .command('list')
    .alias('ls')
    .description('List all configuration keys')
    .option('--global', 'List global configuration')
    .option('--keys-only', 'Show only keys')
    .action(async (options) => {
      try {
        const configManager = new ConfigManager(process.cwd());
        const config = await configManager.getConfig(options.global);
        
        if (options.keysOnly) {
          const keys = getAllKeys(config);
          keys.forEach(key => console.log(key));
        } else {
          console.log('\n' + chalk.bold.blue('Configuration Keys:'));
          displayConfig(config);
        }
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Validate configuration
  cmd
    .command('validate')
    .description('Validate current configuration')
    .option('--fix', 'Attempt to fix validation errors')
    .action(async (options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Validating configuration...').start();
      
      try {
        const configManager = new ConfigManager(process.cwd());
        const validation = await configManager.validateConfig(options.fix);
        
        if (validation.valid) {
          spinner.succeed('Configuration is valid');
        } else {
          spinner.fail('Configuration validation failed');
          
          console.log('\n' + chalk.bold.red('Validation Errors:'));
          validation.errors.forEach(error => {
            console.log(`  ${chalk.red('✗')} ${error.path}: ${error.message}`);
          });
          
          if (validation.warnings && validation.warnings.length > 0) {
            console.log('\n' + chalk.bold.yellow('Warnings:'));
            validation.warnings.forEach(warning => {
              console.log(`  ${chalk.yellow('⚠')} ${warning.path}: ${warning.message}`);
            });
          }
          
          if (options.fix && validation.fixed && validation.fixed.length > 0) {
            console.log('\n' + chalk.bold.green('Fixed Issues:'));
            validation.fixed.forEach(fix => {
              console.log(`  ${chalk.green('✓')} ${fix.path}: ${fix.message}`);
            });
          }
          
          process.exit(1);
        }
        
      } catch (error) {
        spinner.fail('Configuration validation failed');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Reset configuration to defaults
  cmd
    .command('reset')
    .description('Reset configuration to defaults')
    .option('--global', 'Reset global configuration')
    .option('--key <key>', 'Reset specific key only')
    .action(async (options) => {
      try {
        const { confirm } = await inquirer.prompt([{
          type: 'confirm',
          name: 'confirm',
          message: options.key 
            ? `Reset '${options.key}' to default value?`
            : 'Reset all configuration to defaults?',
          default: false
        }]);
        
        if (!confirm) {
          console.log(chalk.yellow('Reset cancelled'));
          return;
        }
        
        const configManager = new ConfigManager(process.cwd());
        await configManager.resetConfig(options.key, options.global);
        
        const message = options.key 
          ? `Configuration key '${options.key}' reset to default`
          : 'Configuration reset to defaults';
        
        console.log(chalk.green(message));
        
      } catch (error) {
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Import configuration from file
  cmd
    .command('import <file>')
    .description('Import configuration from file')
    .option('--merge', 'Merge with existing configuration')
    .option('--global', 'Import to global configuration')
    .action(async (file, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Importing configuration...').start();
      
      try {
        const configManager = new ConfigManager(process.cwd());
        
        if (!await fs.pathExists(file)) {
          throw new Error(`Configuration file not found: ${file}`);
        }
        
        const importedConfig = await fs.readJson(file);
        await configManager.importConfig(importedConfig, {
          merge: options.merge,
          global: options.global
        });
        
        spinner.succeed('Configuration imported successfully');
        
      } catch (error) {
        spinner.fail('Failed to import configuration');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  // Export configuration to file
  cmd
    .command('export <file>')
    .description('Export configuration to file')
    .option('--global', 'Export global configuration')
    .option('--key <key>', 'Export specific key only')
    .action(async (file, options) => {
      const ora = (await import('ora')).default;
      const spinner = ora('Exporting configuration...').start();
      
      try {
        const configManager = new ConfigManager(process.cwd());
        const config = await configManager.getConfig(options.global);
        
        const exportData = options.key ? { [options.key]: config[options.key] } : config;
        
        await fs.ensureDir(path.dirname(file));
        await fs.writeJson(file, exportData, { spaces: 2 });
        
        spinner.succeed(`Configuration exported to: ${file}`);
        
      } catch (error) {
        spinner.fail('Failed to export configuration');
        console.error(chalk.red('Error:'), error.message);
        process.exit(1);
      }
    });

  return cmd;
}

// Helper function to display configuration
function displayConfig(config, prefix = '', depth = 0) {
  const maxDepth = 3;
  
  if (depth > maxDepth) {
    console.log(`${prefix}[Object]`);
    return;
  }
  
  Object.entries(config).forEach(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      console.log(`${chalk.cyan(fullKey)}:`);
      displayConfig(value, fullKey, depth + 1);
    } else {
      const displayValue = Array.isArray(value) 
        ? `[${value.length} items]`
        : JSON.stringify(value);
      console.log(`${chalk.cyan(fullKey)}: ${displayValue}`);
    }
  });
}

// Helper function to get all keys from nested object
function getAllKeys(obj, prefix = '') {
  const keys = [];
  
  Object.entries(obj).forEach(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    keys.push(fullKey);
    
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...getAllKeys(value, fullKey));
    }
  });
  
  return keys;
}