import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { RuntimeManager } from '../core/runtime-manager.js';
import fs from 'fs-extra';
import path from 'path';

const runtimeManager = new RuntimeManager();

export const runtimeCommand = new Command('runtime')
  .description('Manage runtime assets (WASM modules, scripts, configs)')
  .addHelpText('after', `
Examples:
  $ resonnet runtime list              # List all runtime assets
  $ resonnet runtime validate          # Validate required assets are present
  $ resonnet runtime copy ./deploy     # Copy runtime assets to deployment
  $ resonnet runtime info resonnet-core.wasm  # Show info about specific asset
`);

// List runtime assets
runtimeCommand
  .command('list')
  .description('List all runtime assets')
  .option('-t, --type <type>', 'Filter by asset type (wasm, script, config, types, web, shell)')
  .action(async (options) => {
    try {
      const assets = await runtimeManager.listRuntimeAssets();
      
      let filtered = assets;
      if (options.type) {
        filtered = assets.filter(a => a.type === options.type);
      }

      if (filtered.length === 0) {
        console.log(chalk.yellow('No runtime assets found'));
        return;
      }

      const table = new Table({
        head: ['Asset', 'Type', 'Size'],
        style: { head: ['cyan'] }
      });

      const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
      };

      filtered.forEach(asset => {
        table.push([
          asset.name,
          chalk.blue(asset.type),
          formatSize(asset.size)
        ]);
      });

      console.log(table.toString());
      console.log(chalk.gray(`\nTotal: ${filtered.length} assets`));
    } catch (error) {
      console.error(chalk.red('Error listing runtime assets:'), error.message);
      process.exit(1);
    }
  });

// Validate runtime assets
runtimeCommand
  .command('validate')
  .description('Validate required runtime assets are present')
  .action(async () => {
    try {
      console.log(chalk.blue('Validating runtime assets...'));
      
      const validation = await runtimeManager.validateRuntimeAssets();
      
      if (validation.valid) {
        console.log(chalk.green('✓ All required runtime assets are present'));
      } else {
        console.log(chalk.red('✗ Missing required runtime assets:'));
        validation.missing.forEach(asset => {
          console.log(chalk.red(`  - ${asset}`));
        });
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error validating runtime assets:'), error.message);
      process.exit(1);
    }
  });

// Copy runtime assets
runtimeCommand
  .command('copy <target>')
  .description('Copy runtime assets to target directory')
  .option('-a, --assets <assets...>', 'Specific assets to copy (default: all)')
  .option('-f, --force', 'Overwrite existing files')
  .action(async (target, options) => {
    try {
      const targetPath = path.resolve(target);
      
      if (await fs.pathExists(targetPath) && !options.force) {
        const files = await fs.readdir(targetPath);
        if (files.length > 0) {
          console.error(chalk.red('Target directory is not empty. Use --force to overwrite.'));
          process.exit(1);
        }
      }

      console.log(chalk.blue(`Copying runtime assets to ${targetPath}...`));
      
      await runtimeManager.copyRuntimeAssets(targetPath, options.assets || []);
      
      console.log(chalk.green('✓ Runtime assets copied successfully'));
    } catch (error) {
      console.error(chalk.red('Error copying runtime assets:'), error.message);
      process.exit(1);
    }
  });

// Show asset info
runtimeCommand
  .command('info <asset>')
  .description('Show information about a specific runtime asset')
  .action(async (assetName) => {
    try {
      const assetPath = await runtimeManager.getRuntimeAsset(assetName);
      const stat = await fs.stat(assetPath);
      
      console.log(chalk.blue(`Runtime Asset: ${assetName}`));
      console.log(chalk.gray('─'.repeat(40)));
      
      const info = {
        'Path': assetPath,
        'Size': `${stat.size} bytes`,
        'Modified': stat.mtime.toLocaleString(),
        'Type': path.extname(assetName).slice(1).toUpperCase() || 'Unknown'
      };

      Object.entries(info).forEach(([key, value]) => {
        console.log(`${chalk.cyan(key.padEnd(12))} ${value}`);
      });

      // Special handling for WASM modules
      if (assetName.endsWith('.wasm')) {
        const moduleName = path.basename(assetName, '.wasm');
        const module = await runtimeManager.getWasmModule(moduleName);
        
        if (module.js) {
          console.log(`${chalk.cyan('JavaScript'.padEnd(12))} ${path.basename(module.js)}`);
        }
        if (module.types) {
          console.log(`${chalk.cyan('TypeScript'.padEnd(12))} ${path.basename(module.types)}`);
        }
      }
    } catch (error) {
      console.error(chalk.red('Error getting asset info:'), error.message);
      process.exit(1);
    }
  });

export function createRuntimeCommand() {
  return runtimeCommand;
}

// Export runtime assets
runtimeCommand
  .command('export <output>')
  .description('Export runtime assets as a tarball')
  .option('-c, --compress', 'Compress the tarball with gzip')
  .action(async (output, options) => {
    try {
      const outputPath = path.resolve(output);
      const tempDir = path.join(process.cwd(), '.tmp-runtime-export');
      
      console.log(chalk.blue('Exporting runtime assets...'));
      
      // Copy assets to temp directory
      await runtimeManager.copyRuntimeAssets(tempDir);
      
      // Create tarball
      const tarCommand = options.compress 
        ? `tar -czf "${outputPath}" -C "${tempDir}" .`
        : `tar -cf "${outputPath}" -C "${tempDir}" .`;
      
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);
      
      await execAsync(tarCommand);
      
      // Clean up
      await fs.remove(tempDir);
      
      console.log(chalk.green(`✓ Runtime assets exported to ${outputPath}`));
    } catch (error) {
      console.error(chalk.red('Error exporting runtime assets:'), error.message);
      process.exit(1);
    }
  });

// Execute ResoLang script
runtimeCommand
  .command('exec <file>')
  .description('Execute a ResoLang script')
  .action(async (file) => {
    try {
      const compiler = new (await import('../../compiler/index.js')).default();
      const code = await fs.readFile(file, 'utf-8');
      compiler.run(code);
      console.log(chalk.green('✓ Script executed successfully'));
    } catch (error) {
      console.error(chalk.red('Error executing script:'), error.message);
      process.exit(1);
    }
  });