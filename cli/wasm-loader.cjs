/**
 * WebAssembly Module Loader for Quantum Operations
 *
 * Loads and manages compiled AssemblyScript WASM modules for the CLI.
 * Provides a unified interface to quantum mathematics and networking operations.
 */

const fs = require('fs');
const path = require('path');
const { instantiate } = require('@assemblyscript/loader');

class WASMManager {
  constructor() {
    this.modules = new Map();
    this.basePath = path.join(__dirname, '..');
  }

  /**
   * Load a WASM module by name
   * @param {string} name - Module name (e.g., 'resolang', 'prn-network')
   * @returns {Promise<Object>} - Loaded WASM module instance
   */
  async loadModule(name) {
    if (this.modules.has(name)) {
      return this.modules.get(name);
    }

    try {
      // Determine module path based on name
      let wasmPath, jsPath;

      if (name === 'resolang') {
        wasmPath = path.join(this.basePath, 'lang/build/resolang.wasm');
        jsPath = path.join(this.basePath, 'lang/build/resolang.js');
      } else if (name === 'prn-network') {
        wasmPath = path.join(this.basePath, 'net/build/prn-network.wasm');
        jsPath = path.join(this.basePath, 'net/build/prn-network.js');
      } else {
        throw new Error(`Unknown WASM module: ${name}`);
      }

      // Check if files exist
      if (!fs.existsSync(wasmPath)) {
        throw new Error(`WASM file not found: ${wasmPath}`);
      }

      // Load WASM buffer
      const wasmBuffer = fs.readFileSync(wasmPath);

      // Load imports if JS file exists
      let imports = {};
      if (fs.existsSync(jsPath)) {
        try {
          const jsModule = require(jsPath);
          imports = jsModule.imports || {};
        } catch (e) {
          console.warn(`Could not load JS imports for ${name}:`, e.message);
        }
      }

      // Add standard imports
      imports.env = {
        abort: (msg, file, line, col) => {
          throw new Error(`WASM abort in ${name}: ${msg} at ${file}:${line}:${col}`);
        },
        // Provide Date.now function
        'Date.now': () => Date.now(),
        // Provide console functions
        'console.log': (ptr) => console.log(`WASM ${name}:`, ptr),
        'console.error': (ptr) => console.error(`WASM ${name}:`, ptr),
        // Provide Math functions
        'Math.random': Math.random,
        'Math.sin': Math.sin,
        'Math.cos': Math.cos,
        'Math.sqrt': Math.sqrt,
        'Math.abs': Math.abs,
        'Math.floor': Math.floor,
        'Math.ceil': Math.ceil,
        'Math.round': Math.round,
        'Math.min': Math.min,
        'Math.max': Math.max,
        'Math.pow': Math.pow,
        'Math.exp': Math.exp,
        'Math.log': Math.log,
        ...imports.env
      };

      // Instantiate WASM module
      const module = await instantiate(wasmBuffer, imports);

      // Cache the module
      this.modules.set(name, module);

      console.log(`✅ Loaded WASM module: ${name}`);
      return module;

    } catch (error) {
      console.error(`❌ Failed to load WASM module ${name}:`, error.message);
      throw error;
    }
  }

  /**
   * Unload a WASM module
   * @param {string} name - Module name
   */
  unloadModule(name) {
    if (this.modules.has(name)) {
      this.modules.delete(name);
      console.log(`🗑️  Unloaded WASM module: ${name}`);
    }
  }

  /**
   * Get list of loaded modules
   * @returns {string[]} - Array of loaded module names
   */
  getLoadedModules() {
    return Array.from(this.modules.keys());
  }

  /**
   * Check if a module is loaded
   * @param {string} name - Module name
   * @returns {boolean} - True if loaded
   */
  isModuleLoaded(name) {
    return this.modules.has(name);
  }
}

// Export singleton instance
const wasmManager = new WASMManager();

module.exports = {
  WASMManager,
  wasmManager
};