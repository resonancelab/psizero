/**
 * Quantum Engine WASM Loader
 * Loads the quaternionic quantum engine WASM module
 */

const fs = require('fs');
const path = require('path');

class QuantumEngineLoader {
  constructor() {
    this.wasmInstance = null;
    this.wasmMemory = null;
    this.initialized = false;
  }

  /**
   * Initialize the WASM module
   */
  async initialize() {
    if (this.initialized) return true;

    try {
      console.log('🔬 Loading quantum engine WASM module...');
      
      // Load WASM file
      const wasmPath = path.join(__dirname, 'quantum-engine.wasm');
      const wasmBuffer = fs.readFileSync(wasmPath);
      
      // Create memory for WASM
      this.wasmMemory = new WebAssembly.Memory({ 
        initial: 256,  // 16MB initial memory
        maximum: 1024  // 64MB maximum
      });
      
      // Import object for WASM
      const importObject = {
        env: {
          memory: this.wasmMemory,
          abort: (msg, file, line, column) => {
            console.error(`WASM abort: ${msg} at ${file}:${line}:${column}`);
          },
          trace: (msg, n, ...args) => {
            console.log(`WASM trace: ${msg}`, ...args);
          },
          seed: () => Date.now(),
          "console.log": (ptr) => {
            console.log(`WASM log: ${this.getString(ptr)}`);
          },
          "performance.now": () => {
            // Provide performance.now for Node.js
            const { performance } = require('perf_hooks');
            return performance.now();
          }
        },
        Math: Math,
        Date: Date
      };
      
      // Instantiate WASM module
      const wasmModule = await WebAssembly.instantiate(wasmBuffer, importObject);
      this.wasmInstance = wasmModule.instance;
      
      // Get exported functions
      this.exports = this.wasmInstance.exports;
      
      console.log('✅ Quantum engine WASM loaded successfully');
      console.log('   Available functions:', Object.keys(this.exports).filter(k => typeof this.exports[k] === 'function'));
      
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('❌ Failed to load quantum engine WASM:', error.message);
      return false;
    }
  }

  /**
   * Initialize quaternionic mode with split primes
   */
  async initializeQuaternionicMode(splitPrimes) {
    if (!this.initialized) await this.initialize();
    if (!this.exports.initializeQuaternionicMode) return false;

    try {
      // Allocate memory for split primes array
      const primesPtr = this.allocateArray(splitPrimes);
      
      // Call WASM function
      const result = this.exports.initializeQuaternionicMode(primesPtr, splitPrimes.length);
      
      // Free memory
      this.exports.__unpin(primesPtr);
      
      return result === 1;
    } catch (error) {
      console.error('❌ Failed to initialize quaternionic mode:', error.message);
      return false;
    }
  }

  /**
   * Send quaternionic message
   */
  async sendQuaternionicMessage(message, phaseEpsilon = 0.1) {
    if (!this.initialized) await this.initialize();
    if (!this.exports.sendQuaternionicMessage) return false;

    try {
      // Convert message to bytes
      const messageBytes = new TextEncoder().encode(message);
      const messagePtr = this.allocateUint8Array(messageBytes);
      
      // Call WASM function
      const result = this.exports.sendQuaternionicMessage(
        messagePtr, 
        messageBytes.length, 
        phaseEpsilon
      );
      
      // Free memory
      this.exports.__unpin(messagePtr);
      
      return result === 1;
    } catch (error) {
      console.error('❌ Failed to send quaternionic message:', error.message);
      return false;
    }
  }

  /**
   * Decode quaternionic message
   */
  async decodeQuaternionicMessage(phaseThreshold = 0.1, maxLength = 256) {
    if (!this.initialized) await this.initialize();
    if (!this.exports.decodeQuaternionicMessage) return '';

    try {
      // Allocate output buffer
      const outputPtr = this.exports.__new(maxLength, 1); // 1 = Uint8Array type ID
      
      // Call WASM function
      const decodedLength = this.exports.decodeQuaternionicMessage(
        phaseThreshold,
        outputPtr,
        maxLength
      );
      
      if (decodedLength > 0) {
        // Read decoded message from memory
        const message = this.getUint8Array(outputPtr, decodedLength);
        const decoded = new TextDecoder().decode(message);
        
        // Free memory
        this.exports.__unpin(outputPtr);
        
        return decoded;
      }
      
      return '';
    } catch (error) {
      console.error('❌ Failed to decode quaternionic message:', error.message);
      return '';
    }
  }

  /**
   * Calculate quaternionic resonance
   */
  async calculateQuaternionicResonance() {
    if (!this.initialized) await this.initialize();
    if (!this.exports.calculateQuaternionicResonance) return 0;

    try {
      return this.exports.calculateQuaternionicResonance();
    } catch (error) {
      console.error('❌ Failed to calculate resonance:', error.message);
      return 0;
    }
  }

  /**
   * Get quaternionic state at index
   */
  async getQuaternionicState(index) {
    if (!this.initialized) await this.initialize();
    if (!this.exports.getQuaternionicState) return null;

    try {
      // Allocate buffer for quaternion (4 float64 values)
      const statePtr = this.exports.__new(32, 3); // 3 = Float64Array type ID
      
      // Call WASM function
      const result = this.exports.getQuaternionicState(index, statePtr);
      
      if (result === 1) {
        // Read quaternion from memory
        const buffer = new Float64Array(this.wasmMemory.buffer, statePtr, 4);
        const quaternion = {
          w: buffer[0],
          x: buffer[1],
          y: buffer[2],
          z: buffer[3]
        };
        
        // Free memory
        this.exports.__unpin(statePtr);
        
        return quaternion;
      }
      
      return null;
    } catch (error) {
      console.error('❌ Failed to get quaternionic state:', error.message);
      return null;
    }
  }

  /**
   * Helper: Allocate array in WASM memory
   */
  allocateArray(array) {
    const ptr = this.exports.__new(array.length * 8, 3); // Float64Array
    const buffer = new Float64Array(this.wasmMemory.buffer, ptr, array.length);
    buffer.set(array);
    return ptr;
  }

  /**
   * Helper: Allocate Uint8Array in WASM memory
   */
  allocateUint8Array(array) {
    const ptr = this.exports.__new(array.length, 1); // Uint8Array
    const buffer = new Uint8Array(this.wasmMemory.buffer, ptr, array.length);
    buffer.set(array);
    return ptr;
  }

  /**
   * Helper: Get Uint8Array from WASM memory
   */
  getUint8Array(ptr, length) {
    return new Uint8Array(this.wasmMemory.buffer, ptr, length);
  }

  /**
   * Helper: Get string from WASM memory
   */
  getString(ptr) {
    if (!ptr) return '';
    
    // Read until null terminator
    const memory = new Uint8Array(this.wasmMemory.buffer);
    let end = ptr;
    while (memory[end] !== 0) end++;
    
    const bytes = memory.slice(ptr, end);
    return new TextDecoder().decode(bytes);
  }

  /**
   * Check if WASM is available
   */
  isAvailable() {
    return this.initialized && this.wasmInstance !== null;
  }

  /**
   * Get WASM exports for direct access
   */
  getExports() {
    return this.exports;
  }
}

// Export singleton instance
module.exports = new QuantumEngineLoader();