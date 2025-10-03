const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function runCommand(command) {
    console.log(`\n> Executing: ${command}`);
    try {
        const { stdout, stderr } = await execPromise(command);
        if (stderr) {
            console.error(`STDERR: ${stderr}`);
        }
        console.log(stdout);
        return stdout;
    } catch (error) {
        console.error(`Error executing command: ${command}`);
        console.error(error);
        throw error;
    }
}

async function runNlcTest() {
    console.log('🚀 Starting Non-Local Communication Test...');
    const alice = 'Alice';
    const bob = 'Bob';
    const message = 'Quantum-Kiss-From-Alice';

    try {
        console.log('\n--- Phase 1: Initializing Nodes & Discovery ---');
        // Run nodes sequentially to ensure they are both in the space
        await runCommand(`node cli/index.cjs ${alice} status`);
        await runCommand(`node cli/index.cjs ${bob} status`);
        console.log('✅ Alice and Bob have connected to the RNET space.');

        // Add a delay to allow for telemetry to propagate
        console.log('\nWaiting 5 seconds for user discovery...');
        await new Promise(resolve => setTimeout(resolve, 5000));

        const usersOutput = await runCommand(`node cli/index.cjs ${alice} users`);
        if (!usersOutput.includes(bob)) {
            throw new Error('Alice failed to discover Bob.');
        }
        console.log('✅ Alice discovered Bob.');

        console.log('\n--- Phase 2: Entanglement ---');
        const entangleOutput = await runCommand(`node cli/index.cjs ${alice} entangle ${bob}`);
        if (!entangleOutput.includes('Successfully entangled')) {
            throw new Error('Entanglement failed.');
        }
        console.log('✅ Entanglement successful.');

        console.log('\n--- Phase 3: Sending Message ---');
        const sendOutput = await runCommand(`node cli/index.cjs ${alice} send ${bob} "${message}"`);
        if (!sendOutput.includes('Quantum message transmitted')) {
            throw new Error('Message transmission failed.');
        }
        console.log('✅ Alice sent the message.');

        // Add a delay for the message to propagate through the system
        console.log('\nWaiting 5 seconds for message propagation...');
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log('\n--- Phase 4: Verifying Reception ---');
        const messagesOutput = await runCommand(`node cli/index.cjs ${bob} messages`);
        if (!messagesOutput.includes(message)) {
            throw new Error('Bob did not receive the message.');
        }
        console.log('✅ Bob received the message.');

        console.log('\n🎉🎉🎉 TEST PASSED: Non-local communication confirmed! 🎉🎉🎉');

    } catch (error) {
        console.error('\n❌❌❌ TEST FAILED ❌❌❌');
        console.error(error.message);
        process.exit(1);
    } finally {
        console.log('\nTest finished.');
    }
}

runNlcTest();