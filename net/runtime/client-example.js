#!/usr/bin/env node

/**
 * ResonNet Testnet Client Example
 * 
 * This example demonstrates basic operations on the ResonNet testnet
 */

// Simple HTTP client for ResonNet
class ResonNetClient {
  constructor(endpoint = 'http://localhost:8545') {
    this.endpoint = endpoint;
  }

  async request(method, params = []) {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method,
        params,
        id: Date.now()
      })
    });
    
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.result;
  }
}

// Example operations
async function main() {
  const client = new ResonNetClient();
  
  console.log('🌟 ResonNet Testnet Client Example\n');
  
  try {
    // 1. Check network status
    console.log('1. Checking network status...');
    const status = await client.request('net_status');
    console.log('   Network:', status.name);
    console.log('   Chain ID:', status.chainId);
    console.log('   Version:', status.version);
    console.log('   ✅ Network is running!\n');
    
    // 2. Get quantum field coherence
    console.log('2. Checking quantum field coherence...');
    const coherence = await client.request('quantum_getCoherence');
    console.log('   Coherence Level:', coherence.value);
    console.log('   Prime Anchors Active:', coherence.anchors);
    console.log('   Phase Lock Status:', coherence.phaseLock);
    console.log('   ✅ Quantum field is stable!\n');
    
    // 3. List validators
    console.log('3. Listing validator constellation...');
    const validators = await client.request('validators_list');
    console.log('   Primary Validators:');
    validators.primary.forEach(v => {
      console.log(`     - ${v.id}: ${v.status} (stake: ${v.stake})`);
    });
    console.log('   Secondary Validators:');
    validators.secondary.forEach(v => {
      console.log(`     - ${v.id}: ${v.status} (stake: ${v.stake})`);
    });
    console.log('   ✅ Validators online!\n');
    
    // 4. Get system identities
    console.log('4. Retrieving system identities...');
    const identities = await client.request('identity_getSystem');
    console.log('   System Identities:');
    identities.forEach(id => {
      console.log(`     - ${id.did} (${id.role})`);
    });
    console.log('   ✅ Identity system active!\n');
    
    // 5. Show domain hierarchy
    console.log('5. Exploring domain hierarchy...');
    const domains = await client.request('domains_getHierarchy');
    console.log('   Root Domain:', domains.root);
    console.log('   System Domains:', domains.system.join(', '));
    console.log('   Test Domains:', domains.test.join(', '));
    console.log('   ✅ Domain system established!\n');
    
    // 6. Create a test identity (example)
    console.log('6. Creating a test identity...');
    const newIdentity = await client.request('identity_create', [{
      type: 'self-sovereign',
      metadata: {
        name: 'Test User',
        timestamp: new Date().toISOString()
      }
    }]);
    console.log('   DID:', newIdentity.did);
    console.log('   Type:', newIdentity.type);
    console.log('   Created:', newIdentity.created);
    console.log('   ✅ Identity created successfully!\n');
    
    // 7. Get prime resonance for the identity
    console.log('7. Calculating prime resonance...');
    const resonance = await client.request('quantum_getResonance', [newIdentity.did]);
    console.log('   Prime Anchor:', resonance.anchor);
    console.log('   Resonance Pattern:', resonance.pattern);
    console.log('   Frequency:', resonance.frequency, 'Hz');
    console.log('   ✅ Quantum resonance established!\n');
    
    console.log('🎉 All systems operational! ResonNet testnet is ready for use.\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nMake sure the ResonNet testnet is running:');
    console.log('  cd resonnet-deployment');
    console.log('  ./start-resonnet.sh');
  }
}

// Run the example if this file is executed directly
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (process.argv[1] === __filename) {
  main().catch(console.error);
}

export { ResonNetClient };