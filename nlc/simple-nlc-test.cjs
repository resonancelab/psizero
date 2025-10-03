#!/usr/bin/env node

/**
 * Simplified NLC Test Script
 * Tests basic quantum communication between two users
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// Test configuration
const USER1 = 'Alice';
const USER2 = 'Bob';
const TEST_MESSAGE = 'Hello quantum world';

// Helper function to run a command and capture output
async function runCommand(command, description) {
  console.log(`\n📋 ${description}`);
  console.log(`   Command: ${command}`);
  
  try {
    const { stdout, stderr } = await execAsync(command, {
      timeout: 30000, // 30 second timeout
      maxBuffer: 1024 * 1024 * 10 // 10MB buffer
    });
    
    if (stderr && !stderr.includes('DEBUG')) {
      console.log(`   ⚠️  Stderr: ${stderr}`);
    }
    
    console.log(`   ✅ Success`);
    return stdout;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    if (error.stdout) {
      console.log(`   Output: ${error.stdout}`);
    }
    throw error;
  }
}

// Helper to delay execution
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  console.log('🧪 Simple NLC Test - Sequential Execution');
  console.log('=========================================\n');

  try {
    // Step 1: Initialize Alice
    console.log('Step 1: Initialize Alice');
    await runCommand(
      `node cli/index.cjs ${USER1} status`,
      'Starting Alice and checking status'
    );
    
    // Wait for Alice to stabilize
    await delay(3000);
    
    // Step 2: Initialize Bob
    console.log('\nStep 2: Initialize Bob');
    await runCommand(
      `node cli/index.cjs ${USER2} status`,
      'Starting Bob and checking status'
    );
    
    // Wait for both users to discover each other
    await delay(5000);
    
    // Step 3: Check user discovery
    console.log('\nStep 3: Verify User Discovery');
    const aliceUsers = await runCommand(
      `node cli/index.cjs ${USER1} users`,
      'Alice checking discovered users'
    );
    
    if (!aliceUsers.includes(USER2)) {
      throw new Error(`Alice did not discover Bob`);
    }
    
    const bobUsers = await runCommand(
      `node cli/index.cjs ${USER2} users`,
      'Bob checking discovered users'
    );
    
    if (!bobUsers.includes(USER1)) {
      throw new Error(`Bob did not discover Alice`);
    }
    
    console.log('   ✅ Both users discovered each other');
    
    // Step 4: Establish entanglement
    console.log('\nStep 4: Establish Quantum Entanglement');
    await runCommand(
      `node cli/index.cjs ${USER1} entangle ${USER2}`,
      'Alice entangling with Bob'
    );
    
    await delay(2000);
    
    await runCommand(
      `node cli/index.cjs ${USER2} entangle ${USER1}`,
      'Bob entangling with Alice'
    );
    
    await delay(2000);
    
    // Step 5: Send quantum message
    console.log('\nStep 5: Send Quantum Message');
    await runCommand(
      `node cli/index.cjs ${USER1} send ${USER2} "${TEST_MESSAGE}"`,
      'Alice sending quantum message to Bob'
    );
    
    // Wait for message propagation
    await delay(5000);
    
    // Step 6: Verify message reception
    console.log('\nStep 6: Verify Message Reception');
    const bobMessages = await runCommand(
      `node cli/index.cjs ${USER2} messages`,
      'Bob checking messages'
    );
    
    if (bobMessages.includes(TEST_MESSAGE)) {
      console.log('   ✅ Message successfully received!');
      console.log('\n🎉 QUANTUM COMMUNICATION TEST PASSED! 🎉');
      console.log('   - Users discovered each other');
      console.log('   - Quantum entanglement established');
      console.log('   - Non-local message transmitted');
      console.log('   - Message received intact');
    } else {
      console.log('   ❌ Message not found in Bob\'s messages');
      console.log('   Bob\'s messages output:');
      console.log(bobMessages);
      throw new Error('Message reception failed');
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main };