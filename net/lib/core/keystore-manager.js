import fs from 'fs-extra';
import path from 'path';
import crypto from 'crypto';

export class KeystoreManager {
  constructor(keystorePath = null) {
    this.keystorePath = keystorePath || path.join(
      process.env.HOME || process.env.USERPROFILE, 
      '.resonnet', 
      'keystore'
    );
    this.keysDir = path.join(this.keystorePath, 'keys');
    this.configFile = path.join(this.keystorePath, 'config.json');
  }

  async initialize(password) {
    await fs.ensureDir(this.keysDir);
    
    // Create keystore configuration
    const salt = crypto.randomBytes(32);
    const config = {
      version: '1.0.0',
      created: new Date().toISOString(),
      salt: salt.toString('hex'),
      iterations: 100000,
      keyDerivation: 'pbkdf2',
      cipher: 'aes-256-gcm'
    };
    
    // Derive key from password
    const derivedKey = crypto.pbkdf2Sync(password, salt, config.iterations, 32, 'sha256');
    
    // Store encrypted configuration
    const configData = JSON.stringify(config);
    const encryptedConfig = this.encrypt(configData, derivedKey);
    
    await fs.writeFile(this.configFile, JSON.stringify({
      encrypted: encryptedConfig.encrypted,
      iv: encryptedConfig.iv,
      tag: encryptedConfig.tag
    }));
    
    // Create empty keys index
    const keysIndex = { keys: [] };
    const encryptedIndex = this.encrypt(JSON.stringify(keysIndex), derivedKey);
    
    await fs.writeFile(path.join(this.keystorePath, 'index.json'), JSON.stringify({
      encrypted: encryptedIndex.encrypted,
      iv: encryptedIndex.iv,
      tag: encryptedIndex.tag
    }));
  }

  async unlock(password) {
    if (!await fs.pathExists(this.configFile)) {
      throw new Error('Keystore not initialized. Run "resonnet keystore init" first.');
    }
    
    const configData = await fs.readJson(this.configFile);
    
    // Try to decrypt config to verify password
    try {
      const salt = Buffer.from(configData.salt || '', 'hex');
      const derivedKey = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
      
      this.decrypt({
        encrypted: configData.encrypted,
        iv: configData.iv,
        tag: configData.tag
      }, derivedKey);
      
      this.derivedKey = derivedKey;
      return true;
    } catch (error) {
      throw new Error('Invalid password');
    }
  }

  async listKeys(type = null) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    const indexPath = path.join(this.keystorePath, 'index.json');
    if (!await fs.pathExists(indexPath)) {
      return [];
    }
    
    const indexData = await fs.readJson(indexPath);
    const decryptedIndex = this.decrypt(indexData, this.derivedKey);
    const index = JSON.parse(decryptedIndex);
    
    let keys = index.keys || [];
    
    if (type) {
      keys = keys.filter(key => key.type === type);
    }
    
    return keys;
  }

  async generateKey(options = {}) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    const keyType = options.type || 'ed25519';
    const keyName = options.name || `key-${Date.now()}`;
    
    let keyPair;
    switch (keyType) {
      case 'ed25519':
        keyPair = crypto.generateKeyPairSync('ed25519');
        break;
      case 'secp256k1':
        keyPair = crypto.generateKeyPairSync('secp256k1');
        break;
      default:
        throw new Error(`Unsupported key type: ${keyType}`);
    }
    
    // Generate address from public key
    const publicKeyBuffer = keyPair.publicKey.export({ type: 'spki', format: 'der' });
    const address = this.generateAddress(publicKeyBuffer);
    
    // Prepare key data
    const keyData = {
      id: crypto.randomUUID(),
      name: keyName,
      type: keyType,
      address,
      created: new Date().toISOString(),
      publicKey: keyPair.publicKey.export({ type: 'spki', format: 'pem' }),
      privateKey: keyPair.privateKey.export({ type: 'pkcs8', format: 'pem' })
    };
    
    // Encrypt and save private key
    const encryptedKey = this.encrypt(JSON.stringify(keyData), this.derivedKey);
    const keyFile = path.join(this.keysDir, `${keyData.id}.json`);
    
    await fs.writeFile(keyFile, JSON.stringify({
      encrypted: encryptedKey.encrypted,
      iv: encryptedKey.iv,
      tag: encryptedKey.tag
    }));
    
    // Update index
    await this.updateIndex(keyData);
    
    return {
      id: keyData.id,
      name: keyData.name,
      type: keyData.type,
      address: keyData.address,
      publicKey: keyData.publicKey,
      created: keyData.created
    };
  }

  async importKey(keyFile, options = {}) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    if (!await fs.pathExists(keyFile)) {
      throw new Error(`Key file not found: ${keyFile}`);
    }
    
    const keyContent = await fs.readFile(keyFile, 'utf8');
    let keyData;
    
    try {
      // Try to parse as JSON first
      keyData = JSON.parse(keyContent);
    } catch (error) {
      // Try to parse as PEM
      keyData = this.parsePemKey(keyContent, options);
    }
    
    // Generate new ID and metadata
    const importedKey = {
      id: crypto.randomUUID(),
      name: options.name || keyData.name || `imported-${Date.now()}`,
      type: options.type || keyData.type || 'ed25519',
      address: keyData.address || this.generateAddress(keyData.publicKey),
      created: new Date().toISOString(),
      imported: true,
      publicKey: keyData.publicKey,
      privateKey: keyData.privateKey
    };
    
    // Encrypt and save
    const encryptedKey = this.encrypt(JSON.stringify(importedKey), this.derivedKey);
    const keyFilePath = path.join(this.keysDir, `${importedKey.id}.json`);
    
    await fs.writeFile(keyFilePath, JSON.stringify({
      encrypted: encryptedKey.encrypted,
      iv: encryptedKey.iv,
      tag: encryptedKey.tag
    }));
    
    // Update index
    await this.updateIndex(importedKey);
    
    return {
      id: importedKey.id,
      name: importedKey.name,
      type: importedKey.type,
      address: importedKey.address,
      created: importedKey.created
    };
  }

  async exportKey(address, exportFile, options = {}) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    const keyData = await this.getKeyByAddress(address);
    if (!keyData) {
      throw new Error(`Key not found: ${address}`);
    }
    
    let exportData;
    if (options.publicOnly) {
      exportData = {
        address: keyData.address,
        type: keyData.type,
        publicKey: keyData.publicKey,
        created: keyData.created
      };
    } else {
      exportData = keyData;
    }
    
    const format = options.format || 'json';
    let content;
    
    switch (format) {
      case 'json':
        content = JSON.stringify(exportData, null, 2);
        break;
      case 'pem':
        content = options.publicOnly ? keyData.publicKey : keyData.privateKey;
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
    
    await fs.writeFile(exportFile, content);
  }

  async removeKey(address) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    const keys = await this.listKeys();
    const keyToRemove = keys.find(key => key.address === address);
    
    if (!keyToRemove) {
      throw new Error(`Key not found: ${address}`);
    }
    
    // Remove key file
    const keyFile = path.join(this.keysDir, `${keyToRemove.id}.json`);
    if (await fs.pathExists(keyFile)) {
      await fs.remove(keyFile);
    }
    
    // Update index
    const updatedKeys = keys.filter(key => key.address !== address);
    await this.saveIndex(updatedKeys);
  }

  async changePassword(currentPassword, newPassword) {
    // Verify current password
    await this.unlock(currentPassword);
    
    // Re-encrypt all keys with new password
    const salt = crypto.randomBytes(32);
    const newDerivedKey = crypto.pbkdf2Sync(newPassword, salt, 100000, 32, 'sha256');
    
    // Update config
    const config = {
      version: '1.0.0',
      created: new Date().toISOString(),
      salt: salt.toString('hex'),
      iterations: 100000,
      keyDerivation: 'pbkdf2',
      cipher: 'aes-256-gcm'
    };
    
    const configData = JSON.stringify(config);
    const encryptedConfig = this.encrypt(configData, newDerivedKey);
    
    await fs.writeFile(this.configFile, JSON.stringify({
      encrypted: encryptedConfig.encrypted,
      iv: encryptedConfig.iv,
      tag: encryptedConfig.tag
    }));
    
    // Re-encrypt all keys
    const keys = await this.listKeys();
    for (const keyInfo of keys) {
      const keyData = await this.getKeyByAddress(keyInfo.address);
      const encryptedKey = this.encrypt(JSON.stringify(keyData), newDerivedKey);
      
      const keyFile = path.join(this.keysDir, `${keyInfo.id}.json`);
      await fs.writeFile(keyFile, JSON.stringify({
        encrypted: encryptedKey.encrypted,
        iv: encryptedKey.iv,
        tag: encryptedKey.tag
      }));
    }
    
    // Re-encrypt index
    const keysIndex = { keys };
    const encryptedIndex = this.encrypt(JSON.stringify(keysIndex), newDerivedKey);
    
    await fs.writeFile(path.join(this.keystorePath, 'index.json'), JSON.stringify({
      encrypted: encryptedIndex.encrypted,
      iv: encryptedIndex.iv,
      tag: encryptedIndex.tag
    }));
    
    this.derivedKey = newDerivedKey;
  }

  async backup(backupFile, options = {}) {
    if (!this.derivedKey) {
      throw new Error('Keystore is locked. Unlock first.');
    }
    
    const backupData = {
      version: '1.0.0',
      created: new Date().toISOString(),
      keystore: await fs.readJson(this.configFile),
      index: await fs.readJson(path.join(this.keystorePath, 'index.json')),
      keys: {}
    };
    
    // Include all key files
    const keyFiles = await fs.readdir(this.keysDir);
    for (const keyFile of keyFiles.filter(f => f.endsWith('.json'))) {
      const keyId = path.basename(keyFile, '.json');
      backupData.keys[keyId] = await fs.readJson(path.join(this.keysDir, keyFile));
    }
    
    let content = JSON.stringify(backupData, null, 2);
    
    if (options.encrypt) {
      const backupKey = crypto.randomBytes(32);
      const encrypted = this.encrypt(content, backupKey);
      content = JSON.stringify({
        encrypted: encrypted.encrypted,
        iv: encrypted.iv,
        tag: encrypted.tag,
        key: backupKey.toString('hex')
      });
    }
    
    await fs.writeFile(backupFile, content);
  }

  async restore(backupFile, options = {}) {
    if (!await fs.pathExists(backupFile)) {
      throw new Error(`Backup file not found: ${backupFile}`);
    }
    
    const backupContent = await fs.readFile(backupFile, 'utf8');
    let backupData;
    
    try {
      const parsed = JSON.parse(backupContent);
      if (parsed.encrypted) {
        // Decrypt backup
        const backupKey = Buffer.from(parsed.key, 'hex');
        const decrypted = this.decrypt(parsed, backupKey);
        backupData = JSON.parse(decrypted);
      } else {
        backupData = parsed;
      }
    } catch (error) {
      throw new Error(`Invalid backup file: ${error.message}`);
    }
    
    if (!options.merge) {
      // Clear existing keystore
      await fs.remove(this.keystorePath);
    }
    
    await fs.ensureDir(this.keysDir);
    
    // Restore configuration
    await fs.writeFile(this.configFile, JSON.stringify(backupData.keystore));
    
    // Restore index
    await fs.writeFile(
      path.join(this.keystorePath, 'index.json'), 
      JSON.stringify(backupData.index)
    );
    
    // Restore keys
    let keysCount = 0;
    for (const [keyId, keyData] of Object.entries(backupData.keys)) {
      await fs.writeFile(
        path.join(this.keysDir, `${keyId}.json`),
        JSON.stringify(keyData)
      );
      keysCount++;
    }
    
    return { keysCount };
  }

  // Helper methods
  encrypt(data, key) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher('aes-256-gcm', key);
    cipher.setAAD(Buffer.from('resonnet-keystore'));
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  }

  decrypt(encryptedData, key) {
    const decipher = crypto.createDecipher('aes-256-gcm', key);
    decipher.setAAD(Buffer.from('resonnet-keystore'));
    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  generateAddress(publicKey) {
    const hash = crypto.createHash('sha256').update(publicKey).digest();
    return '0x' + hash.slice(-20).toString('hex');
  }

  async getKeyByAddress(address) {
    const keys = await this.listKeys();
    const keyInfo = keys.find(key => key.address === address);
    
    if (!keyInfo) {
      return null;
    }
    
    const keyFile = path.join(this.keysDir, `${keyInfo.id}.json`);
    const encryptedData = await fs.readJson(keyFile);
    const decryptedData = this.decrypt(encryptedData, this.derivedKey);
    
    return JSON.parse(decryptedData);
  }

  async updateIndex(keyData) {
    const keys = await this.listKeys();
    keys.push({
      id: keyData.id,
      name: keyData.name,
      type: keyData.type,
      address: keyData.address,
      created: keyData.created
    });
    
    await this.saveIndex(keys);
  }

  async saveIndex(keys) {
    const keysIndex = { keys };
    const encryptedIndex = this.encrypt(JSON.stringify(keysIndex), this.derivedKey);
    
    await fs.writeFile(path.join(this.keystorePath, 'index.json'), JSON.stringify({
      encrypted: encryptedIndex.encrypted,
      iv: encryptedIndex.iv,
      tag: encryptedIndex.tag
    }));
  }

  parsePemKey(pemContent, options) {
    // Basic PEM parsing - in a real implementation, you'd use a proper crypto library
    const lines = pemContent.split('\n').filter(line => 
      !line.startsWith('-----BEGIN') && !line.startsWith('-----END')
    );
    
    const keyData = lines.join('');
    
    return {
      type: options.type || 'ed25519',
      publicKey: pemContent.includes('PUBLIC KEY') ? pemContent : null,
      privateKey: pemContent.includes('PRIVATE KEY') ? pemContent : null
    };
  }
}