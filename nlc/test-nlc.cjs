const { spawn } = require('child_process');
const path = require('path');

class NodeProcess {
    constructor(name) {
        this.name = name;
        this.process = null;
        this.output = '';
        this.isReady = false;
    }

    start() {
        return new Promise((resolve, reject) => {
            this.process = spawn('node', ['cli/index.cjs', this.name], {
                cwd: path.join(__dirname),
                stdio: ['pipe', 'pipe', 'pipe']
            });

            this.process.stdout.on('data', (data) => {
                const output = data.toString();
                console.log(`[${this.name} STDOUT] ${output}`);
                this.output += output;
                if (!this.isReady && output.includes('Connected to RNET')) {
                    this.isReady = true;
                    resolve();
                }
            });

            this.process.stderr.on('data', (data) => {
                console.error(`[${this.name} STDERR] ${data.toString()}`);
            });

            this.process.on('exit', (code) => {
                console.log(`${this.name} process exited with code ${code}`);
            });

            this.process.on('error', (err) => {
                reject(err);
            });
        });
    }

    async sendCommand(command) {
        if (!this.process.stdin.writable) {
            console.error(`${this.name} stdin is not writable.`);
            return;
        }
        this.process.stdin.write(`${command}\n`);
        // Give a moment for the command to be processed
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    async waitForOutput(text, timeout = 20000) {
        return new Promise((resolve, reject) => {
            const interval = setInterval(() => {
                if (this.output.includes(text)) {
                    clearInterval(interval);
                    clearTimeout(timeoutId);
                    resolve();
                }
            }, 200);

            const timeoutId = setTimeout(() => {
                clearInterval(interval);
                reject(new Error(`Timeout waiting for "${text}" from ${this.name}`));
            }, timeout);
        });
    }

    kill() {
        if (this.process) {
            this.process.kill();
        }
    }
}

async function runNlcTest() {
    console.log('🚀 Starting Non-Local Communication Test...');
    const alice = new NodeProcess('Alice');
    const bob = new NodeProcess('Bob');

    try {
        console.log('--- Phase 1: Starting Nodes ---');
        await Promise.all([alice.start(), bob.start()]);
        console.log('✅ Alice and Bob are connected to RNET.');

        console.log('\n--- Phase 2: Mutual Discovery ---');
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait for telemetry
        await alice.sendCommand('users');
        await alice.waitForOutput('Bob');
        console.log('✅ Alice discovered Bob.');

        console.log('\n--- Phase 3: Entanglement ---');
        await alice.sendCommand('entangle Bob');
        await alice.waitForOutput('Successfully entangled with Bob');
        console.log('✅ Entanglement successful.');

        console.log('\n--- Phase 4: Sending Message ---');
        const message = 'Quantum-Kiss-From-Alice';
        await alice.sendCommand(`send Bob ${message}`);
        await alice.waitForOutput('Quantum message transmitted');
        console.log('✅ Alice sent the message.');

        console.log('\n--- Phase 5: Verifying Reception ---');
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait for message propagation
        bob.output = ''; // Clear Bob's output buffer
        await bob.sendCommand('messages');
        await bob.waitForOutput(message, 65000);
        console.log('✅ Bob received the message.');

        console.log('\n🎉🎉🎉 TEST PASSED: Non-local communication confirmed! 🎉🎉🎉');

    } catch (error) {
        console.error('\n❌❌❌ TEST FAILED ❌❌❌');
        console.error(error.message);
        process.exit(1);
    } finally {
        console.log('\n--- Cleanup ---');
        alice.kill();
        bob.kill();
        console.log('Test finished.');
    }
}

runNlcTest();