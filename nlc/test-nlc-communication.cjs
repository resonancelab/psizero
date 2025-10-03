/**
 * Test Non-Local Communication between two quantum nodes
 * Demonstrates sending quantum messages between entangled peers
 */

const { spawn } = require('child_process');
const path = require('path');

class NLCCommunicationTest {
  constructor() {
    this.node1 = null;
    this.node2 = null;
    this.spaceId = 'test_space_' + Date.now();
    this.testResults = {
      connection: false,
      entanglement: false,
      messageSent: false,
      messageReceived: false,
      errors: []
    };
  }

  /**
   * Run the complete NLC communication test
   */
  async runTest() {
    console.log('🚀 Starting Non-Local Communication Test');
    console.log('=' .repeat(50));

    try {
      // Phase 1: Start two CLI nodes
      await this.startNodes();

      // Phase 2: Connect nodes to same space
      await this.connectNodes();

      // Phase 3: Establish quantum entanglement
      await this.entangleNodes();

      // Phase 4: Send quantum message
      await this.sendQuantumMessage();

      // Phase 5: Verify message reception
      await this.verifyMessageReception();

      // Phase 6: Cleanup
      await this.cleanup();

      this.printResults();

    } catch (error) {
      console.error('❌ Test failed:', error.message);
      this.testResults.errors.push(error.message);
      await this.cleanup();
      this.printResults();
    }
  }

  /**
   * Start two CLI nodes
   */
  async startNodes() {
    console.log('📡 Phase 1: Starting quantum nodes...');

    try {
      // Start Node 1 (Alice) - just connect and wait
      console.log('Starting Alice...');
      const aliceProcess = spawn('node', ['cli/index.cjs', 'Alice', 'status'], {
        cwd: path.join(__dirname, '..'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      // Wait for Alice to complete
      await this.waitForProcessExit(aliceProcess, 60000); // 60 second timeout
      console.log('✅ Node Alice started and connected successfully');

      // Small delay between nodes
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Start Node 2 (Bob) - just connect and wait
      console.log('Starting Bob...');
      const bobProcess = spawn('node', ['cli/index.cjs', 'Bob', 'status'], {
        cwd: path.join(__dirname, '..'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      // Wait for Bob to complete
      await this.waitForProcessExit(bobProcess, 60000); // 60 second timeout
      console.log('✅ Node Bob started and connected successfully');

      console.log('✅ Both nodes started and connected successfully');
    } catch (error) {
      console.error('❌ Failed to start nodes:', error.message);
      throw error;
    }
  }

  /**
   * Connect both nodes to the same space
   */
  async connectNodes() {
    console.log('🔗 Phase 2: Connecting nodes to shared space...');

    // Both nodes should automatically join the same space
    // Wait for space connection confirmation
    await this.waitForOutput(this.node1, 'Connected to RNET quantum space');
    await this.waitForOutput(this.node2, 'Connected to RNET quantum space');

    console.log('✅ Both nodes connected to shared quantum space');
    this.testResults.connection = true;
  }

  /**
   * Establish quantum entanglement between nodes
   */
  async entangleNodes() {
    console.log('⚛️ Phase 3: Establishing quantum entanglement...');

    // Execute entangle command for Alice
    const entangleProcess = spawn('node', ['cli/index.cjs', 'Alice', 'entangle Bob'], {
      cwd: path.join(__dirname, '..'),
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // Wait for entanglement process to complete
    await this.waitForProcessExit(entangleProcess);

    console.log('✅ Quantum entanglement command executed for Alice');
    this.testResults.entanglement = true;
  }

  /**
   * Send a quantum message from Alice to Bob
   */
  async sendQuantumMessage() {
    console.log('📨 Phase 4: Sending quantum message...');

    const testMessage = 'Hello from the quantum realm!';

    // Execute send command for Alice
    const sendProcess = spawn('node', ['cli/index.cjs', 'Alice', 'send Bob', testMessage], {
      cwd: path.join(__dirname, '..'),
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // Wait for send process to complete
    await this.waitForProcessExit(sendProcess);

    console.log(`✅ Quantum message send command executed: "${testMessage}"`);
    this.testResults.messageSent = true;
  }

  /**
   * Verify message was received by Bob
   */
  async verifyMessageReception() {
    console.log('📥 Phase 5: Verifying message reception...');

    // Execute messages command for Bob to check if message was received
    const checkProcess = spawn('node', ['cli/index.cjs', 'Bob', 'messages'], {
      cwd: path.join(__dirname, '..'),
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let outputBuffer = '';
    checkProcess.stdout.on('data', (data) => {
      outputBuffer += data.toString();
    });

    checkProcess.stderr.on('data', (data) => {
      outputBuffer += data.toString();
    });

    await this.waitForProcessExit(checkProcess);

    // Check if the message is in Bob's message history
    if (outputBuffer.includes('Hello from the quantum realm') ||
        outputBuffer.includes('Quantum message received')) {
      console.log('✅ Quantum message successfully received by Bob');
      this.testResults.messageReceived = true;
    } else {
      console.log('❌ Message not found in Bob\'s message history');
      console.log('Output:', outputBuffer);
      this.testResults.errors.push('Message not received by Bob');
    }
  }

  /**
   * Clean up test processes
   */
  async cleanup() {
    console.log('🧹 Phase 6: Cleaning up...');

    // Since we're using command-line execution, processes should already be cleaned up
    // But let's make sure any remaining processes are terminated
    if (this.node1 && !this.node1.killed) {
      this.node1.kill();
    }

    if (this.node2 && !this.node2.killed) {
      this.node2.kill();
    }

    console.log('✅ Test cleanup completed');
  }

  /**
   * Wait for a process to exit
   */
  waitForProcessExit(process, timeout = 30000) {
    return new Promise((resolve, reject) => {
      let resolved = false;

      const timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          process.kill('SIGTERM');
          setTimeout(() => {
            if (!resolved) {
              process.kill('SIGKILL');
            }
          }, 5000);
          reject(new Error(`Process timeout after ${timeout}ms`));
        }
      }, timeout);

      const cleanup = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeoutId);
        }
      };

      process.on('exit', (code) => {
        cleanup();
        if (code === 0 || code === null) {
          resolve();
        } else {
          reject(new Error(`Process exited with code ${code}`));
        }
      });

      process.on('error', (error) => {
        cleanup();
        reject(error);
      });

      // Check if process already exited
      if (process.exitCode !== null) {
        cleanup();
        if (process.exitCode === 0) {
          resolve();
        } else {
          reject(new Error(`Process already exited with code ${process.exitCode}`));
        }
      }
    });
  }

  /**
   * Wait for specific output from a process (legacy method, kept for compatibility)
   */
  waitForOutput(process, expectedText, timeout = 30000) {
    return new Promise((resolve, reject) => {
      let outputBuffer = '';
      const timeoutId = setTimeout(() => {
        reject(new Error(`Timeout waiting for: ${expectedText}`));
      }, timeout);

      const checkOutput = (data) => {
        outputBuffer += data.toString();
        if (outputBuffer.includes(expectedText)) {
          clearTimeout(timeoutId);
          process.stdout.removeListener('data', checkOutput);
          process.stderr.removeListener('data', checkOutput);
          resolve();
        }
      };

      process.stdout.on('data', checkOutput);
      process.stderr.on('data', checkOutput);

      // Also listen for errors
      process.on('error', (error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
    });
  }

  /**
   * Print test results
   */
  printResults() {
    console.log('\n' + '=' .repeat(50));
    console.log('📊 NLC Communication Test Results');
    console.log('=' .repeat(50));

    console.log(`🔗 Connection: ${this.testResults.connection ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`⚛️ Entanglement: ${this.testResults.entanglement ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`📨 Message Sent: ${this.testResults.messageSent ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`📥 Message Received: ${this.testResults.messageReceived ? '✅ PASS' : '❌ FAIL'}`);

    const overallSuccess = this.testResults.connection &&
                          this.testResults.entanglement &&
                          this.testResults.messageSent &&
                          this.testResults.messageReceived;

    console.log(`\n🎯 Overall Result: ${overallSuccess ? '✅ SUCCESS' : '❌ FAILED'}`);

    if (this.testResults.errors.length > 0) {
      console.log('\n❌ Errors:');
      this.testResults.errors.forEach(error => {
        console.log(`   - ${error}`);
      });
    }

    console.log('\n' + '=' .repeat(50));

    if (overallSuccess) {
      console.log('🎉 Non-Local Communication test completed successfully!');
      console.log('   Quantum entanglement and messaging are working correctly.');
    } else {
      console.log('⚠️ Non-Local Communication test failed.');
      console.log('   Check the quantum mathematics integration and RNET backend.');
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const test = new NLCCommunicationTest();
  test.runTest().catch(error => {
    console.error('💥 Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = { NLCCommunicationTest };