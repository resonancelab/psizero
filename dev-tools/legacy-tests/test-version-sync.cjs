const axios = require('axios');

const API_BASE = 'http://localhost:8080/api/v1';

async function testVersionSync() {
    console.log('Testing version synchronization issue...\n');
    
    try {
        // 1. Get space info
        console.log('1. Getting space info...');
        const spacesResponse = await axios.get(`${API_BASE}/rnet/spaces`);
        const space = spacesResponse.data.spaces[0];
        console.log(`   Space ID: ${space.id}`);
        console.log(`   Space Version: ${space.version}`);
        console.log(`   Space Epoch: ${space.epoch}\n`);
        
        // 2. Get current snapshot
        console.log('2. Getting current snapshot...');
        try {
            const snapshotResponse = await axios.get(`${API_BASE}/rnet/spaces/${space.id}/snapshot`);
            const snapshot = snapshotResponse.data;
            console.log(`   Snapshot Version: ${snapshot.version}`);
            console.log(`   State Version: ${snapshot.state.version}`);
            console.log(`   Causal Vector: ${JSON.stringify(snapshot.state.causalVector)}\n`);
        } catch (error) {
            console.log(`   Error: ${error.response?.data?.error || error.message}\n`);
        }
        
        // 3. Try to get state directly
        console.log('3. Checking state manager directly...');
        // This would require a debug endpoint, but we can infer from the delta behavior
        
        // 4. Create a minimal delta
        console.log('4. Creating test delta...');
        const delta = {
            spaceId: space.id,
            fromVersion: 1,  // Try with space version
            toVersion: 2,
            cv: [2],  // Increment causal vector
            ops: [{
                op: "set",
                path: "/state/phases/0",
                value: 0.5
            }]
        };
        console.log(`   Delta: ${JSON.stringify(delta, null, 2)}\n`);
        
        // 5. Try to apply delta
        console.log('5. Applying delta...');
        try {
            const deltaResponse = await axios.post(
                `${API_BASE}/rnet/spaces/${space.id}/delta`,
                delta
            );
            console.log('   SUCCESS! Delta applied');
            console.log(`   New Version: ${deltaResponse.data.version}`);
        } catch (error) {
            console.log(`   FAILED: ${error.response?.data?.error || error.message}`);
            if (error.response?.data?.details) {
                console.log(`   Details: ${JSON.stringify(error.response.data.details, null, 2)}`);
            }
        }
        
    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

// Run the test
testVersionSync();