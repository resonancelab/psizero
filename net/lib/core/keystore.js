/**
 * Simplified Keystore implementation with proper ECDSA signing
 */

import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
class Keystore {
  constructor(keystorePath = null) {
    this.keystorePath = keystorePath || path.join(process.cwd(), '.keystore');
  }

  /**
   * Generate a new key pair for ResonNet identity
   */
  async generateKeyPair() {
    // Generate ECDSA key pair using secp256k1 curve
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', {
      namedCurve: 'secp256k1',
      publicKeyEncoding: {
        type: 'spki',
        format: 'der'
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'der'
      }
    });
    
    // Convert to hex for storage
    const privateKeyHex = privateKey.toString('hex');
    const publicKeyHex = publicKey.toString('hex');
    
    // Generate resonance key (quantum-inspired component)
    const resonanceKey = this.generateResonanceKey(privateKeyHex);
    
    return {
      privateKey: privateKeyHex,
      publicKey: publicKeyHex,
      resonanceKey: resonanceKey.toString('hex'),
      algorithm: 'secp256k1',
      created: new Date().toISOString()
    };
  }

  /**
   * Generate resonance key from private key
   */
  generateResonanceKey(privateKey) {
    const key = Buffer.from(privateKey, 'hex');
    const resonance = crypto.createHash('sha256')
      .update(key)
      .update(Buffer.from('resonnet-quantum-seed'))
      .digest();
    return resonance;
  }

  /**
   * Sign data with private key using ECDSA
   */
  signData(data, privateKeyHex) {
    // Convert hex private key back to DER format
    const privateKeyDer = Buffer.from(privateKeyHex, 'hex');
    
    // Create a sign object
    const sign = crypto.createSign('SHA256');
    sign.update(data);
    sign.end();
    
    // Sign the data
    const signature = sign.sign({
      key: privateKeyDer,
      format: 'der',
      type: 'pkcs8',
      dsaEncoding: 'ieee-p1363'
    });
    
    return signature.toString('hex');
  }

  /**
   * Verify signature with public key
   */
  verifySignature(data, signatureHex, publicKeyHex) {
    // Convert hex public key back to DER format
    const publicKeyDer = Buffer.from(publicKeyHex, 'hex');
    const signature = Buffer.from(signatureHex, 'hex');
    
    // Create a verify object
    const verify = crypto.createVerify('SHA256');
    verify.update(data);
    verify.end();
    
    // Verify the signature
    const isValid = verify.verify({
      key: publicKeyDer,
      format: 'der',
      type: 'spki',
      dsaEncoding: 'ieee-p1363'
    }, signature);
    
    return isValid;
  }

  /**
   * Generate DID from public key
   */
  generateDID(publicKey) {
    const hash = crypto.createHash('sha256')
      .update(Buffer.from(publicKey, 'hex'))
      .digest('hex');
    return `did:resonnet:${hash.substring(0, 16)}`;
  }

  /**
   * Save key pair to keystore
   */
  async saveKeyPair(did, keyPair, password) {
    // Ensure keystore directory exists
    await fs.mkdir(this.keystorePath, { recursive: true });
    
    // Derive encryption key from password
    const salt = crypto.randomBytes(32);
    const key = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
    
    // Encrypt the key pair
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    const plaintext = JSON.stringify(keyPair);
    const ciphertext = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final()
    ]);
    
    const authTag = cipher.getAuthTag();
    
    // Create keystore entry
    const keystoreEntry = {
      version: '1.0',
      did,
      crypto: {
        cipher: 'aes-256-gcm',
        ciphertext: ciphertext.toString('hex'),
        cipherparams: {
          iv: iv.toString('hex')
        },
        kdf: 'pbkdf2',
        kdfparams: {
          c: 100000,
          dklen: 32,
          prf: 'hmac-sha256',
          salt: salt.toString('hex')
        },
        mac: authTag.toString('hex')
      }
    };
    
    // Save to file
    const filename = path.join(this.keystorePath, `${did.replace(/:/g, '-')}.json`);
    await fs.writeFile(filename, JSON.stringify(keystoreEntry, null, 2));
    
    return did;
  }

  /**
   * Load key pair from keystore
   */
  async loadKeyPair(did, password) {
    try {
      const filename = path.join(this.keystorePath, `${did.replace(/:/g, '-')}.json`);
      const data = await fs.readFile(filename, 'utf8');
      const keystoreEntry = JSON.parse(data);
      
      // Derive decryption key from password
      const salt = Buffer.from(keystoreEntry.crypto.kdfparams.salt, 'hex');
      const key = crypto.pbkdf2Sync(password, salt, keystoreEntry.crypto.kdfparams.c, 32, 'sha256');
      
      // Decrypt the key pair
      const iv = Buffer.from(keystoreEntry.crypto.cipherparams.iv, 'hex');
      const authTag = Buffer.from(keystoreEntry.crypto.mac, 'hex');
      const decipher = crypto.createDecipheriv(keystoreEntry.crypto.cipher, key, iv);
      decipher.setAuthTag(authTag);
      
      const ciphertext = Buffer.from(keystoreEntry.crypto.ciphertext, 'hex');
      const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final()
      ]);
      
      return JSON.parse(decrypted.toString('utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`Key pair not found for DID: ${did}`);
      }
      throw new Error(`Failed to load key pair: ${error.message}`);
    }
  }
  async listDIDs() {
    const files = await fs.readdir(this.keystorePath);
    return files
      .filter(file => file.endsWith('.json'))
      .map(file => file.replace('.json', '').replace(/-/g, ':'));
  }

  async deleteKeyPair(did) {
    const filename = path.join(this.keystorePath, `${did.replace(/:/g, '-')}.json`);
    await fs.unlink(filename);
  }

  async exportKeyPair(did, password, exportPassword) {
    const keyPair = await this.loadKeyPair(did, password);
    const salt = crypto.randomBytes(32);
    const key = crypto.pbkdf2Sync(exportPassword, salt, 100000, 32, 'sha256');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const plaintext = JSON.stringify(keyPair);
    const ciphertext = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final()
    ]);
    const authTag = cipher.getAuthTag();
    return JSON.stringify({
      did,
      cipher: 'aes-256-gcm',
      ciphertext: ciphertext.toString('hex'),
      iv: iv.toString('hex'),
      salt: salt.toString('hex'),
      mac: authTag.toString('hex')
    });
  }

  async importKeyPair(exportData, exportPassword, password) {
    const data = JSON.parse(exportData);
    const salt = Buffer.from(data.salt, 'hex');
    const key = crypto.pbkdf2Sync(exportPassword, salt, 100000, 32, 'sha256');
    const iv = Buffer.from(data.iv, 'hex');
    const authTag = Buffer.from(data.mac, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const ciphertext = Buffer.from(data.ciphertext, 'hex');
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final()
    ]);
    const keyPair = JSON.parse(decrypted.toString('utf8'));
    await this.saveKeyPair(data.did, keyPair, password);
    return data.did;
  }
}

export default Keystore;