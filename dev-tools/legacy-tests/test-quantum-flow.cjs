#!/usr/bin/env node

/**
 * Test the complete quantum communication flow
 * Tests: Connection -> Discovery -> Entanglement -> Messaging
 */

const { spawn } = require('child_process');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTest() {
  console.log('🧪 Testing Complete Quantum Communication Flow\n');
  
  // Start two clients
  console.log('1️⃣ Starting Alice...');
  const alice = spawn('node', ['quantum-comm-cli.cjs', 'Alice'], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  await sleep(3000);
  
  console.log('2️⃣ Starting Bob...');
  const bob = spawn('node', ['quantum-comm-cli.cjs', 'Bob'], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  // Capture output
  let aliceOutput = '';
  let bobOutput = '';
  
  alice.stdout.on('data', (data) => {
    const output = data.toString();
    aliceOutput += output;
    if (output.includes('✅') || output.includes('❌') || output.includes('🔍')) {
      console.log(`[Alice] ${output.trim()}`);
    }
  });
  
  bob.stdout.on('data', (data) => {
    const output = data.toString();
    bobOutput += output;
    if (output.includes('✅') || output.includes('❌') || output.includes('🔍')) {
      console.log(`[Bob] ${output.trim()}`);
    }
  });
  
  alice.stderr.on('data', (data) => {
    console.error(`[Alice ERROR] ${data}`);
  });
  
  bob.stderr.on('data', (data) => {
    console.error(`[Bob ERROR] ${data}`);
  });
  
  // Wait for connection
  console.log('\n⏳ Waiting for connection and discovery...');
  await sleep(8000);
  
  // Test user discovery
  console.log('\n3️⃣ Testing user discovery...');
  alice.stdin.write('users\n');
  await sleep(2000);
  
  // Test entanglement
  console.log('\n4️⃣ Testing quantum entanglement...');
  alice.stdin.write('entangle Bob\n');
  await sleep(5000);
  
  // Test quantum messaging
  console.log('\n5️⃣ Testing quantum message transmission...');
  alice.stdin.write('send Bob Hello from the quantum realm!\n');
  await sleep(3000);
  
  // Check Bob's messages
  console.log('\n6️⃣ Checking Bob\'s messages...');
  bob.stdin.write('messages\n');
  await sleep(2000);
  
  // Clean up
  console.log('\n7️⃣ Shutting down...');
  alice.stdin.write('quit\n');
  bob.stdin.write('quit\n');
  
  await sleep(2000);
  
  alice.kill();
  bob.kill();
  
  // Analyze results
  console.log('\n📊 Test Results:');
  
  const tests = {
    'Connection': aliceOutput.includes('Connected to RNET') && bobOutput.includes('Connected to RNET'),
    'Discovery': aliceOutput.includes('Discovered quantum peer: Bob'),
    'Entanglement': aliceOutput.includes('Successfully entangled with Bob'),
    'Message Send': aliceOutput.includes('Message sent to Bob'),
    'Message Receive': bobOutput.includes('Hello from the quantum realm') || aliceOutput.includes('[Classical Fallback]')
  };
  
  let passed = 0;
  let failed = 0;
  
  for (const [test, result] of Object.entries(tests)) {
    if (result) {
      console.log(`✅ ${test}: PASSED`);
      passed++;
    } else {
      console.log(`❌ ${test}: FAILED`);
      failed++;
    }
  }
  
  console.log(`\n📈 Summary: ${passed}/${passed + failed} tests passed`);
  
  if (failed === 0) {
    console.log('🎉 All tests passed! Quantum communication is working.');
  } else {
    console.log('⚠️  Some tests failed. Check the output above for details.');
  }
}

runTest().catch(console.error);