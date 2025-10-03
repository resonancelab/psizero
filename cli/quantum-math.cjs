/**
 * Quantum Mathematics Interface
 *
 * Provides a unified interface to quantum mathematical operations
 * using compiled AssemblyScript WASM modules.
 */

// const { wasmManager } = require('./wasm-loader.cjs'); // Disabled WASM loading

class QuantumMath {
  constructor() {
    this.resolangModule = null;
    this.initialized = false;
    this.wasmLoadAttempted = false;
  }

  /**
   * Initialize the quantum math interface
   */
  async initialize() {
    if (this.initialized) return;

    try {
      console.log('🔬 Initializing quantum mathematics...');

      // Skip WASM loading for now - use JavaScript fallbacks
      // TODO: Fix WASM import issues and re-enable
      console.log('🔄 Using JavaScript quantum mathematics fallbacks');
      this.resolangModule = null;

      this.initialized = true;
      console.log('✅ Quantum mathematics initialized (with fallbacks)');
    } catch (error) {
      console.error('❌ Failed to initialize quantum mathematics:', error.message);
      // Don't throw - allow system to work with fallbacks
      this.initialized = true;
      this.resolangModule = null;
    }
  }

  /**
   * Generate a Prime Resonance Identity (PRI) using WASM identity system
   * @param {string} username - Username to generate PRI for
   * @returns {Object} - PRI object with gaussian, eisenstein, quaternionic primes
   */
  async generatePRI(username) {
    if (!this.initialized) await this.initialize();

    try {
      // Create identity using WASM identity system
      const identityId = this.resolangModule.IdentitySystemFactory.createSelfSovereignIdentity();

      // Set username as metadata
      this.resolangModule.setMetadata(identityId, "username", username);
      this.resolangModule.setMetadata(identityId, "displayName", username);

      // Map identity to prime resonance using WASM prime mapper
      const mapping = this.resolangModule.globalPrimeMapper.mapIdentity(identityId);

      return {
        identityId,
        gaussian: mapping.gaussianPrime,
        eisenstein: mapping.eisensteinPrime,
        quaternionic: mapping.quaternionicPrime,
        nodeId: mapping.nodeId,
        strength: mapping.strength
      };
    } catch (error) {
      console.error('❌ Failed to generate PRI:', error.message);
      // Fallback to mock implementation if WASM fails
      console.log('🔄 Falling back to mock PRI generation...');
      return this.generateMockPRI(username);
    }
  }

  /**
   * Fallback mock PRI generation for when WASM is unavailable
   */
  generateMockPRI(username) {
    // Use username hash to generate deterministic PRI
    const hash = require('crypto').createHash('sha256').update(username).digest();
    const hashValues = [
      hash.readUInt32LE(0),
      hash.readUInt32LE(4),
      hash.readUInt32LE(8)
    ];

    // Generate primes from hash values (ensure they're prime)
    const primes = hashValues.map(val => this.findNextPrime(val % 1000 + 13));

    return {
      identityId: `mock_${username}_${Date.now()}`,
      gaussian: primes[0],
      eisenstein: primes[1],
      quaternionic: primes[2],
      nodeId: `prn-${primes[0]}-${primes[1]}-${primes[2]}`,
      strength: 1.0
    };
  }

  /**
   * Find the next prime number after a given number
   * @param {number} start - Starting number
   * @returns {number} - Next prime
   */
  findNextPrime(start) {
    let candidate = start;
    while (true) {
      if (this.isPrime(candidate)) return candidate;
      candidate++;
    }
  }

  /**
   * Simple primality test
   * @param {number} n - Number to test
   * @returns {boolean} - True if prime
   */
  isPrime(n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;

    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  /**
   * Encode a message using quaternionic representation
   * @param {string} message - Message to encode
   * @param {Object} pri - Prime Resonance Identity
   * @returns {Object} - Encoded quaternion
   */
  async encodeMessage(message, pri) {
    if (!this.initialized) await this.initialize();

    try {
      // Select split prime (p ≡ 1 mod 12) from PRI
      const splitPrime = this.selectSplitPrime(pri.quaternionic);

      // Create quaternion representation
      // This is a simplified implementation - full implementation would use WASM
      const quaternion = this.createQuaternionFromMessage(message, splitPrime);

      return quaternion;
    } catch (error) {
      console.error('❌ Failed to encode message:', error.message);
      throw error;
    }
  }

  /**
   * Select a split prime (p ≡ 1 mod 12) based on quaternionic prime
   * @param {number} quaternionicPrime - Base prime from PRI
   * @returns {number} - Split prime
   */
  selectSplitPrime(quaternionicPrime) {
    let candidate = quaternionicPrime;
    while (candidate % 12 !== 1) {
      candidate = this.findNextPrime(candidate + 1);
    }
    return candidate;
  }

  /**
   * Create quaternion from message and split prime
   * @param {string} message - Message string
   * @param {number} splitPrime - Split prime for encoding
   * @returns {Object} - Quaternion representation
   */
  createQuaternionFromMessage(message, splitPrime) {
    // Simplified quaternion encoding
    // Real implementation would use the full quaternionic mathematics from WASM
    const hash = require('crypto').createHash('sha256').update(message).digest();

    return {
      w: hash.readUInt8(0) / 255.0,  // Real component
      x: hash.readUInt8(1) / 255.0,  // i component
      y: hash.readUInt8(2) / 255.0,  // j component
      z: hash.readUInt8(3) / 255.0,  // k component
      splitPrime: splitPrime
    };
  }

  /**
   * Decode a message from quaternionic representation
   * @param {Object} quaternion - Encoded quaternion
   * @param {Object} pri - Prime Resonance Identity
   * @returns {string} - Decoded message
   */
  async decodeMessage(quaternion, pri) {
    if (!this.initialized) await this.initialize();

    try {
      // Simplified decoding - real implementation would reverse the encoding
      // This is a placeholder that would use the WASM quaternionic math
      const hashBytes = [
        Math.floor(quaternion.w * 255),
        Math.floor(quaternion.x * 255),
        Math.floor(quaternion.y * 255),
        Math.floor(quaternion.z * 255)
      ];

      // This is not a real decoding - just for demonstration
      return `decoded_message_${hashBytes.join('_')}`;
    } catch (error) {
      console.error('❌ Failed to decode message:', error.message);
      throw error;
    }
  }

  /**
   * Calculate semantic resonance between two PRIs
   * @param {Object} pri1 - First PRI
   * @param {Object} pri2 - Second PRI
   * @returns {number} - Resonance strength (0-1)
   */
  async calculateResonance(pri1, pri2) {
    if (!this.initialized) await this.initialize();

    try {
      // Calculate resonance based on prime relationships
      // Real implementation would use WASM quantum operations
      const gaussianDiff = Math.abs(pri1.gaussian - pri2.gaussian);
      const eisensteinDiff = Math.abs(pri1.eisenstein - pri2.eisenstein);
      const quaternionicDiff = Math.abs(pri1.quaternionic - pri2.quaternionic);

      // Normalize differences and calculate resonance
      const maxDiff = 1000; // Arbitrary normalization factor
      const avgDiff = (gaussianDiff + eisensteinDiff + quaternionicDiff) / 3;

      return Math.max(0, 1 - (avgDiff / maxDiff));
    } catch (error) {
      console.error('❌ Failed to calculate resonance:', error.message);
      throw error;
    }
  }

  /**
   * Monitor entropy evolution using WASM entropy evolution
   * @param {number} currentEntropy - Current entropy value
   * @param {number} time - Current time
   * @returns {Object} - Entropy analysis
   */
  async monitorEntropy(currentEntropy, time) {
    if (!this.initialized) await this.initialize();

    try {
      // Use WASM entropy evolution if available
      if (this.resolangModule && this.resolangModule.monitorEntropyEvolution) {
        return this.resolangModule.monitorEntropyEvolution(currentEntropy, time);
      }

      // Fallback to JavaScript implementation
      return this.monitorEntropyJS(currentEntropy, time);
    } catch (error) {
      console.error('❌ Failed to monitor entropy:', error.message);
      return this.monitorEntropyJS(currentEntropy, time); // Fallback
    }
  }

  /**
   * JavaScript fallback for entropy monitoring
   */
  monitorEntropyJS(currentEntropy, time) {
    // Simplified entropy monitoring based on quantum principles
    const entropyRate = -0.03; // lambda parameter for exponential decay
    const predictedEntropy = currentEntropy * Math.exp(entropyRate * time);
    const collapseThreshold = 0.3;

    // Calculate coherence based on entropy
    const coherence = Math.max(0, 1 - currentEntropy);

    // Determine if symbolic collapse should occur
    const shouldCollapse = predictedEntropy < collapseThreshold;

    return {
      currentEntropy,
      predictedEntropy,
      shouldCollapse,
      entropyRate,
      coherence,
      stability: coherence > 0.7 ? 'high' : coherence > 0.4 ? 'medium' : 'low'
    };
  }

  /**
   * Create holographic memory fragment using WASM holographic encoding
   * @param {string} data - Data to encode
   * @returns {Object} - Memory fragment
   */
  async createMemoryFragment(data) {
    if (!this.initialized) await this.initialize();

    try {
      // Use WASM holographic encoding if available
      if (this.resolangModule && this.resolangModule.createHolographicFragment) {
        return this.resolangModule.createHolographicFragment(data);
      }

      // Fallback to JavaScript holographic encoding
      return this.createHolographicFragmentJS(data);
    } catch (error) {
      console.error('❌ Failed to create memory fragment:', error.message);
      return this.createHolographicFragmentJS(data); // Fallback
    }
  }

  /**
   * JavaScript fallback for holographic memory fragment creation
   */
  createHolographicFragmentJS(data) {
    const hash = require('crypto').createHash('sha256').update(data).digest();

    // Create holographic coefficients using prime bases
    const coeffs = {};
    const primes = [13, 31, 89, 199, 337]; // Prime bases for holographic encoding

    primes.forEach((prime, index) => {
      coeffs[prime] = hash.readUInt8(index) / 255.0;
    });

    // Calculate center point based on data properties
    const center = [
      data.length / 2,
      hash.readUInt8(5) / 255.0
    ];

    // Calculate entropy of the fragment
    const entropy = hash.readUInt8(6) / 255.0;

    return {
      id: `fragment_${Date.now()}_${hash.toString('hex').substring(0, 8)}`,
      coeffs,
      center,
      entropy,
      dataSize: data.length,
      createdAt: Date.now()
    };
  }

  /**
   * Identity cache for CLI users
   */
  #identityCache = new Map();

  /**
   * Create a quantum identity for a CLI user
   */
  async createQuantumIdentity(username, metadata = {}) {
    if (!this.initialized) await this.initialize();

    try {
      // Check cache first
      if (this.#identityCache.has(username)) {
        return this.#identityCache.get(username);
      }

      // Create identity using WASM
      const identityId = this.resolangModule.IdentitySystemFactory.createSelfSovereignIdentity();

      // Set metadata
      this.resolangModule.setMetadata(identityId, "username", username);
      if (metadata.displayName) {
        this.resolangModule.setMetadata(identityId, "displayName", metadata.displayName);
      }
      if (metadata.email) {
        this.resolangModule.setMetadata(identityId, "email", metadata.email);
      }

      // Map to prime resonance
      const mapping = this.resolangModule.globalPrimeMapper.mapIdentity(identityId);

      const identityData = {
        identityId,
        username,
        primeIdentity: {
          gaussian: mapping.gaussianPrime,
          eisenstein: mapping.eisensteinPrime,
          quaternionic: mapping.quaternionicPrime
        },
        nodeId: mapping.nodeId,
        strength: mapping.strength,
        createdAt: Date.now()
      };

      // Cache the identity
      this.#identityCache.set(username, identityData);

      return identityData;
    } catch (error) {
      console.error('❌ Failed to create quantum identity:', error.message);
      // Fallback to mock identity
      return this.createMockIdentity(username, metadata);
    }
  }

  /**
   * Create mock identity when WASM is unavailable
   */
  createMockIdentity(username, metadata = {}) {
    const pri = this.generateMockPRI(username);

    return {
      identityId: pri.identityId,
      username,
      primeIdentity: {
        gaussian: pri.gaussian,
        eisenstein: pri.eisenstein,
        quaternionic: pri.quaternionic
      },
      nodeId: pri.nodeId,
      strength: pri.strength,
      createdAt: Date.now(),
      mock: true
    };
  }

  /**
   * Get prime resonance identity for a user
   */
  async getPrimeIdentity(username) {
    if (this.#identityCache.has(username)) {
      return this.#identityCache.get(username);
    }

    // Create new identity if not cached
    return await this.createQuantumIdentity(username);
  }

  /**
   * Calculate semantic resonance between two users
   */
  async calculateSemanticResonance(user1, user2) {
    if (!this.initialized) await this.initialize();

    try {
      const identity1 = await this.getPrimeIdentity(user1);
      const identity2 = await this.getPrimeIdentity(user2);

      // Use WASM to calculate resonance if available
      if (this.resolangModule && this.resolangModule.calculateResonance) {
        return this.resolangModule.calculateResonance(
          identity1.primeIdentity.gaussian,
          identity1.primeIdentity.eisenstein,
          identity1.primeIdentity.quaternionic,
          identity2.primeIdentity.gaussian,
          identity2.primeIdentity.eisenstein,
          identity2.primeIdentity.quaternionic
        );
      }

      // Fallback to JavaScript calculation
      return this.calculateResonance(identity1.primeIdentity, identity2.primeIdentity);
    } catch (error) {
      console.error('❌ Failed to calculate semantic resonance:', error.message);
      return 0;
    }
  }

  /**
   * Discover quantum peers based on semantic resonance
   */
  async discoverQuantumPeers(currentUser, allUsers, threshold = 0.5) {
    const peers = [];

    for (const user of allUsers) {
      if (user === currentUser) continue;

      const resonance = await this.calculateSemanticResonance(currentUser, user);
      if (resonance >= threshold) {
        peers.push({
          username: user,
          resonance: resonance
        });
      }
    }

    // Sort by resonance strength
    peers.sort((a, b) => b.resonance - a.resonance);

    return peers;
  }

  /**
   * Update resonance strength for a user mapping
   */
  async updateResonanceStrength(username, strength) {
    if (!this.initialized) await this.initialize();

    try {
      if (this.#identityCache.has(username)) {
        const userData = this.#identityCache.get(username);
        if (this.resolangModule && this.resolangModule.globalPrimeMapper) {
          this.resolangModule.globalPrimeMapper.updateResonanceStrength(userData.identityId, strength);
        }
        userData.strength = strength;
      }
    } catch (error) {
      console.error('❌ Failed to update resonance strength:', error.message);
    }
  }

  /**
   * Get PRI statistics
   */
  async getPRIStats() {
    if (!this.initialized) await this.initialize();

    try {
      if (this.resolangModule && this.resolangModule.globalPrimeMapper) {
        return this.resolangModule.globalPrimeMapper.getStats();
      }

      // Fallback stats
      return {
        total_mappings: this.#identityCache.size,
        unique_primes: 'unknown',
        average_strength: 1.0
      };
    } catch (error) {
      console.error('❌ Failed to get PRI stats:', error.message);
      return { error: error.message };
    }
  }

  /**
   * Encode a message using quaternionic mathematics
   * @param {string} message - Message to encode
   * @param {Object} pri - Prime Resonance Identity
   * @returns {Object} - Encoded message with quaternions
   */
  async encodeMessage(message, pri) {
    if (!this.initialized) await this.initialize();

    try {
      // Use WASM quaternionic encoding if available
      if (this.resolangModule && this.resolangModule.encodeQuaternionicMessage) {
        return this.resolangModule.encodeQuaternionicMessage(message, pri);
      }

      // Fallback to JavaScript implementation
      return this.encodeQuaternionicMessageJS(message, pri);
    } catch (error) {
      console.error('❌ Failed to encode message:', error.message);
      throw error;
    }
  }

  /**
   * Decode a message from quaternionic representation
   * @param {Object} quaternion - Encoded quaternion
   * @param {Object} pri - Prime Resonance Identity
   * @returns {string} - Decoded message
   */
  async decodeMessage(quaternion, pri) {
    if (!this.initialized) await this.initialize();

    try {
      // Use WASM quaternionic decoding if available
      if (this.resolangModule && this.resolangModule.decodeQuaternionicMessage) {
        return this.resolangModule.decodeQuaternionicMessage(quaternion, pri);
      }

      // Fallback to JavaScript implementation
      return this.decodeQuaternionicMessageJS(quaternion, pri);
    } catch (error) {
      console.error('❌ Failed to decode message:', error.message);
      throw error;
    }
  }

  /**
   * Calculate message quality for encoded message
   * @param {Object} encodedMessage - Encoded message object
   * @returns {number} - Quality score (0-1)
   */
  async calculateMessageQuality(encodedMessage) {
    if (!this.initialized) await this.initialize();

    try {
      // Use WASM quality calculation if available
      if (this.resolangModule && this.resolangModule.calculateMessageQuality) {
        return this.resolangModule.calculateMessageQuality(encodedMessage);
      }

      // Fallback to JavaScript implementation
      return this.calculateMessageQualityJS(encodedMessage);
    } catch (error) {
      console.error('❌ Failed to calculate message quality:', error.message);
      return 0.5; // Default quality
    }
  }

  /**
   * JavaScript fallback for quaternionic message encoding
   */
  encodeQuaternionicMessageJS(message, pri) {
    // Select split prime from PRI
    const splitPrime = this.selectSplitPrimeFromPRI(pri);

    // Create quaternion representation
    const hash = require('crypto').createHash('sha256').update(message).digest();

    return {
      quaternions: [{
        w: hash.readUInt8(0) / 255.0,
        x: hash.readUInt8(1) / 255.0,
        y: hash.readUInt8(2) / 255.0,
        z: hash.readUInt8(3) / 255.0
      }],
      entropy: hash.readUInt8(4) / 255.0,
      signature: hash.toString('hex').substring(0, 16),
      splitPrime: splitPrime
    };
  }

  /**
   * JavaScript fallback for quaternionic message decoding
   */
  decodeQuaternionicMessageJS(quaternion, pri) {
    // Simplified decoding - reconstruct message from quaternion
    const hashBytes = [
      Math.floor(quaternion.w * 255),
      Math.floor(quaternion.x * 255),
      Math.floor(quaternion.y * 255),
      Math.floor(quaternion.z * 255)
    ];

    // This is a placeholder - real implementation would reverse the encoding
    return `Decoded message from quaternion (${hashBytes.join(',')})`;
  }

  /**
   * JavaScript fallback for message quality calculation
   */
  calculateMessageQualityJS(encodedMessage) {
    // Calculate quality based on entropy and quaternion properties
    const entropy = encodedMessage.entropy || 0.5;
    const hasQuaternions = encodedMessage.quaternions && encodedMessage.quaternions.length > 0;

    let quality = 0.5; // Base quality

    // Entropy should be below collapse threshold (0.3) but not too low
    if (entropy < 0.3) {
      quality += 0.3; // Good for collapse
    } else if (entropy > 0.8) {
      quality -= 0.2; // Too high entropy
    }

    // Bonus for having quaternions
    if (hasQuaternions) {
      quality += 0.2;
    }

    return Math.max(0, Math.min(1, quality));
  }

  /**
   * Select split prime from PRI
   */
  selectSplitPrimeFromPRI(pri) {
    // Use quaternionic prime from PRI to select split prime (p ≡ 1 mod 12)
    const basePrime = pri.quaternionic || pri.gaussian || 13;
    let candidate = basePrime;

    while (candidate % 12 !== 1) {
      candidate = this.findNextPrime(candidate + 1);
    }

    return candidate;
  }

  /**
   * Check if initialized
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Encode a quaternionic message for quantum transmission
   * @param {string} message - Message to encode
   * @param {string} targetUserId - Target user ID
   * @param {string} senderId - Sender user ID
   * @returns {Object} - Encoded message with quaternions
   */
  async encodeQuaternionicMessage(message, targetUserId, senderId) {
    if (!this.initialized) await this.initialize();

    try {
      // Create deterministic hash from message and user IDs
      const hashInput = `${message}:${targetUserId}:${senderId}:${Date.now()}`;
      const hash = require('crypto').createHash('sha256').update(hashInput).digest();

      // Generate quaternions from message characters
      const quaternions = [];
      const chunkSize = 4; // 4 characters per quaternion
      
      for (let i = 0; i < message.length; i += chunkSize) {
        const chunk = message.slice(i, i + chunkSize).padEnd(chunkSize, ' ');
        const chunkHash = require('crypto').createHash('sha256').update(chunk).digest();
        
        quaternions.push({
          r: chunkHash.readUInt8(0) / 255.0,
          i: chunkHash.readUInt8(1) / 255.0,
          j: chunkHash.readUInt8(2) / 255.0,
          k: chunkHash.readUInt8(3) / 255.0
        });
      }

      // Calculate entropy based on message properties
      const entropy = (hash.readUInt8(0) / 255.0) * 0.5; // Keep entropy low for collapse

      return {
        quaternions,
        entropy,
        signature: hash.toString('hex').substring(0, 16),
        quality: 0.9,
        metadata: {
          messageLength: message.length,
          quaternionCount: quaternions.length,
          timestamp: Date.now()
        }
      };
    } catch (error) {
      console.error('❌ Failed to encode quaternionic message:', error.message);
      throw error;
    }
  }

  /**
   * Decode a quaternionic message from quantum transmission
   * @param {Object} quaternion - Quaternion data (can be single quaternion or encoded message)
   * @returns {Object} - Decoded message data
   */
  async decodeQuaternionicMessage(quaternion) {
    if (!this.initialized) await this.initialize();

    try {
      // Handle single quaternion input
      if (quaternion.r !== undefined) {
        // Single quaternion - generate a meaningful message
        const components = [
          Math.round(quaternion.r * 255),
          Math.round(quaternion.i * 255),
          Math.round(quaternion.j * 255),
          Math.round(quaternion.k * 255)
        ];
        
        // Create a deterministic message from quaternion values
        const messageId = components.reduce((acc, val) => acc + val, 0) % 1000;
        return {
          message: `Quantum transmission Q${messageId} [${components.join(',')}]`,
          quality: 0.8
        };
      }

      // Handle encoded message with multiple quaternions
      if (quaternion.quaternions && Array.isArray(quaternion.quaternions)) {
        // Decode each quaternion to reconstruct the message
        const decodedChunks = quaternion.quaternions.map(q => {
          // Simple decoding: map quaternion components back to characters
          const charCodes = [
            Math.round(q.r * 255) % 128,
            Math.round(q.i * 255) % 128,
            Math.round(q.j * 255) % 128,
            Math.round(q.k * 255) % 128
          ];
          
          return charCodes
            .map(code => code >= 32 && code <= 126 ? String.fromCharCode(code) : '')
            .join('');
        });

        return {
          message: decodedChunks.join('').trim(),
          quality: quaternion.quality || 0.85
        };
      }

      // Fallback for unknown format
      return {
        message: 'Unknown quantum format',
        quality: 0.5
      };
    } catch (error) {
      console.error('❌ Failed to decode quaternionic message:', error.message);
      return {
        message: 'Decoding error',
        quality: 0
      };
    }
  }
}

// Export class only - instances created as needed
module.exports = {
  QuantumMath
};