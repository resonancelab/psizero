#!/usr/bin/env node

/**
 * Test script to verify proper cryptographic implementation
 */

import Keystore from './lib/core/keystore.js';
import chalk from 'chalk';
import crypto from 'crypto';

async function testCryptographicImplementation() {
  console.log(chalk.blue.bold('\n=== Testing Proper Cryptographic Implementation ===\n'));

  const keystore = new Keystore();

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
  
  try {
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
    
  } catch (error) {
    console.log(chalk.red(`✗ Signing failed: ${error.message}`));
  }

  // Test 6: Multiple Signatures
  console.log(chalk.yellow('\n6. Testing Multiple Signatures:'));
  
  const signatures = [];
  const messages = [
    'First message',
    'Second message with more content',
    'Third message with special characters: !@#$%^&*()',
    JSON.stringify({ type: 'transaction', amount: 100, to: 'alice', from: 'bob' })
  ];
  
  let allValid = true;
  for (const msg of messages) {
    try {
      const sig = keystore.signData(msg, keyPair.privateKey);
      signatures.push({ message: msg, signature: sig });
      
      const valid = keystore.verifySignature(msg, sig, keyPair.publicKey);
      if (!valid) {
        allValid = false;
        console.log(chalk.red(`✗ Failed to verify signature for: "${msg.substring(0, 30)}..."`));
      }
    } catch (error) {
      allValid = false;
      console.log(chalk.red(`✗ Failed to sign: "${msg.substring(0, 30)}..."`));
    }
  }
  
  if (allValid) {
    console.log(chalk.green(`✓ All ${messages.length} messages signed and verified successfully`));
  }

  // Test 7: Cross-verification (signatures should not verify with wrong messages)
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

  // Test 8: Performance Test
  console.log(chalk.yellow('\n8. Testing Performance:'));
  
  const iterations = 100;
  const perfTestData = 'Performance test data for cryptographic operations';
  
  // Signing performance
  const signStart = Date.now();
  for (let i = 0; i < iterations; i++) {
    keystore.signData(perfTestData + i, keyPair.privateKey);
  }
  const signTime = Date.now() - signStart;
  
  // Verification performance
  const testSignature = keystore.signData(perfTestData, keyPair.privateKey);
  const verifyStart = Date.now();
  for (let i = 0; i < iterations; i++) {
    keystore.verifySignature(perfTestData, testSignature, keyPair.publicKey);
  }
  const verifyTime = Date.now() - verifyStart;
  
  console.log(chalk.green(`✓ Performance test completed`));
  console.log(`  Signing: ${iterations} operations in ${signTime}ms (${(signTime/iterations).toFixed(2)}ms per operation)`);
  console.log(`  Verification: ${iterations} operations in ${verifyTime}ms (${(verifyTime/iterations).toFixed(2)}ms per operation)`);

  console.log(chalk.blue.bold('\n=== Test Complete ===\n'));
}

// Run the test
testCryptographicImplementation().catch(console.error);