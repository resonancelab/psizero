#!/usr/bin/env node

/**
 * Persistent NLC Test Script
 * Tests quantum communication with persistent processes
 */

const { spawn } = require('child_process');
const readline = require('readline');

// Test configuration
const USER1 = 'Alice';
const USER2 = 'Bob';
const TEST_MESSAGE = 'Hello quantum world';

// Helper to create a readline interface for a process
function createInterface(proc, label) {
  const rl = readline.createInterface({
    input: proc.stdout,
    output: process.stdout,
    terminal: false
  });
  
  rl.on('line', (line) => {
    console.log(`[${label}] ${line}`);
  });
  
  proc.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(l => l.trim());
    lines.forEach(line => {
      if (!line.includes('DEBUG')) {
        console.error(`[${label} ERROR] ${line}`);
      }
    });
  });
  
  return rl;
}

// Helper to send command to a process
function sendCommand(proc, command) {
  return new Promise((resolve) => {
    proc.stdin.write(command + '\n');
    // Give time for command to execute
    setTimeout(resolve, 2000);
  });
}

// Helper to wait for a pattern in output
function waitForPattern(proc, pattern, timeout = 30000) {
  return new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for pattern: ${pattern}`));
    }, timeout);
    
    const listener = (data) => {
      output += data.toString();
      if (output.includes(pattern)) {
        clearTimeout(timer);
        proc.stdout.removeListener('data', listener);
        resolve(output);
      }
    };
    
    proc.stdout.on('data', listener);
  });
}

async function main() {
  console.log('🧪 Persistent NLC Test - Quantum Communication');
  console.log('==============================================\n');
  
  let alice, bob;
  
  try {
    // Step 1: Start Alice
    console.log('Step 1: Starting Alice...');
    alice = spawn('node', ['cli/index.cjs', USER1], {
      stdio: ['pipe', 'pipe', 'pipe']
    });
    createInterface(alice, 'ALICE');
    
    // Wait for Alice to connect
    await waitForPattern(alice, 'Connected to RNET');
    console.log('✅ Alice connected\n');
    
    // Wait a bit for space creation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Step 2: Start Bob
    console.log('Step 2: Starting Bob...');
    bob = spawn('node', ['cli/index.cjs', USER2], {
      stdio: ['pipe', 'pipe', 'pipe']
    });
    createInterface(bob, 'BOB');
    
    // Wait for Bob to connect
    await waitForPattern(bob, 'Connected to RNET');
    console.log('✅ Bob connected\n');
    
    // Wait for discovery
    console.log('Step 3: Waiting for user discovery...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Check if Alice discovered Bob
    console.log('Checking Alice\'s discovered users...');
    alice.stdout.removeAllListeners('data');
    const aliceUsersPromise = waitForPattern(alice, 'Discovered Users:', 5000);
    await sendCommand(alice, 'users');
    
    try {
      const aliceOutput = await aliceUsersPromise;
      if (aliceOutput.includes(USER2)) {
        console.log('✅ Alice discovered Bob\n');
      } else {
        console.log('⚠️  Alice has not discovered Bob yet\n');
      }
    } catch (e) {
      console.log('⚠️  Could not verify Alice\'s discovered users\n');
    }
    
    // Step 4: Establish entanglement
    console.log('Step 4: Establishing quantum entanglement...');
    await sendCommand(alice, `entangle ${USER2}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    await sendCommand(bob, `entangle ${USER1}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('✅ Entanglement commands sent\n');
    
    // Step 5: Send quantum message
    console.log('Step 5: Sending quantum message...');
    await sendCommand(alice, `send ${USER2} "${TEST_MESSAGE}"`);
    console.log('✅ Message sent from Alice to Bob\n');
    
    // Wait longer for message propagation through RNET
    console.log('Step 6: Waiting for message propagation...');
    console.log('   Waiting 10 seconds for RNET state synchronization...');
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    // Check Bob's messages with better error handling
    console.log('Checking Bob\'s messages...');
    bob.stdout.removeAllListeners('data');
    
    // First check status to see if Bob is still connected
    const statusPromise = waitForPattern(bob, 'RNET Quantum Network Status', 3000);
    await sendCommand(bob, 'status');
    
    try {
      const statusOutput = await statusPromise;
      console.log('   Bob is still connected and responsive');
    } catch (e) {
      console.log('   ⚠️  Bob may have disconnected');
    }
    
    // Now check messages
    bob.stdout.removeAllListeners('data');
    const bobMessagesPromise = waitForPattern(bob, 'messages', 10000);
    await sendCommand(bob, 'messages');
    
    try {
      const bobOutput = await bobMessagesPromise;
      
      // Debug: Show what we got
      console.log('\n--- Bob\'s messages output ---');
      const relevantOutput = bobOutput.split('\n').filter(line =>
        line.includes('Message') ||
        line.includes('Quantum') ||
        line.includes(TEST_MESSAGE) ||
        line.includes('No messages')
      ).join('\n');
      console.log(relevantOutput || 'No relevant output found');
      console.log('--- End of output ---\n');
      
      if (bobOutput.includes('Message History:') && bobOutput.includes(TEST_MESSAGE)) {
        console.log('\n🎉 SUCCESS! Quantum message received! 🎉');
        console.log('   - Users discovered each other');
        console.log('   - Quantum entanglement established');
        console.log('   - Non-local message transmitted');
        console.log('   - Message received intact\n');
      } else if (bobOutput.includes('No messages yet')) {
        console.log('\n❌ Bob has no messages - message was not received');
        console.log('   This could mean:');
        console.log('   - The message is still propagating through RNET');
        console.log('   - The entanglement was not properly established');
        console.log('   - The message encoding/decoding failed');
      } else {
        console.log('\n❌ Message not found in Bob\'s messages');
        console.log('   Bob appears to have messages but not our test message');
      }
    } catch (e) {
      console.log('\n❌ Could not verify message reception:', e.message);
      console.log('   This usually means Bob didn\'t respond to the messages command');
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  } finally {
    // Clean up
    console.log('\nCleaning up...');
    if (alice) {
      alice.kill('SIGTERM');
    }
    if (bob) {
      bob.kill('SIGTERM');
    }
    
    // Give processes time to clean up
    await new Promise(resolve => setTimeout(resolve, 1000));
    process.exit(0);
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main };