#!/usr/bin/env node

/**
 * Test script for the new user management system
 * Tests flexible getter and duplicate prevention
 */

const { UserDiscovery } = require('./user-discovery.cjs');

// Mock quantum services
const mockQuantumServices = {
  calculateSemanticResonance: async (userName) => {
    // Simple mock that returns a consistent value based on name
    const hash = userName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return Math.abs(hash % 1000) / 1000;
  }
};

async function testUserManagement() {
  console.log('🧪 Testing User Management System\n');
  
  // Create UserDiscovery instance
  const userDiscovery = new UserDiscovery(
    'test_user_123',
    'TestUser',
    'test_space_456',
    'test_session_789',
    mockQuantumServices
  );

  // Test 1: Add users and check duplicate prevention
  console.log('📝 Test 1: Adding users and duplicate prevention');
  
  const user1Data = {
    name: 'Alice',
    isOnline: true,
    sessionId: 'session_1'
  };
  
  const user2Data = {
    name: 'Bob', 
    isOnline: true,
    sessionId: 'session_2'
  };
  
  const duplicateAliceData = {
    name: 'Alice', // Same name as user1
    isOnline: true,
    sessionId: 'session_3'
  };

  userDiscovery.addOrUpdateUser('user_001', user1Data);
  userDiscovery.addOrUpdateUser('user_002', user2Data);
  
  console.log(`   Added Alice: ${userDiscovery.discoveredUsers.has('user_001')}`);
  console.log(`   Added Bob: ${userDiscovery.discoveredUsers.has('user_002')}`);
  console.log(`   Total users: ${userDiscovery.discoveredUsers.size}`);
  
  // Try to add duplicate Alice with different userId
  userDiscovery.addOrUpdateUser('user_003', duplicateAliceData);
  console.log(`   After adding duplicate Alice - Total users: ${userDiscovery.discoveredUsers.size}`);
  console.log(`   Alice's latest sessionId: ${userDiscovery.discoveredUsers.get('user_001').sessionId}`);

  // Test 2: Flexible getter functionality
  console.log('\n📝 Test 2: Flexible getter - findUserByNameOrId');
  
  // Test finding by exact ID
  let result = userDiscovery.findUserByNameOrId('user_001');
  console.log(`   Find by ID 'user_001': ${result ? result.name : 'NOT FOUND'}`);
  
  // Test finding by exact name
  result = userDiscovery.findUserByNameOrId('Alice');
  console.log(`   Find by name 'Alice': ${result ? result.userId : 'NOT FOUND'}`);
  
  // Test finding by partial name
  result = userDiscovery.findUserByNameOrId('Bob');
  console.log(`   Find by name 'Bob': ${result ? result.userId : 'NOT FOUND'}`);
  
  // Test case insensitive search
  result = userDiscovery.findUserByNameOrId('alice');
  console.log(`   Find by lowercase 'alice': ${result ? result.name : 'NOT FOUND'}`);
  
  // Test partial ID match
  result = userDiscovery.findUserByNameOrId('user_00');
  console.log(`   Find by partial ID 'user_00': ${result ? result.name : 'NOT FOUND'}`);
  
  // Test non-existent user
  result = userDiscovery.findUserByNameOrId('Charlie');
  console.log(`   Find non-existent 'Charlie': ${result ? 'FOUND' : 'NOT FOUND'}`);

  // Test 3: Entanglement with flexible identification
  console.log('\n📝 Test 3: Entanglement with flexible ID/name support');
  
  // Test entanglement by name
  let success = userDiscovery.addEntangledUser('Alice');
  console.log(`   Entangle Alice by name: ${success}`);
  console.log(`   Alice is entangled: ${userDiscovery.isUserEntangled('Alice')}`);
  console.log(`   Alice is entangled (by ID): ${userDiscovery.isUserEntangled('user_001')}`);
  
  // Test entanglement by ID
  success = userDiscovery.addEntangledUser('user_002');
  console.log(`   Entangle Bob by ID: ${success}`);
  console.log(`   Bob is entangled (by name): ${userDiscovery.isUserEntangled('Bob')}`);
  console.log(`   Bob is entangled (by ID): ${userDiscovery.isUserEntangled('user_002')}`);
  
  // Test removing entanglement by name
  success = userDiscovery.removeEntangledUser('Alice');
  console.log(`   Remove Alice entanglement by name: ${success}`);
  console.log(`   Alice is still entangled: ${userDiscovery.isUserEntangled('Alice')}`);

  // Test 4: User existence check
  console.log('\n📝 Test 4: User existence checking');
  
  let existsResult = userDiscovery.userExistsByName('Alice');
  console.log(`   Alice exists: ${existsResult ? existsResult.userId : 'NO'}`);
  
  existsResult = userDiscovery.userExistsByName('Charlie');
  console.log(`   Charlie exists: ${existsResult ? existsResult.userId : 'NO'}`);

  // Test 5: Show final state
  console.log('\n📝 Test 5: Final user state');
  console.log(`   Total discovered users: ${userDiscovery.discoveredUsers.size}`);
  console.log(`   Total entangled users: ${userDiscovery.entangledUsers.size}`);
  
  const summary = userDiscovery.getUserStatusSummary();
  console.log('   User summary:', JSON.stringify(summary, null, 2));

  console.log('\n✅ User management system tests completed!');
}

// Run tests
testUserManagement().catch(console.error);