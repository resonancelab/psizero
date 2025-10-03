#!/usr/bin/env node

import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cliDir = path.dirname(__dirname);

class CLIBuilder {
  constructor() {
    this.distDir = path.join(cliDir, 'dist');
  }

  async runCommand(command, args, options = {}) {
    return new Promise((resolve, reject) => {
      console.log(chalk.blue(`Running: ${command} ${args.join(' ')}`));
      
      const child = spawn(command, args, {
        stdio: 'inherit',
        cwd: cliDir,
        ...options
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Command failed with exit code ${code}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  async ensureDistDirectory() {
    try {
      await fs.access(this.distDir);
      console.log(chalk.yellow('Cleaning existing dist directory...'));
      await fs.rm(this.distDir, { recursive: true, force: true });
    } catch (error) {
      // Directory doesn't exist, which is fine
    }
    
    await fs.mkdir(this.distDir, { recursive: true });
    console.log(chalk.green('Created dist directory'));
  }

  async checkDependencies() {
    console.log(chalk.blue('Checking build dependencies...'));
    
    try {
      // Check if pkg is installed
      await this.runCommand('npx', ['pkg', '--version'], { stdio: 'pipe' });
      console.log(chalk.green('✓ pkg is available'));
    } catch (error) {
      console.log(chalk.yellow('Installing pkg...'));
      await this.runCommand('npm', ['install', '--save-dev', 'pkg']);
    }

    try {
      // Check if nexe is installed
      await this.runCommand('npx', ['nexe', '--version'], { stdio: 'pipe' });
      console.log(chalk.green('✓ nexe is available'));
    } catch (error) {
      console.log(chalk.yellow('Installing nexe...'));
      await this.runCommand('npm', ['install', '--save-dev', 'nexe']);
    }
  }

  async buildWithPkg() {
    console.log(chalk.bold.blue('\nBuilding with pkg...'));
    
    const targets = [
      'node18-linux-x64',
      'node18-macos-x64',
      'node18-macos-arm64',
      'node18-win-x64'
    ];

    for (const target of targets) {
      console.log(chalk.blue(`Building for ${target}...`));
      
      const outputName = target.includes('win') ? 'resonnet.exe' : 'resonnet';
      const outputPath = path.join(this.distDir, target.replace('node18-', ''), outputName);
      
      // Ensure target directory exists
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      
      try {
        await this.runCommand('npx', [
          'pkg',
          'index.js',
          '--target', target,
          '--output', outputPath,
          '--compress', 'Brotli'
        ]);
        
        console.log(chalk.green(`✓ Built ${target}: ${outputPath}`));
      } catch (error) {
        console.log(chalk.red(`✗ Failed to build ${target}: ${error.message}`));
      }
    }
  }

  async buildWithNexe() {
    console.log(chalk.bold.blue('\nBuilding with nexe (alternative)...'));
    
    const targets = [
      { platform: 'linux', arch: 'x64' },
      { platform: 'darwin', arch: 'x64' },
      { platform: 'darwin', arch: 'arm64' },
      { platform: 'win32', arch: 'x64' }
    ];

    for (const target of targets) {
      console.log(chalk.blue(`Building for ${target.platform}-${target.arch}...`));
      
      const outputName = target.platform === 'win32' ? 'resonnet-nexe.exe' : 'resonnet-nexe';
      const outputPath = path.join(this.distDir, `${target.platform}-${target.arch}`, outputName);
      
      // Ensure target directory exists
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      
      try {
        await this.runCommand('npx', [
          'nexe',
          'index.js',
          '--target', `${target.platform}-${target.arch}`,
          '--output', outputPath,
          '--build'
        ]);
        
        console.log(chalk.green(`✓ Built ${target.platform}-${target.arch}: ${outputPath}`));
      } catch (error) {
        console.log(chalk.red(`✗ Failed to build ${target.platform}-${target.arch}: ${error.message}`));
      }
    }
  }

  async createPackageInfo() {
    console.log(chalk.blue('Creating package information...'));
    
    const packageJson = JSON.parse(await fs.readFile(path.join(cliDir, 'package.json'), 'utf8'));
    
    const buildInfo = {
      name: packageJson.name,
      version: packageJson.version,
      description: packageJson.description,
      buildDate: new Date().toISOString(),
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      targets: [
        'linux-x64',
        'macos-x64',
        'macos-arm64',
        'win32-x64'
      ]
    };
    
    await fs.writeFile(
      path.join(this.distDir, 'build-info.json'),
      JSON.stringify(buildInfo, null, 2)
    );
    
    console.log(chalk.green('✓ Created build-info.json'));
  }

  async copyAssets() {
    console.log(chalk.blue('Copying assets...'));
    
    const assets = ['README.md', 'USAGE.md', 'LICENSE'];
    
    for (const asset of assets) {
      try {
        const source = path.join(cliDir, asset);
        const dest = path.join(this.distDir, asset);
        await fs.copyFile(source, dest);
        console.log(chalk.green(`✓ Copied ${asset}`));
      } catch (error) {
        console.log(chalk.yellow(`⚠ Could not copy ${asset}: ${error.message}`));
      }
    }
  }

  async createInstallScripts() {
    console.log(chalk.blue('Creating install scripts...'));
    
    // Linux/macOS install script
    const unixInstall = `#!/bin/bash
set -e

# ResonNet CLI Installation Script

INSTALL_DIR="/usr/local/bin"
BINARY_NAME="resonnet"

# Detect platform and architecture
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)

case $ARCH in
  x86_64) ARCH="x64" ;;
  arm64|aarch64) ARCH="arm64" ;;
  *) echo "Unsupported architecture: $ARCH"; exit 1 ;;
esac

case $OS in
  linux) PLATFORM="linux" ;;
  darwin) PLATFORM="macos" ;;
  *) echo "Unsupported platform: $OS"; exit 1 ;;
esac

BINARY_PATH="$PLATFORM-$ARCH/$BINARY_NAME"

echo "Installing ResonNet CLI for $PLATFORM-$ARCH..."

# Check if binary exists
if [ ! -f "$BINARY_PATH" ]; then
  echo "Error: Binary not found at $BINARY_PATH"
  echo "Available binaries:"
  ls -la */resonnet* 2>/dev/null || echo "No binaries found"
  exit 1
fi

# Install binary
if [ -w "$INSTALL_DIR" ]; then
  cp "$BINARY_PATH" "$INSTALL_DIR/$BINARY_NAME"
  chmod +x "$INSTALL_DIR/$BINARY_NAME"
else
  echo "Installing to $INSTALL_DIR (requires sudo)..."
  sudo cp "$BINARY_PATH" "$INSTALL_DIR/$BINARY_NAME"
  sudo chmod +x "$INSTALL_DIR/$BINARY_NAME"
fi

echo "✓ ResonNet CLI installed successfully!"
echo "Run 'resonnet --help' to get started."
`;

    // Windows install script
    const windowsInstall = `@echo off
setlocal enabledelayedexpansion

echo Installing ResonNet CLI for Windows...

set "BINARY_PATH=win32-x64\\resonnet.exe"
set "INSTALL_DIR=%USERPROFILE%\\AppData\\Local\\Programs\\ResonNet"
set "BINARY_NAME=resonnet.exe"

if not exist "%BINARY_PATH%" (
  echo Error: Binary not found at %BINARY_PATH%
  echo Available binaries:
  dir /b *\\resonnet* 2>nul || echo No binaries found
  exit /b 1
)

if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

copy "%BINARY_PATH%" "%INSTALL_DIR%\\%BINARY_NAME%" >nul
if errorlevel 1 (
  echo Error: Failed to copy binary
  exit /b 1
)

echo Adding to PATH...
for /f "tokens=2*" %%a in ('reg query "HKCU\\Environment" /v PATH 2^>nul') do set "CURRENT_PATH=%%b"
echo !CURRENT_PATH! | find /i "%INSTALL_DIR%" >nul
if errorlevel 1 (
  reg add "HKCU\\Environment" /v PATH /t REG_EXPAND_SZ /d "!CURRENT_PATH!;%INSTALL_DIR%" /f >nul
  echo PATH updated. Please restart your command prompt.
)

echo.
echo ✓ ResonNet CLI installed successfully!
echo Run 'resonnet --help' to get started.
echo.
pause
`;

    await fs.writeFile(path.join(this.distDir, 'install.sh'), unixInstall);
    await fs.writeFile(path.join(this.distDir, 'install.bat'), windowsInstall);
    
    // Make install.sh executable
    try {
      await fs.chmod(path.join(this.distDir, 'install.sh'), 0o755);
    } catch (error) {
      // Ignore on Windows
    }
    
    console.log(chalk.green('✓ Created install scripts'));
  }

  async generateChecksums() {
    console.log(chalk.blue('Generating checksums...'));
    
    const crypto = await import('crypto');
    const checksums = {};
    
    async function hashFile(filePath) {
      const data = await fs.readFile(filePath);
      return crypto.createHash('sha256').update(data).digest('hex');
    }
    
    // Find all binary files
    const platforms = ['linux-x64', 'macos-x64', 'macos-arm64', 'win32-x64'];
    
    for (const platform of platforms) {
      const platformDir = path.join(this.distDir, platform);
      try {
        const files = await fs.readdir(platformDir);
        for (const file of files) {
          if (file.startsWith('resonnet')) {
            const filePath = path.join(platformDir, file);
            const hash = await hashFile(filePath);
            checksums[`${platform}/${file}`] = hash;
          }
        }
      } catch (error) {
        console.log(chalk.yellow(`⚠ Could not process ${platform}: ${error.message}`));
      }
    }
    
    await fs.writeFile(
      path.join(this.distDir, 'checksums.txt'),
      Object.entries(checksums)
        .map(([file, hash]) => `${hash}  ${file}`)
        .join('\n') + '\n'
    );
    
    console.log(chalk.green('✓ Generated checksums.txt'));
  }

  async build() {
    console.log(chalk.bold.blue('ResonNet CLI Build Process\n'));
    
    try {
      await this.ensureDistDirectory();
      await this.checkDependencies();
      await this.buildWithPkg();
      // await this.buildWithNexe(); // Alternative builder, commented out for now
      await this.createPackageInfo();
      await this.copyAssets();
      await this.createInstallScripts();
      await this.generateChecksums();
      
      console.log('\n' + chalk.bold.green('✅ Build completed successfully!'));
      console.log('\nGenerated files:');
      
      const files = await fs.readdir(this.distDir, { recursive: true });
      for (const file of files) {
        console.log(`  ${file}`);
      }
      
      console.log('\n' + chalk.bold.cyan('Next steps:'));
      console.log('1. Test the binaries on target platforms');
      console.log('2. Create release packages');
      console.log('3. Upload to distribution channels');
      
    } catch (error) {
      console.error('\n' + chalk.bold.red('❌ Build failed:'), error.message);
      process.exit(1);
    }
  }
}

// Run build if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const builder = new CLIBuilder();
  builder.build();
}

export { CLIBuilder };