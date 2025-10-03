#!/usr/bin/env node

/**
 * Quantum Communication CLI - Main Entry Point
 * 
 * A command-line client that uses the actual RNET backend at localhost:8080
 * to test real quantum entanglement and non-local message transmission.
 * 
 * Usage:
 *   node cli/index.cjs [username]
 *   node quantum-comm-cli.cjs [username]  # Legacy compatibility
 */

const { RNETClient } = require('./rnet-client.cjs');

// Main execution
async function main() {
  const username = process.argv[2];
  const rawCommands = process.argv.slice(3); // Additional arguments as commands

  if (!username) {
    console.log(`Usage: node cli/index.cjs <username> [command [args...]]`);
    console.log(`Examples:`);
    console.log(`  node cli/index.cjs Alice                    # Interactive mode`);
    console.log(`  node cli/index.cjs Alice entangle Bob       # Execute command and exit`);
    console.log(`  node cli/index.cjs Alice send Bob "hello world"  # Command with quoted message`);
    process.exit(1);
  }

  const client = new RNETClient(username);

  try {
    // Connect to RNET backend
    await client.connectToNetwork();
    console.log(`✅ ${client.username}: Network connection established`);

    // Wait a moment for initial discovery
    console.log(`⏳ ${client.username}: Waiting for initial discovery...`);
    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log(`👋 ${client.username}: Connected to RNET`);
    client.printStatus();

    // Check if we have commands to execute
    if (rawCommands.length > 0) {
      console.log(`🎯 Executing command: ${rawCommands.join(' ')}`);

      // Join all arguments into a single command line
      const commandLine = rawCommands.join(' ');
      await client.executeCommand(commandLine);

      console.log(`✅ Command executed`);
      await client.disconnect();
      process.exit(0);
    } else {
      // Start interactive mode
      console.log(`🎮 Starting interactive mode...`);
      client.startInteractiveMode();
    }

  } catch (error) {
    console.error(`❌ Failed to start client:`, error.message);
    process.exit(1);
  }

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log(`\n👋 ${client.username}: SIGINT received, shutting down...`);
    console.log(`   Clearing telemetry interval...`);
    await client.disconnect();
    console.log(`   Disconnect complete, closing readline interface...`);
    console.log(`   Exiting...`);
    process.exit(0);
  });
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main };