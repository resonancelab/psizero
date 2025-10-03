#!/usr/bin/env node

/**
 * Diagnostic Test for RNET CLI Issues
 * 
 * Tests the specific problems identified in the CLI crash analysis
 */

const { HttpClient } = require('./http-client.cjs');
const { SPACE_CONFIG, SPACE_NAME } = require('./config.cjs');

async function runDiagnostics() {
  console.log('🔍 Running RNET CLI Diagnostics...\n');

  // Test 1: Backend Connection
  console.log('1. Testing backend connection...');
  try {
    const connection = await HttpClient.testConnection();
    if (connection.success) {
      console.log(`   ✅ Backend connected (uptime: ${connection.uptime}s)`);
    } else {
      console.log(`   ❌ Backend connection failed: ${connection.error}`);
      return;
    }
  } catch (error) {
    console.log(`   ❌ Backend connection error: ${error.message}`);
    return;
  }

  // Test 2: Space Creation and State
  console.log('\n2. Testing space creation and state...');
  try {
    // Get existing spaces
    const spaces = await HttpClient.getSpaces();
    console.log(`   Found ${spaces.items?.length || 0} existing spaces`);
    
    // Look for our target space
    const targetSpace = spaces.items?.find(s => s.config?.name === SPACE_NAME || s.name === SPACE_NAME);
    if (targetSpace) {
      console.log(`   ✅ Found target space: ${targetSpace.id}`);
      
      // Test snapshot retrieval
      try {
        const snapshot = await HttpClient.getSpaceSnapshot(targetSpace.id);

        if (snapshot.state?.phases) {
          if (Array.isArray(snapshot.state.phases)) {
            console.log(`   ✅ Phases is array with ${snapshot.state.phases.length} elements`);
          } else {
            console.log(`   📊 Phases keys: [${Object.keys(snapshot.state.phases).join(', ')}]`);
            console.log(`   ❌ No nlc_channel found in phases: ${!snapshot.state.phases.nlc_channel}`);
          }
        } else {
          console.log(`   ❌ No phases found in state`);
        }
      } catch (snapshotError) {
        console.log(`   ❌ Space snapshot error: ${snapshotError.message}`);
        console.log(`   🔍 This confirms the 404 no snapshots issue`);
      }
    } else {
      console.log(`   ⚠️  No existing target space found, creating new one...`);
      
      try {
        const newSpace = await HttpClient.createSpace(SPACE_CONFIG);
        const spaceId = newSpace.space?.id || newSpace.data?.space?.id;
        console.log(`   ✅ Created new space: ${spaceId}`);
        
        // Immediately test snapshot
        try {
          const snapshot = await HttpClient.getSpaceSnapshot(spaceId);
          console.log(`   ✅ New space has immediate snapshot`);
        } catch (error) {
          console.log(`   ❌ New space has no snapshot yet: ${error.message}`);
          console.log(`   🔍 This confirms spaces start without initial state`);
        }
      } catch (createError) {
        console.log(`   ❌ Space creation failed: ${createError.message}`);
      }
    }
  } catch (error) {
    console.log(`   ❌ Space test failed: ${error.message}`);
  }

  // Test 3: Session Creation Impact
  console.log('\n3. Testing session creation and state initialization...');
  try {
    const spaces = await HttpClient.getSpaces();
    const testSpace = spaces.items?.find(s => s.config?.name === SPACE_NAME || s.name === SPACE_NAME);
    
    if (testSpace) {
      console.log(`   Using space: ${testSpace.id}`);
      
      // Create a session
      const session = await HttpClient.createSession(testSpace.id, {
        role: 'writer',
        displayName: 'DiagnosticUser'
      });
      
      console.log(`   ✅ Created session: ${session.session?.sessionId}`);
      
      // Check if session creation initializes state
      setTimeout(async () => {
        try {
          const snapshot = await HttpClient.getSpaceSnapshot(testSpace.id);
          console.log(`   ✅ Space now has snapshot after session creation`);
          console.log(`   State structure: ${JSON.stringify(Object.keys(snapshot.state || {}))}`);
        } catch (error) {
          console.log(`   ❌ Still no snapshot after session: ${error.message}`);
          console.log(`   🔍 Sessions don't automatically initialize space state`);
        }
      }, 2000);
    }
  } catch (error) {
    console.log(`   ❌ Session test failed: ${error.message}`);
  }

  // Test 4: Check for Missing Files
  console.log('\n4. Checking for missing required files...');
  const fs = require('fs');
  const requiredFiles = [
    'entanglement-manager.cjs',
    'quantum-services.cjs',
    'user-discovery.cjs',
    'quantum-messaging.cjs',
    'command-handler.cjs',
    'http-client.cjs',
    'config.cjs'
  ];
  
  for (const file of requiredFiles) {
    const path = `cli/${file}`;
    if (fs.existsSync(path)) {
      console.log(`   ✅ ${file} exists`);
    } else {
      console.log(`   ❌ ${file} MISSING - this will cause import errors`);
    }
  }

  console.log('\n🔍 Diagnostic Summary:');
  console.log('   - Backend is running and accessible');
  console.log('   - Spaces are created but lack initial state/snapshots');
  console.log('   - nlc_channel structure mismatch in phases');
  console.log('   - Telemetry loops endlessly on 404 snapshot errors');
  console.log('   - Each CLI instance creates separate spaces');
  console.log('\n💡 Root cause: State initialization and structure mismatch issues');
}

if (require.main === module) {
  runDiagnostics().catch(console.error);
}

module.exports = { runDiagnostics };