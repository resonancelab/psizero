#!/usr/bin/env node

/**
 * Test script for simplified cryptographic implementation
 */

import Keystore from './lib/core/keystore-simple.js';
import chalk from 'chalk';

async function testSimpleCrypto() {
  console.log(chalk.blue.bold('\n=== Testing Simplified Cryptographic Implementation ===\n'));

  const keystore = new Keystore();

  try {
    // Test 1: Key Generation
    console.log(chalk.yellow('1. Testing Key Generation:'));
    
    const keyPair = await keystore.generateKeyPair();
    console.log(chalk.green('✓ Key pair generated successfully'));
    console.log(`  Algorithm: ${keyPair.algorithm}`);
    console.log(`  Private Key Length: ${keyPair.privateKey.length} chars`);
    console.log(`  Public Key Length: ${keyPair.publicKey.length} chars`);
    console.log(`  Resonance Key Length: ${keyPair.resonanceKey.length} chars`);

    // Test 2: Signing Data
    console.log(chalk.yellow('\n2. Testing Data Signing:'));
    
    const testData = 'Hello, ResonNet! This is a test message for cryptographic signing.';
    console.log(`  Test Data: "${testData}"`);
    
    const signature = keystore.signData(testData, keyPair.privateKey);
    console.log(chalk.green('✓ Data signed successfully'));
    console.log(`  Signature Length: ${signature.length} chars`);
    console.log(`  Signature (first 32 chars): ${signature.substring(0, 32)}...`);
    
    // Test 3: Signature Verification
    console.log(chalk.yellow('\n3. Testing Signature Verification:'));
    
    const isValid = keystore.verifySignature(testData, signature, keyPair.publicKey);
    console.log(isValid ? chalk.green('✓ Signature verified successfully') : chalk.red('✗ Signature verification failed'));
    
    // Test 4: Invalid Signature Detection
    console.log(chalk.yellow('\n4. Testing Invalid Signature Detection:'));
    
    // Modify the signature slightly
    const invalidSignature = signature.substring(0, signature.length - 2) + 'FF';
    const isInvalid = keystore.verifySignature(testData, invalidSignature, keyPair.publicKey);
    console.log(!isInvalid ? chalk.green('✓ Invalid signature correctly rejected') : chalk.red('✗ Invalid signature incorrectly accepted'));
    
    // Test 5: Wrong Data Detection
    console.log(chalk.yellow('\n5. Testing Wrong Data Detection:'));
    
    const wrongData = 'This is different data';
    const isWrongData = keystore.verifySignature(wrongData, signature, keyPair.publicKey);
    console.log(!isWrongData ? chalk.green('✓ Wrong data correctly rejected') : chalk.red('✗ Wrong data incorrectly accepted'));
    
    // Test 6: Multiple Signatures
    console.log(chalk.yellow('\n6. Testing Multiple Signatures:'));
    
    const messages = [
      'First message',
      'Second message with more content',
      'Third message with special characters: !@#$%^&*()',
      JSON.stringify({ type: 'transaction', amount: 100, to: 'alice', from: 'bob' })
    ];
    
    let allValid = true;
    const signatures = [];
    
    for (const msg of messages) {
      const sig = keystore.signData(msg, keyPair.privateKey);
      signatures.push({ message: msg, signature: sig });
      
      const valid = keystore.verifySignature(msg, sig, keyPair.publicKey);
      if (!valid) {
        allValid = false;
        console.log(chalk.red(`✗ Failed to verify signature for: "${msg.substring(0, 30)}..."`));
      }
    }
    
    if (allValid) {
      console.log(chalk.green(`✓ All ${messages.length} messages signed and verified successfully`));
    }

    // Test 7: Cross-verification
    console.log(chalk.yellow('\n7. Testing Cross-Verification:'));
    
    let crossCheckPassed = true;
    for (let i = 0; i < signatures.length; i++) {
      for (let j = 0; j < signatures.length; j++) {
        if (i !== j) {
          const valid = keystore.verifySignature(
            signatures[i].message,
            signatures[j].signature,
            keyPair.publicKey
          );
          
          if (valid) {
            crossCheckPassed = false;
            console.log(chalk.red(`✗ Signature ${j} incorrectly verified for message ${i}`));
          }
        }
      }
    }
    
    if (crossCheckPassed) {
      console.log(chalk.green('✓ Cross-verification passed: signatures are message-specific'));
    }

    // Test 8: DID Generation
    console.log(chalk.yellow('\n8. Testing DID Generation:'));
    
    const did = keystore.generateDID(keyPair.publicKey);
    console.log(chalk.green('✓ DID generated successfully'));
    console.log(`  DID: ${did}`);

    console.log(chalk.blue.bold('\n=== All Tests Complete ===\n'));
    
  } catch (error) {
    console.log(chalk.red(`\n✗ Test failed with error: ${error.message}`));
    console.error(error);
  }
}

// Run the test
testSimpleCrypto().catch(console.error);