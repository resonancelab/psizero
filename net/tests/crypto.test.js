import { generateKeyPair, sign, verify } from '../lib/core/crypto.js';
import assert from 'assert';

const { privateKey, publicKey } = generateKeyPair();
const message = 'hello world';
const signature = sign(message, privateKey);

assert.ok(verify(message, signature, publicKey), 'Signature should be valid');