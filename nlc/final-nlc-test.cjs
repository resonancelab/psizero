const { spawn } = require('child_process');
const path = require('path');

class NodeProcess {
    constructor(name) {
        this.name = name;
        this.process = null;
        this.output = '';
        this.isReadyForCommands = false;
    }

    start() {
        return new Promise((resolve, reject) => {
            this.process = spawn('node', ['cli/index.cjs', this.name], {
                cwd: path.join(__dirname),
                stdio: ['pipe', 'pipe', 'pipe']
            });

            this.process.stdout.on('data', (data) => {
                const output = data.toString();
                process.stdout.write(`[${this.name}] ${output}`);
                this.output += output;
                if (!this.isReadyForCommands && output.includes('RNET Interactive Mode Started')) {
                    this.isReadyForCommands = true;
                    resolve();
                }
            });

            this.process.stderr.on('data', (data) => {
                process.stderr.write(`[${this.name} STDERR] ${data.toString()}`);
            });

            this.process.on('exit', (code) => {
                console.log(`${this.name} process exited with code ${code}`);
            });

            this.process.on('error', (err) => {
                reject(err);
            });
        });
    }

    sendCommand(command) {
        if (!this.process.stdin.writable) {
            console.error(`${this.name} stdin is not writable.`);
            return;
        }
        this.process.stdin.write(`${command}\n`);
    }

    async waitForOutput(text, timeout = 30000) {
        return new Promise((resolve, reject) => {
            const checkOutput = () => {
                if (this.output.includes(text)) {
                    this.process.stdout.removeListener('data', onData);
                    this.process.stderr.removeListener('data', onData);
                    clearTimeout(timeoutId);
                    resolve();
                }
            };

            const onData = (data) => {
                this.output += data.toString();
                process.stdout.write(`[${this.name}] ${data.toString()}`);
                checkOutput();
            };

            const timeoutId = setTimeout(() => {
                this.process.stdout.removeListener('data', onData);
                this.process.stderr.removeListener('data', onData);
                reject(new Error(`Timeout waiting for "${text}" from ${this.name}`));
            }, timeout);

            this.process.stdout.on('data', onData);
            this.process.stderr.on('data', onData);

            checkOutput(); // Check buffer immediately
        });
    }

    kill() {
        if (this.process) {
            this.process.kill();
        }
    }
}

async function runFinalNlcTest() {
    console.log('🚀 Starting Final Non-Local Communication Test...');
    const alice = new NodeProcess('Alice');
    const bob = new NodeProcess('Bob');

    try {
        console.log('\n--- Phase 1: Starting Nodes ---');
        await Promise.all([alice.start(), bob.start()]);
        console.log('✅ Alice and Bob are running in interactive mode.');

        console.log('\n--- Phase 2: Mutual Discovery ---');
        console.log('Waiting for telemetry (10 seconds)...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        alice.sendCommand('users');
        await alice.waitForOutput('Bob');
        console.log('✅ Alice discovered Bob.');

        console.log('\n--- Phase 3: Entanglement ---');
        alice.sendCommand('entangle Bob');
        await alice.waitForOutput('Successfully entangled with Bob');
        console.log('✅ Entanglement successful.');

        console.log('\n--- Phase 4: Sending Message ---');
        const message = 'Quantum-Kiss-From-Alice-Final-Test';
        alice.sendCommand(`send Bob "${message}"`);
        await alice.waitForOutput('Quantum message transmitted');
        console.log('✅ Alice sent the message.');

        console.log('\n--- Phase 5: Verifying Reception ---');
        console.log('Waiting for message propagation (10 seconds)...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        bob.sendCommand('messages');
        await bob.waitForOutput(message);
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

runFinalNlcTest();