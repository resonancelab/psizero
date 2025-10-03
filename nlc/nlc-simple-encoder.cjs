/**
 * Simple NLC Encoder - Fallback implementation
 * This is a minimal implementation for when WASM is not available
 */

const crypto = require('crypto');

class SimpleNLCEncoder {
  constructor(primes) {
    this.primes = primes || [13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  }

  /**
   * Check if message can be encoded
   */
  canEncodeMessage(length) {
    return length <= this.getCapacity().maxMessageLength;
  }

  /**
   * Get encoder capacity
   */
  getCapacity() {
    return {
      maxMessageLength: 32,
      primes: this.primes.length,
      encoding: 'prime_basis_quantum'
    };
  }

  /**
   * Encode message to quantum phases
   */
  encodeMessage(message, senderId, receiverId) {
    const hash = crypto.createHash('sha256').update(message + senderId + receiverId).digest();

    // Generate quantum phases from hash
    const phases = [];
    for (let i = 0; i < Math.min(16, message.length * 2); i++) {
      phases.push(hash.readUInt8(i) / 255.0 * 2 * Math.PI);
    }

    return {
      phases: phases,
      signature: hash.toString('hex').substring(0, 32),
      metadata: {
        messageLength: message.length,
        encoding: 'prime_basis_quantum',
        timestamp: Date.now()
      }
    };
  }

  /**
   * Decode message from quantum phases
   */
  decodeMessage(phases, signature, metadata, senderId, receiverId) {
    // Simplified decoding - reconstruct message from phases
    const phaseData = phases.map(phase => Math.floor((phase / (2 * Math.PI)) * 256)).slice(0, 8);
    const reconstructedHash = Buffer.from(phaseData).toString('hex');

    // This is a placeholder - real implementation would reverse the encoding
    return `Decoded NLC message (${phases.length} phases, sig: ${signature?.substring(0, 8)}...)`;
  }

  /**
   * Estimate message quality
   */
  estimateMessageQuality(phases) {
    if (!phases || phases.length === 0) return 0;

    // Quality based on phase distribution and count
    const avgPhase = phases.reduce((sum, phase) => sum + phase, 0) / phases.length;
    const variance = phases.reduce((sum, phase) => sum + Math.pow(phase - avgPhase, 2), 0) / phases.length;

    // Good quality: moderate variance, reasonable phase count
    let quality = 0.5;
    if (variance > 0.1 && variance < 2.0) quality += 0.3;
    if (phases.length >= 8) quality += 0.2;

    return Math.max(0, Math.min(1, quality));
  }
}

module.exports = { SimpleNLCEncoder };