import { Command } from 'commander';
import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import archiver from 'archiver';
import { RuntimeManager } from '../core/runtime-manager.js';
import { TemplateManager } from '../core/template-manager.js';
import { ConfigManager } from '../core/config-manager.js';

const runtimeManager = new RuntimeManager();
const templateManager = new TemplateManager();

export const packageCommand = new Command('package')
  .description('Package deployments for distribution')
  .addHelpText('after', `
Examples:
  $ resonnet package create testnet-v1.0.0 --template testnet
  $ resonnet package create my-network --from ./my-deployment
  $ resonnet package extract testnet-v1.0.0.tar.gz
  $ resonnet package info testnet-v1.0.0.tar.gz
`);

// Create deployment package
packageCommand
  .command('create <name>')
  .description('Create a deployment package')
  .option('-t, --template <template>', 'Use deployment template')
  .option('-f, --from <path>', 'Package existing deployment')
  .option('-o, --output <dir>', 'Output directory', '.')
  .option('-c, --compress', 'Compress package with gzip')
  .option('--include-runtime', 'Include runtime assets in package')
  .option('--metadata <json>', 'Additional metadata for package')
  .action(async (name, options) => {
    try {
      const outputDir = path.resolve(options.output);
      await fs.ensureDir(outputDir);

      const packageName = name.endsWith('.tar.gz') || name.endsWith('.tar') 
        ? name 
        : options.compress ? `${name}.tar.gz` : `${name}.tar`;
      
      const outputPath = path.join(outputDir, packageName);
      const tempDir = path.join(process.cwd(), `.tmp-package-${Date.now()}`);

      console.log(chalk.blue(`Creating deployment package: ${packageName}`));

      // Create package structure
      await fs.ensureDir(tempDir);
      const packageDir = path.join(tempDir, name);
      await fs.ensureDir(packageDir);

      // Create package manifest
      const manifest = {
        name,
        version: '1.0.0',
        created: new Date().toISOString(),
        type: 'resonnet-deployment',
        metadata: options.metadata ? JSON.parse(options.metadata) : {}
      };

      if (options.from) {
        // Package existing deployment
        const sourcePath = path.resolve(options.from);
        if (!await fs.pathExists(sourcePath)) {
          throw new Error(`Source deployment not found: ${sourcePath}`);
        }

        console.log(chalk.gray(`Packaging from: ${sourcePath}`));
        
        // Copy deployment files
        await fs.copy(sourcePath, packageDir, {
          filter: (src) => !src.includes('node_modules') && !src.includes('.git')
        });

        // Read deployment config if exists
        const configPath = path.join(sourcePath, 'resonnet.json');
        if (await fs.pathExists(configPath)) {
          const config = await fs.readJson(configPath);
          manifest.template = config.template || 'custom';
          manifest.nodes = config.nodes?.length || 0;
        }
      } else if (options.template) {
        // Create from template
        console.log(chalk.gray(`Using template: ${options.template}`));
        
        const template = await templateManager.getTemplate(options.template);
        manifest.template = options.template;
        manifest.nodes = template.nodes?.length || 0;

        // Initialize deployment from template
        const configManager = new ConfigManager(packageDir);
        await configManager.initFromTemplate(options.template);

        // Create deployment manifest
        await fs.writeJson(path.join(packageDir, 'manifest.json'), {
          name,
          template: options.template,
          created: new Date().toISOString(),
          status: 'packaged'
        }, { spaces: 2 });
      } else {
        throw new Error('Either --template or --from must be specified');
      }

      // Include runtime assets if requested
      if (options.includeRuntime) {
        console.log(chalk.gray('Including runtime assets...'));
        const runtimeDir = path.join(packageDir, 'runtime');
        await runtimeManager.copyRuntimeAssets(runtimeDir);
        manifest.includesRuntime = true;
      }

      // Write package manifest
      await fs.writeJson(path.join(packageDir, 'package.json'), manifest, { spaces: 2 });

      // Create archive
      console.log(chalk.gray('Creating archive...'));
      
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('tar', {
        gzip: options.compress,
        gzipOptions: { level: 9 }
      });

      output.on('close', () => {
        const size = (archive.pointer() / 1024 / 1024).toFixed(2);
        console.log(chalk.green(`✓ Package created: ${outputPath} (${size} MB)`));
      });

      archive.on('error', (err) => {
        throw err;
      });

      archive.pipe(output);
      archive.directory(packageDir, false);
      await archive.finalize();

      // Clean up
      await fs.remove(tempDir);

    } catch (error) {
      console.error(chalk.red('Error creating package:'), error.message);
      process.exit(1);
    }
  });

// Extract deployment package
packageCommand
  .command('extract <package>')
  .description('Extract a deployment package')
  .option('-o, --output <dir>', 'Output directory', '.')
  .option('-f, --force', 'Overwrite existing files')
  .action(async (packagePath, options) => {
    try {
      const resolvedPath = path.resolve(packagePath);
      if (!await fs.pathExists(resolvedPath)) {
        throw new Error(`Package not found: ${packagePath}`);
      }

      const outputDir = path.resolve(options.output);
      
      console.log(chalk.blue(`Extracting package: ${packagePath}`));
      console.log(chalk.gray(`Output directory: ${outputDir}`));

      // Check if output directory exists and has files
      if (await fs.pathExists(outputDir)) {
        const files = await fs.readdir(outputDir);
        if (files.length > 0 && !options.force) {
          throw new Error('Output directory is not empty. Use --force to overwrite.');
        }
      }

      await fs.ensureDir(outputDir);

      // Extract archive
      const tar = await import('tar');
      await tar.extract({
        file: resolvedPath,
        cwd: outputDir
      });

      console.log(chalk.green('✓ Package extracted successfully'));

      // Read and display package info
      const packageJsonPath = path.join(outputDir, Object.values(await fs.readdir(outputDir))[0], 'package.json');
      if (await fs.pathExists(packageJsonPath)) {
        const packageInfo = await fs.readJson(packageJsonPath);
        console.log(chalk.gray('\nPackage Info:'));
        console.log(chalk.gray(`  Name: ${packageInfo.name}`));
        console.log(chalk.gray(`  Template: ${packageInfo.template || 'custom'}`));
        console.log(chalk.gray(`  Created: ${new Date(packageInfo.created).toLocaleString()}`));
        if (packageInfo.includesRuntime) {
          console.log(chalk.gray('  Runtime: Included'));
        }
      }

    } catch (error) {
      console.error(chalk.red('Error extracting package:'), error.message);
      process.exit(1);
    }
  });

// Show package info
packageCommand
  .command('info <package>')
  .description('Show information about a deployment package')
  .action(async (packagePath) => {
    try {
      const resolvedPath = path.resolve(packagePath);
      if (!await fs.pathExists(resolvedPath)) {
        throw new Error(`Package not found: ${packagePath}`);
      }

      console.log(chalk.blue(`Package: ${path.basename(packagePath)}`));
      console.log(chalk.gray('─'.repeat(50)));

      // Get file stats
      const stats = await fs.stat(resolvedPath);
      console.log(chalk.cyan('File Info:'));
      console.log(`  Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Modified: ${stats.mtime.toLocaleString()}`);

      // Extract and read package.json
      const tempDir = path.join(process.cwd(), `.tmp-info-${Date.now()}`);
      await fs.ensureDir(tempDir);

      const tar = await import('tar');
      
      // List files in archive
      const files = [];
      await tar.list({
        file: resolvedPath,
        onentry: (entry) => files.push(entry.path)
      });

      // Extract just the package.json
      const packageJsonFile = files.find(f => f.endsWith('package.json'));
      if (packageJsonFile) {
        await tar.extract({
          file: resolvedPath,
          cwd: tempDir,
          filter: (path) => path === packageJsonFile
        });

        const packageInfo = await fs.readJson(path.join(tempDir, packageJsonFile));
        
        console.log(chalk.cyan('\nPackage Contents:'));
        console.log(`  Name: ${packageInfo.name}`);
        console.log(`  Version: ${packageInfo.version || '1.0.0'}`);
        console.log(`  Template: ${packageInfo.template || 'custom'}`);
        console.log(`  Created: ${new Date(packageInfo.created).toLocaleString()}`);
        console.log(`  Nodes: ${packageInfo.nodes || 'unknown'}`);
        console.log(`  Runtime Included: ${packageInfo.includesRuntime ? 'Yes' : 'No'}`);

        if (packageInfo.metadata && Object.keys(packageInfo.metadata).length > 0) {
          console.log(chalk.cyan('\nMetadata:'));
          Object.entries(packageInfo.metadata).forEach(([key, value]) => {
            console.log(`  ${key}: ${value}`);
          });
        }
      }

      console.log(chalk.cyan('\nArchive Contents:'));
      console.log(`  Total Files: ${files.length}`);
      
      // Group files by type
      const fileTypes = {};
      files.forEach(file => {
        const ext = path.extname(file) || 'directory';
        fileTypes[ext] = (fileTypes[ext] || 0) + 1;
      });

      Object.entries(fileTypes).forEach(([type, count]) => {
        console.log(`  ${type}: ${count}`);
      });

      // Clean up
      await fs.remove(tempDir);

    } catch (error) {
      console.error(chalk.red('Error reading package info:'), error.message);
      process.exit(1);
    }
  });

export function createPackageCommand() {
  return packageCommand;
}