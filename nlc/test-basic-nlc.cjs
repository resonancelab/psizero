#!/usr/bin/env node

/**
 * Basic NLC Test - Simplified quantum communication test
 * Tests basic connectivity and message sending without complex orchestration
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCommand(command, timeoutMs = 30000) {
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: __dirname,
      timeout: timeoutMs
    });
    return { success: true, stdout, stderr };
  } catch (error) {
    return { success: false, error: error.message, stdout: error.stdout || '', stderr: error.stderr || '' };
  }
}

async function main() {
  console.log('🧪 Basic NLC Test - Testing quantum communication fundamentals\n');
  
  try {
    // Step 1: Start Alice and wait for connection
    console.log('Step 1: Starting Alice...');
    const aliceStart = runCommand('echo "status" | node cli/index.cjs Alice', 15000);
    
    // Give Alice time to connect
    await delay(5000);
    
    // Step 2: Start Bob in the same space
    console.log('Step 2: Starting Bob...');
    const bobStart = runCommand('echo "status" | node cli/index.cjs Bob', 15000);
    
    // Wait for both to complete
    const [aliceResult, bobResult] = await Promise.all([aliceStart, bobStart]);
    
    if (!aliceResult.success || !bobResult.success) {
      console.log('❌ Failed to start nodes');
      console.log('Alice:', aliceResult.error || 'Started');
      console.log('Bob:', bobResult.error || 'Started');
      return;
    }
    
    console.log('✅ Both nodes started\n');
    
    // Step 3: Check if they're in the same space
    console.log('Step 3: Checking space membership...');
    
    const aliceSpace = aliceResult.stdout.match(/Space ID: (space_[a-f0-9-]+)/);
    const bobSpace = bobResult.stdout.match(/Space ID: (space_[a-f0-9-]+)/);
    
    if (aliceSpace && bobSpace && aliceSpace[1] === bobSpace[1]) {
      console.log(`✅ Both users in same space: ${aliceSpace[1]}\n`);
    } else {
      console.log('❌ Users not in same space');
      console.log('Alice space:', aliceSpace ? aliceSpace[1] : 'Not found');
      console.log('Bob space:', bobSpace ? bobSpace[1] : 'Not found');
      return;
    }
    
    // Step 4: Wait for discovery and check users
    console.log('Step 4: Waiting for user discovery...');
    await delay(8000); // Give more time for discovery
    
    // Check Alice's discovered users
    console.log('Checking Alice\'s discovered users...');
    const aliceUsers = await runCommand('echo "users" | node cli/index.cjs Alice', 10000);
    
    if (aliceUsers.success && aliceUsers.stdout.includes('Bob')) {
      console.log('✅ Alice discovered Bob');
    } else {
      console.log('❌ Alice has not discovered Bob');
      console.log('Alice users output:', aliceUsers.stdout);
    }
    
    // Check Bob's discovered users
    console.log('Checking Bob\'s discovered users...');
    const bobUsers = await runCommand('echo "users" | node cli/index.cjs Bob', 10000);
    
    if (bobUsers.success && bobUsers.stdout.includes('Alice')) {
      console.log('✅ Bob discovered Alice\n');
    } else {
      console.log('❌ Bob has not discovered Alice');
      console.log('Bob users output:', bobUsers.stdout);
    }
    
    // Step 5: Try direct message sending (without entanglement check)
    console.log('Step 5: Testing direct message sending...');
    
    // First establish entanglement
    console.log('Establishing entanglement...');
    await runCommand('echo "entangle Bob" | node cli/index.cjs Alice', 5000);
    await delay(2000);
    await runCommand('echo "entangle Alice" | node cli/index.cjs Bob', 5000);
    await delay(2000);
    
    // Send message
    console.log('Sending test message from Alice to Bob...');
    const sendResult = await runCommand('echo "send Bob Test123" | node cli/index.cjs Alice', 10000);
    
    if (sendResult.success && sendResult.stdout.includes('transmitted')) {
      console.log('✅ Message sent successfully');
    } else {
      console.log('❌ Message send failed');
      console.log('Send output:', sendResult.stdout);
    }
    
    // Wait for propagation
    await delay(5000);
    
    // Check Bob's messages
    console.log('\nChecking Bob\'s messages...');
    const bobMessages = await runCommand('echo "messages" | node cli/index.cjs Bob', 10000);
    
    if (bobMessages.success) {
      if (bobMessages.stdout.includes('Test123')) {
        console.log('🎉 SUCCESS! Message received by Bob!');
        console.log('Message content found in output');
      } else if (bobMessages.stdout.includes('No messages')) {
        console.log('❌ Bob has no messages');
      } else {
        console.log('❌ Message not found in Bob\'s messages');
        console.log('Messages output:', bobMessages.stdout);
      }
    } else {
      console.log('❌ Failed to check messages');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}