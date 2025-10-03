#!/usr/bin/env node

/**
 * Simple test to verify backend delta application works
 */

const http = require('http');

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8080,
      path: `/v1${path}`,
      method: method,
      headers: {
        'X-Api-Key': 'dev-key',
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ status: res.statusCode, data: response });
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${response.detail || response.message || body}`));
          }
        } catch (error) {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testBackendDelta() {
  console.log('🧪 Testing Backend Delta Application\n');

  try {
    // 1. Get the space
    console.log('1️⃣ Getting space...');
    const spaceId = 'space_44d2bd4c-fd7e-44ba-999d-77e1706e93ec';
    const spaceRes = await makeRequest('GET', `/spaces/${spaceId}`);
    console.log(`   ✅ Space found: ${spaceRes.data.id}`);
    console.log(`   Version: ${spaceRes.data.version}, Epoch: ${spaceRes.data.epoch}`);

    // 2. Get current snapshot
    console.log('\n2️⃣ Getting current snapshot...');
    const snapshotRes = await makeRequest('GET', `/spaces/${spaceId}/snapshot`);
    const snapshot = snapshotRes.data;
    console.log(`   ✅ Snapshot version: ${snapshot.version}`);
    console.log(`   Causal vector: [${snapshot.state.causalVector || 'missing'}]`);
    console.log(`   Phases count: ${snapshot.state.phases.length}`);

    // 3. Create a simple delta
    console.log('\n3️⃣ Creating test delta...');
    
    // Try different causal vector approaches
    const cvOptions = [
      [2],                                    // Simple increment
      [snapshot.version + 1],                 // Version-based
      snapshot.state.causalVector || [1],     // Copy from snapshot
      []                                      // Empty (let backend handle it)
    ];
    
    for (let i = 0; i < cvOptions.length; i++) {
      const cv = cvOptions[i];
      console.log(`\n   Attempt ${i + 1}: Testing with cv=[${cv.join(', ')}]`);
      
      const delta = {
        fromVersion: snapshot.version,
        toVersion: snapshot.version + 1,
        cv: cv,
        ops: [{
          op: 'set_phase',
          path: '/state/phases/0',
          value: Math.random() * 2 * Math.PI,
          meta: {
            test: true,
            timestamp: new Date().toISOString()
          }
        }],
        timestamp: new Date().toISOString(),
        authorId: 'test-script',
        sessionId: 'test-session'
      };
    
      console.log(`   Delta: fromVersion=${delta.fromVersion}, toVersion=${delta.toVersion}, cv=[${delta.cv}]`);

      // Try to apply the delta
      try {
        const deltaRes = await makeRequest('POST', `/spaces/${spaceId}/deltas`, delta);
        console.log(`   ✅ Delta applied successfully!`);
        console.log(`   New version: ${deltaRes.data.snapshot.version}`);
        console.log(`   New causal vector: [${deltaRes.data.snapshot.state.causalVector || 'missing'}]`);
        return; // Success, exit
      } catch (error) {
        console.log(`   ❌ Delta failed: ${error.message}`);
      }
    }
    
    // All attempts failed
    console.log('\n4️⃣ All delta attempts failed!');
      
      // Try to understand why
      console.log('\n5️⃣ Debugging failure...');
      
      // Get fresh snapshot
      const freshSnapshot = await makeRequest('GET', `/spaces/${spaceId}/snapshot`);
      console.log(`   Current version: ${freshSnapshot.data.version}`);
      console.log(`   Current CV: [${freshSnapshot.data.state.causalVector || 'missing'}]`);
      
      // Check if state manager has the space
      try {
        const stats = await makeRequest('GET', `/spaces/${spaceId}/stats`);
        console.log(`   Space stats:`, JSON.stringify(stats.data.current_state, null, 2));
      } catch (e) {
        console.log(`   Failed to get stats: ${e.message}`);
      }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testBackendDelta().catch(console.error);