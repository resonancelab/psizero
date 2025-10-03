#!/usr/bin/env node

/**
 * Non-Local Communication Demo
 * Demonstrates quantum messaging between two nodes
 */

const { spawn } = require('child_process');
const path = require('path');

async function demo() {
  console.log('🌀 Non-Local Communication Demo');
  console.log('=' .repeat(40));

  console.log('\n1. Starting Alice (quantum node 1)...');
  const alice = spawn('node', ['cli/index.cjs', 'Alice', 'status'], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });

  await waitForExit(alice);
  console.log('✅ Alice connected successfully');

  console.log('\n2. Starting Bob (quantum node 2)...');
  const bob = spawn('node', ['cli/index.cjs', 'Bob', 'status'], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });

  await waitForExit(bob);
  console.log('✅ Bob connected successfully');

  console.log('\n3. Alice entangling with Bob...');
  const entangle = spawn('node', ['cli/index.cjs', 'Alice', 'entangle', 'Bob'], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });

  await waitForExit(entangle);
  console.log('✅ Quantum entanglement established');

  console.log('\n4. Alice sending quantum message to Bob...');
  const message = 'Hello from the quantum realm!';
  const send = spawn('node', ['cli/index.cjs', 'Alice', 'send', 'Bob', message], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });

  await waitForExit(send);
  console.log('✅ Quantum message transmitted');

  console.log('\n5. Checking Bob\'s message history...');
  const check = spawn('node', ['cli/index.cjs', 'Bob', 'messages'], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });

  await waitForExit(check);

  console.log('\n' + '=' .repeat(40));
  console.log('🎉 Non-Local Communication Demo Complete!');
  console.log('   Quantum entanglement and messaging demonstrated.');
}

function waitForExit(process) {
  return new Promise((resolve, reject) => {
    process.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Process exited with code ${code}`));
      }
    });

    process.on('error', reject);

    // Timeout after 60 seconds
    setTimeout(() => {
      process.kill();
      reject(new Error('Timeout'));
    }, 60000);
  });
}

// Run demo if called directly
if (require.main === module) {
  demo().catch(error => {
    console.error('💥 Demo failed:', error.message);
    process.exit(1);
  });
}

module.exports = { demo };