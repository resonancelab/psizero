import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class RuntimeManager {
  constructor() {
    // Runtime directory is at the root of the resonnet project
    this.runtimePath = path.join(__dirname, '../../runtime');
  }

  async getRuntimeAsset(assetName) {
    const assetPath = path.join(this.runtimePath, assetName);
    if (!await fs.pathExists(assetPath)) {
      throw new Error(`Runtime asset not found: ${assetName}`);
    }
    return assetPath;
  }

  async getWasmModule(moduleName) {
    const wasmFile = `${moduleName}.wasm`;
    const jsFile = `${moduleName}.js`;
    const dtsFile = `${moduleName}.d.ts`;

    const wasmPath = await this.getRuntimeAsset(wasmFile);
    const jsPath = await this.getRuntimeAsset(jsFile).catch(() => null);
    const dtsPath = await this.getRuntimeAsset(dtsFile).catch(() => null);

    return {
      wasm: wasmPath,
      js: jsPath,
      types: dtsPath
    };
  }

  async getServerScript(type = 'cjs') {
    const scriptName = type === 'mjs' ? 'resonnet-server.mjs' : 'resonnet-server.cjs';
    return await this.getRuntimeAsset(scriptName);
  }

  async getStartScript() {
    return await this.getRuntimeAsset('start-resonnet.sh');
  }

  async getWebInterface() {
    return await this.getRuntimeAsset('web-interface.html');
  }

  async getNetworkConfig() {
    return await this.getRuntimeAsset('network-config.json');
  }

  async getGenesisConfig() {
    return await this.getRuntimeAsset('genesis.json');
  }

  async getManifest() {
    return await this.getRuntimeAsset('manifest.json');
  }

  async copyRuntimeAssets(targetDir, assets = []) {
    await fs.ensureDir(targetDir);

    if (assets.length === 0) {
      // Copy all runtime assets
      await fs.copy(this.runtimePath, targetDir);
    } else {
      // Copy specific assets
      for (const asset of assets) {
        const sourcePath = await this.getRuntimeAsset(asset);
        const targetPath = path.join(targetDir, asset);
        await fs.copy(sourcePath, targetPath);
      }
    }
  }

  async listRuntimeAssets() {
    const files = await fs.readdir(this.runtimePath);
    const assets = [];

    for (const file of files) {
      const filePath = path.join(this.runtimePath, file);
      const stat = await fs.stat(filePath);
      
      if (stat.isFile()) {
        const ext = path.extname(file);
        let type = 'other';
        
        if (ext === '.wasm') type = 'wasm';
        else if (ext === '.js' || ext === '.mjs' || ext === '.cjs') type = 'script';
        else if (ext === '.json') type = 'config';
        else if (ext === '.d.ts') type = 'types';
        else if (ext === '.html') type = 'web';
        else if (ext === '.sh') type = 'shell';

        assets.push({
          name: file,
          type,
          path: filePath,
          size: stat.size
        });
      }
    }

    return assets;
  }

  async validateRuntimeAssets() {
    const requiredAssets = [
      'resonnet-core.wasm',
      'quantum-field.wasm',
      'validators.wasm',
      'domains.wasm',
      'system-identities.wasm',
      'resonnet-server.cjs',
      'genesis.json',
      'network-config.json'
    ];

    const missing = [];
    for (const asset of requiredAssets) {
      const assetPath = path.join(this.runtimePath, asset);
      if (!await fs.pathExists(assetPath)) {
        missing.push(asset);
      }
    }

    return {
      valid: missing.length === 0,
      missing
    };
  }
}