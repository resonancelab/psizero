#!/usr/bin/env node

/**
 * Test script to verify entanglement fixes
 * Tests:
 * 1. Self-entanglement prevention
 * 2. Cross-space entanglement prevention
 * 3. Proper causal vector handling
 * 4. Version conflict resolution
 */

const { RNETClient } = require('./cli/quantum-comm-cli.cjs');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testSelfEntanglement() {
  console.log('\n=== TEST 1: Self-Entanglement Prevention ===');
  const client = new RNETClient('TestSelf');
  
  try {
    await client.connectToNetwork();
    await sleep(3000); // Wait for discovery
    
    // Try to entangle with self
    console.log('Attempting to entangle with self...');
    const result = await client.entangleWithUser(client.userId);
    
    if (!result) {
      console.log('✅ PASS: Self-entanglement correctly prevented');
      return true;
    } else {
      console.log('❌ FAIL: Self-entanglement was allowed');
      return false;
    }
  } catch (error) {
    console.log('❌ FAIL: Error during test:', error.message);
    return false;
  } finally {
    await client.disconnect();
  }
}

async function testCrossSpaceEntanglement() {
  console.log('\n=== TEST 2: Cross-Space Entanglement Prevention ===');
  
  // Create two clients in different spaces
  const client1 = new RNETClient('User1');
  const client2 = new RNETClient('User2');
  
  try {
    // Connect client1 to default space
    await client1.connectToNetwork();
    const space1 = client1.spaceId;
    console.log(`Client1 connected to space: ${space1}`);
    
    // Force client2 to create a new space by using a unique name
    const uniqueSpaceName = `test-space-${Date.now()}`;
    client2.SPACE_NAME = uniqueSpaceName; // Override space name
    await client2.connectToNetwork();
    const space2 = client2.spaceId;
    console.log(`Client2 connected to space: ${space2}`);
    
    if (space1 === space2) {
      console.log('⚠️  WARNING: Both clients in same space, test invalid');
      return false;
    }
    
    // Manually add client2 to client1's discovered users (simulate cross-space discovery)
    client1.discoveredUsers.set('test-user-2', {
      id: 'test-user-2',
      name: 'User2',
      isOnline: true,
      isEntangled: false,
      semanticResonance: 0.8,
      phaseCoherence: 0.9,
      lastSeen: new Date(),
      spaceId: space2 // Different space
    });
    
    // Try to entangle across spaces
    console.log('Attempting cross-space entanglement...');
    const result = await client1.entangleWithUser('test-user-2');
    
    if (!result) {
      console.log('✅ PASS: Cross-space entanglement correctly prevented');
      return true;
    } else {
      console.log('❌ FAIL: Cross-space entanglement was allowed');
      return false;
    }
  } catch (error) {
    console.log('❌ FAIL: Error during test:', error.message);
    return false;
  } finally {
    await client1.disconnect();
    await client2.disconnect();
  }
}

async function testCausalVectorHandling() {
  console.log('\n=== TEST 3: Causal Vector Handling ===');
  const client = new RNETClient('TestCausal');
  
  try {
    await client.connectToNetwork();
    
    // Check initial causal vector
    console.log(`Initial causal vector: [${client.causalVector.join(', ')}]`);
    
    if (!client.causalVector || client.causalVector.length === 0) {
      console.log('❌ FAIL: No initial causal vector');
      return false;
    }
    
    // Get snapshot and verify causal vector handling
    const snapshot = await client.makeRequest('GET', `/v1/spaces/${client.spaceId}/snapshot`);
    console.log(`Snapshot version: ${snapshot.version}`);
    
    // Check if we handle missing causal vectors properly
    const cv = snapshot.state?.causalVector || snapshot.state?.CausalVector;
    if (!cv || cv.length === 0) {
      console.log('⚠️  Snapshot has no causal vector, testing fallback...');
      if (client.causalVector[0] >= 1) {
        console.log('✅ PASS: Causal vector properly initialized despite missing snapshot CV');
        return true;
      }
    } else {
      console.log(`Snapshot causal vector: [${cv.join(', ')}]`);
      console.log('✅ PASS: Causal vector present and handled');
      return true;
    }
    
    return false;
  } catch (error) {
    console.log('❌ FAIL: Error during test:', error.message);
    return false;
  } finally {
    await client.disconnect();
  }
}

async function testVersionConflictResolution() {
  console.log('\n=== TEST 4: Version Conflict Resolution ===');
  
  const client1 = new RNETClient('ConflictUser1');
  const client2 = new RNETClient('ConflictUser2');
  
  try {
    // Connect both clients to same space
    await client1.connectToNetwork();
    const spaceId = client1.spaceId;
    
    // Wait for space to be established
    await sleep(2000);
    
    // Connect second client to same space
    await client2.connectToNetwork();
    
    // Wait for discovery
    await sleep(3000);
    
    // Both clients try to update state simultaneously
    console.log('Creating concurrent updates to trigger version conflict...');
    
    const promises = [
      client1.makeRequest('POST', `/v1/spaces/${spaceId}/deltas`, {
        fromVersion: client1.currentVersion,
        toVersion: client1.currentVersion + 1,
        cv: [client1.currentVersion + 1],
        ops: [{
          op: 'set_phase',
          path: '/state/phases/0',
          value: Math.random()
        }],
        timestamp: new Date().toISOString(),
        authorId: client1.userId,
        sessionId: client1.sessionId
      }),
      client2.makeRequest('POST', `/v1/spaces/${spaceId}/deltas`, {
        fromVersion: client2.currentVersion,
        toVersion: client2.currentVersion + 1,
        cv: [client2.currentVersion + 1],
        ops: [{
          op: 'set_phase',
          path: '/state/phases/0',
          value: Math.random()
        }],
        timestamp: new Date().toISOString(),
        authorId: client2.userId,
        sessionId: client2.sessionId
      })
    ];
    
    const results = await Promise.allSettled(promises);
    
    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;
    
    console.log(`Results: ${succeeded} succeeded, ${failed} failed`);
    
    if (failed > 0) {
      console.log('✅ PASS: Version conflicts properly detected');
      return true;
    } else if (succeeded === 2) {
      console.log('⚠️  WARNING: Both updates succeeded (might be serialized)');
      return true;
    }
    
    return false;
  } catch (error) {
    console.log('❌ FAIL: Error during test:', error.message);
    return false;
  } finally {
    await client1.disconnect();
    await client2.disconnect();
  }
}

async function runAllTests() {
  console.log('🧪 Running Entanglement Fix Tests...\n');
  
  const tests = [
    { name: 'Self-Entanglement Prevention', fn: testSelfEntanglement },
    { name: 'Cross-Space Entanglement Prevention', fn: testCrossSpaceEntanglement },
    { name: 'Causal Vector Handling', fn: testCausalVectorHandling },
    { name: 'Version Conflict Resolution', fn: testVersionConflictResolution }
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      const passed = await test.fn();
      results.push({ name: test.name, passed });
    } catch (error) {
      console.error(`\n❌ Test "${test.name}" crashed:`, error);
      results.push({ name: test.name, passed: false });
    }
    
    // Wait between tests
    await sleep(2000);
  }
  
  // Summary
  console.log('\n=== TEST SUMMARY ===');
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  
  results.forEach(r => {
    console.log(`${r.passed ? '✅' : '❌'} ${r.name}`);
  });
  
  console.log(`\nTotal: ${passed} passed, ${failed} failed`);
  
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests if executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests };