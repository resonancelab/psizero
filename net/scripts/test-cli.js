#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cliPath = path.join(__dirname, '..', 'index.js');

class CLITester {
  constructor() {
    this.passed = 0;
    this.failed = 0;
    this.tests = [];
  }

  async runCommand(args, options = {}) {
    return new Promise((resolve, reject) => {
      const child = spawn('node', [cliPath, ...args], {
        stdio: ['pipe', 'pipe', 'pipe'],
        ...options
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        resolve({
          code,
          stdout,
          stderr,
          success: code === 0
        });
      });

      child.on('error', (error) => {
        reject(error);
      });

      // Send input if provided
      if (options.input) {
        child.stdin.write(options.input);
        child.stdin.end();
      }
    });
  }

  async test(name, testFn) {
    process.stdout.write(`Testing ${name}... `);
    
    try {
      await testFn();
      console.log(chalk.green('✓ PASS'));
      this.passed++;
    } catch (error) {
      console.log(chalk.red('✗ FAIL'));
      console.log(chalk.red(`  Error: ${error.message}`));
      this.failed++;
    }
    
    this.tests.push({ name, passed: this.failed === 0 });
  }

  async runAllTests() {
    console.log(chalk.bold.blue('ResonNet CLI End-to-End Tests\n'));

    // Basic CLI functionality tests
    await this.test('CLI loads without errors', async () => {
      const result = await this.runCommand(['--help']);
      if (!result.success) {
        throw new Error(`CLI failed to load: ${result.stderr}`);
      }
      if (!result.stdout.includes('ResonNet CLI')) {
        throw new Error('Help output does not contain expected content');
      }
    });

    await this.test('Version command works', async () => {
      const result = await this.runCommand(['--version']);
      if (!result.success) {
        throw new Error(`Version command failed: ${result.stderr}`);
      }
      if (!result.stdout.match(/\d+\.\d+\.\d+/)) {
        throw new Error('Version output does not contain version number');
      }
    });

    // Command structure tests
    await this.test('Identity command exists', async () => {
      const result = await this.runCommand(['identity', '--help']);
      if (!result.success) {
        throw new Error(`Identity command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('Identity management')) {
        throw new Error('Identity help does not contain expected description');
      }
    });

    await this.test('Domain command exists', async () => {
      const result = await this.runCommand(['domain', '--help']);
      if (!result.success) {
        throw new Error(`Domain command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('domain')) {
        throw new Error('Domain help does not contain expected content');
      }
    });

    await this.test('Validator command exists', async () => {
      const result = await this.runCommand(['validator', '--help']);
      if (!result.success) {
        throw new Error(`Validator command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('validator')) {
        throw new Error('Validator help does not contain expected content');
      }
    });

    await this.test('Quantum command exists', async () => {
      const result = await this.runCommand(['quantum', '--help']);
      if (!result.success) {
        throw new Error(`Quantum command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('quantum')) {
        throw new Error('Quantum help does not contain expected content');
      }
    });

    await this.test('Memory command exists', async () => {
      const result = await this.runCommand(['memory', '--help']);
      if (!result.success) {
        throw new Error(`Memory command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('memory')) {
        throw new Error('Memory help does not contain expected content');
      }
    });

    await this.test('Entanglement command exists', async () => {
      const result = await this.runCommand(['entanglement', '--help']);
      if (!result.success) {
        throw new Error(`Entanglement command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('entanglement')) {
        throw new Error('Entanglement help does not contain expected content');
      }
    });

    await this.test('Transaction command exists', async () => {
      const result = await this.runCommand(['transaction', '--help']);
      if (!result.success) {
        throw new Error(`Transaction command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('transaction')) {
        throw new Error('Transaction help does not contain expected content');
      }
    });

    await this.test('Bridge command exists', async () => {
      const result = await this.runCommand(['bridge', '--help']);
      if (!result.success) {
        throw new Error(`Bridge command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('bridge')) {
        throw new Error('Bridge help does not contain expected content');
      }
    });

    await this.test('Multisig command exists', async () => {
      const result = await this.runCommand(['multisig', '--help']);
      if (!result.success) {
        throw new Error(`Multisig command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('multisig')) {
        throw new Error('Multisig help does not contain expected content');
      }
    });

    await this.test('KYC command exists', async () => {
      const result = await this.runCommand(['kyc', '--help']);
      if (!result.success) {
        throw new Error(`KYC command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('KYC')) {
        throw new Error('KYC help does not contain expected content');
      }
    });

    await this.test('Watch command exists', async () => {
      const result = await this.runCommand(['watch', '--help']);
      if (!result.success) {
        throw new Error(`Watch command failed: ${result.stderr}`);
      }
      if (!result.stdout.includes('watch')) {
        throw new Error('Watch help does not contain expected content');
      }
    });

    // Configuration tests
    await this.test('Config command works', async () => {
      const result = await this.runCommand(['config', '--help']);
      if (!result.success) {
        throw new Error(`Config command failed: ${result.stderr}`);
      }
    });

    // Global options tests
    await this.test('Global endpoint option works', async () => {
      const result = await this.runCommand(['--endpoint', 'http://test.example.com', '--help']);
      if (!result.success) {
        throw new Error(`Global endpoint option failed: ${result.stderr}`);
      }
    });

    await this.test('Global format option works', async () => {
      const result = await this.runCommand(['--format', 'json', '--help']);
      if (!result.success) {
        throw new Error(`Global format option failed: ${result.stderr}`);
      }
    });

    await this.test('Global verbose option works', async () => {
      const result = await this.runCommand(['--verbose', '--help']);
      if (!result.success) {
        throw new Error(`Global verbose option failed: ${result.stderr}`);
      }
    });

    // Subcommand structure tests
    await this.test('Identity subcommands exist', async () => {
      const result = await this.runCommand(['identity', '--help']);
      const expectedSubcommands = ['create', 'get', 'list', 'update', 'export', 'import'];
      
      for (const subcmd of expectedSubcommands) {
        if (!result.stdout.includes(subcmd)) {
          throw new Error(`Identity command missing subcommand: ${subcmd}`);
        }
      }
    });

    await this.test('Quantum subcommands exist', async () => {
      const result = await this.runCommand(['quantum', '--help']);
      const expectedSubcommands = ['coherence', 'resonance', 'entangle', 'field', 'sync'];
      
      for (const subcmd of expectedSubcommands) {
        if (!result.stdout.includes(subcmd)) {
          throw new Error(`Quantum command missing subcommand: ${subcmd}`);
        }
      }
    });

    await this.test('Transaction subcommands exist', async () => {
      const result = await this.runCommand(['transaction', '--help']);
      const expectedSubcommands = ['create', 'get', 'list', 'cancel'];
      
      for (const subcmd of expectedSubcommands) {
        if (!result.stdout.includes(subcmd)) {
          throw new Error(`Transaction command missing subcommand: ${subcmd}`);
        }
      }
    });

    // Error handling tests
    await this.test('Invalid command shows error', async () => {
      const result = await this.runCommand(['invalid-command']);
      if (result.success) {
        throw new Error('Invalid command should fail');
      }
      if (!result.stderr.includes('unknown command') && !result.stdout.includes('unknown command')) {
        throw new Error('Error message should mention unknown command');
      }
    });

    await this.test('Invalid subcommand shows error', async () => {
      const result = await this.runCommand(['identity', 'invalid-subcommand']);
      if (result.success) {
        throw new Error('Invalid subcommand should fail');
      }
    });

    // Alias tests
    await this.test('Command aliases work', async () => {
      const result = await this.runCommand(['tx', '--help']); // transaction alias
      if (!result.success) {
        throw new Error(`Transaction alias 'tx' failed: ${result.stderr}`);
      }
    });

    await this.test('Entanglement alias works', async () => {
      const result = await this.runCommand(['ent', '--help']); // entanglement alias
      if (!result.success) {
        throw new Error(`Entanglement alias 'ent' failed: ${result.stderr}`);
      }
    });

    await this.test('Multisig alias works', async () => {
      const result = await this.runCommand(['ms', '--help']); // multisig alias
      if (!result.success) {
        throw new Error(`Multisig alias 'ms' failed: ${result.stderr}`);
      }
    });

    await this.test('Bridge alias works', async () => {
      const result = await this.runCommand(['br', '--help']); // bridge alias
      if (!result.success) {
        throw new Error(`Bridge alias 'br' failed: ${result.stderr}`);
      }
    });

    // Output format tests
    await this.test('JSON output format works', async () => {
      const result = await this.runCommand(['--format', 'json', 'status']);
      // This might fail if no server is running, but we're testing the option parsing
      if (result.stderr && result.stderr.includes('format')) {
        throw new Error('JSON format option not recognized');
      }
    });

    // Module loading tests
    await this.test('All command modules load correctly', async () => {
      // This test ensures all imports work correctly
      const result = await this.runCommand(['--help']);
      if (!result.success) {
        throw new Error(`Module loading failed: ${result.stderr}`);
      }
      
      // Check that all major commands are listed
      const commands = ['identity', 'domain', 'validator', 'quantum', 'memory', 
                       'entanglement', 'transaction', 'bridge', 'multisig', 'kyc', 'watch'];
      
      for (const cmd of commands) {
        if (!result.stdout.includes(cmd)) {
          throw new Error(`Command '${cmd}' not found in help output`);
        }
      }
    });

    // Print results
    console.log('\n' + chalk.bold.blue('Test Results:'));
    console.log(chalk.green(`✓ Passed: ${this.passed}`));
    console.log(chalk.red(`✗ Failed: ${this.failed}`));
    console.log(chalk.blue(`Total: ${this.passed + this.failed}`));

    if (this.failed > 0) {
      console.log('\n' + chalk.red('Some tests failed. Please review the errors above.'));
      process.exit(1);
    } else {
      console.log('\n' + chalk.green('All tests passed! 🎉'));
    }
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new CLITester();
  tester.runAllTests().catch(error => {
    console.error(chalk.red('Test runner error:'), error);
    process.exit(1);
  });
}

export { CLITester };