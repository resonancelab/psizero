const { EventEmitter } = require('events');
const { spawn } = require('child_process');
const crypto = require('crypto');
const logger = require('./logger');

class ProcessManager extends EventEmitter {
  constructor() {
    super();
    this.processes = new Map();
    this.restartAttempts = new Map();
    this.healthCheckers = new Map();
    this.maxRestartAttempts = 3;
    this.restartDelay = 5000; // 5 seconds
    this.healthCheckInterval = 30000; // 30 seconds
  }

  /**
   * Start a managed process with error handling and recovery
   */
  async startProcess(name, command, args, options = {}) {
    try {
      // Check if process already exists
      if (this.processes.has(name)) {
        throw new Error(`Process ${name} is already running`);
      }

      // Spawn the process
      const processOptions = {
        cwd: options.cwd || process.cwd(),
        env: { ...process.env, ...options.env },
        detached: options.detached || false,
        stdio: options.stdio || 'pipe'
      };

      const childProcess = spawn(command, args, processOptions);
      
      // Store process info
      const processInfo = {
        name,
        command,
        args,
        options,
        process: childProcess,
        pid: childProcess.pid,
        startTime: Date.now(),
        status: 'starting',
        restarts: 0
      };
      
      this.processes.set(name, processInfo);
      
      // Set up event handlers
      this.setupProcessHandlers(name, childProcess);
      
      // Set up health checking if enabled
      if (options.healthCheck) {
        this.setupHealthCheck(name, options.healthCheck);
      }
      
      // Wait for process to be ready
      await this.waitForProcessReady(name, options.readyTimeout || 10000);
      
      processInfo.status = 'running';
      this.emit('process:started', { name, pid: childProcess.pid });
      
      return processInfo;
    } catch (error) {
      logger.error(`Failed to start process ${name}:`, error);
      throw error;
    }
  }

  /**
   * Set up process event handlers
   */
  setupProcessHandlers(name, childProcess) {
    // Handle stdout
    if (childProcess.stdout) {
      childProcess.stdout.on('data', (data) => {
        this.emit('process:stdout', { name, data: data.toString() });
      });
    }
    
    // Handle stderr
    if (childProcess.stderr) {
      childProcess.stderr.on('data', (data) => {
        this.emit('process:stderr', { name, data: data.toString() });
        logger.warn(`Process ${name} stderr:`, data.toString());
      });
    }
    
    // Handle process exit
    childProcess.on('exit', (code, signal) => {
      this.handleProcessExit(name, code, signal);
    });
    
    // Handle process error
    childProcess.on('error', (error) => {
      logger.error(`Process ${name} error:`, error);
      this.emit('process:error', { name, error });
    });
  }

  /**
   * Handle process exit with automatic restart
   */
  async handleProcessExit(name, code, signal) {
    const processInfo = this.processes.get(name);
    if (!processInfo) return;
    
    processInfo.status = 'exited';
    processInfo.exitCode = code;
    processInfo.exitSignal = signal;
    
    logger.info(`Process ${name} exited with code ${code} and signal ${signal}`);
    this.emit('process:exit', { name, code, signal });
    
    // Check if we should restart
    if (processInfo.options.autoRestart && code !== 0) {
      await this.attemptRestart(name);
    } else {
      this.processes.delete(name);
      this.stopHealthCheck(name);
    }
  }

  /**
   * Attempt to restart a process
   */
  async attemptRestart(name) {
    const processInfo = this.processes.get(name);
    if (!processInfo) return;
    
    const attempts = this.restartAttempts.get(name) || 0;
    
    if (attempts >= this.maxRestartAttempts) {
      logger.error(`Process ${name} exceeded max restart attempts (${this.maxRestartAttempts})`);
      this.emit('process:restart:failed', { name, attempts });
      this.processes.delete(name);
      this.restartAttempts.delete(name);
      return;
    }
    
    logger.info(`Attempting to restart process ${name} (attempt ${attempts + 1}/${this.maxRestartAttempts})`);
    this.restartAttempts.set(name, attempts + 1);
    
    // Wait before restarting
    await new Promise(resolve => setTimeout(resolve, this.restartDelay));
    
    // Remove old process entry
    this.processes.delete(name);
    
    try {
      // Restart the process
      await this.startProcess(
        name,
        processInfo.command,
        processInfo.args,
        processInfo.options
      );
      
      // Reset restart attempts on successful restart
      this.restartAttempts.delete(name);
      this.emit('process:restarted', { name, attempts: attempts + 1 });
    } catch (error) {
      logger.error(`Failed to restart process ${name}:`, error);
      // Will retry on next exit if attempts remain
    }
  }

  /**
   * Stop a managed process
   */
  async stopProcess(name, options = {}) {
    const processInfo = this.processes.get(name);
    if (!processInfo) {
      throw new Error(`Process ${name} not found`);
    }
    
    const timeout = options.timeout || 10000;
    const signal = options.signal || 'SIGTERM';
    
    return new Promise((resolve, reject) => {
      let timeoutId;
      
      // Set up exit handler
      const exitHandler = (code, sig) => {
        clearTimeout(timeoutId);
        this.processes.delete(name);
        this.stopHealthCheck(name);
        resolve({ code, signal: sig });
      };
      
      processInfo.process.once('exit', exitHandler);
      
      // Send signal
      processInfo.process.kill(signal);
      processInfo.status = 'stopping';
      
      // Set up timeout for force kill
      timeoutId = setTimeout(() => {
        processInfo.process.removeListener('exit', exitHandler);
        processInfo.process.kill('SIGKILL');
        this.processes.delete(name);
        this.stopHealthCheck(name);
        resolve({ code: null, signal: 'SIGKILL', forced: true });
      }, timeout);
    });
  }

  /**
   * Set up health checking for a process
   */
  setupHealthCheck(name, healthCheckConfig) {
    const interval = healthCheckConfig.interval || this.healthCheckInterval;
    
    const checker = setInterval(async () => {
      try {
        const healthy = await this.checkProcessHealth(name, healthCheckConfig);
        
        if (!healthy) {
          logger.warn(`Process ${name} health check failed`);
          this.emit('process:unhealthy', { name });
          
          // Restart if configured
          if (healthCheckConfig.restartOnFailure) {
            const processInfo = this.processes.get(name);
            if (processInfo && processInfo.process) {
              processInfo.process.kill('SIGTERM');
            }
          }
        }
      } catch (error) {
        logger.error(`Health check error for process ${name}:`, error);
      }
    }, interval);
    
    this.healthCheckers.set(name, checker);
  }

  /**
   * Stop health checking for a process
   */
  stopHealthCheck(name) {
    const checker = this.healthCheckers.get(name);
    if (checker) {
      clearInterval(checker);
      this.healthCheckers.delete(name);
    }
  }

  /**
   * Check process health
   */
  async checkProcessHealth(name, config) {
    const processInfo = this.processes.get(name);
    if (!processInfo || processInfo.status !== 'running') {
      return false;
    }
    
    // Check if process is still alive
    try {
      process.kill(processInfo.pid, 0);
    } catch (error) {
      return false;
    }
    
    // Run custom health check if provided
    if (config.check) {
      return await config.check(processInfo);
    }
    
    return true;
  }

  /**
   * Wait for process to be ready
   */
  async waitForProcessReady(name, timeout) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      
      const checkReady = () => {
        const processInfo = this.processes.get(name);
        if (!processInfo) {
          reject(new Error(`Process ${name} not found`));
          return;
        }
        
        // Check if process has exited
        if (processInfo.status === 'exited') {
          reject(new Error(`Process ${name} exited during startup`));
          return;
        }
        
        // Check timeout
        if (Date.now() - startTime > timeout) {
          reject(new Error(`Process ${name} startup timeout`));
          return;
        }
        
        // Process is considered ready after a short delay
        // In real implementation, this could check for specific output or port availability
        setTimeout(resolve, 1000);
      };
      
      checkReady();
    });
  }

  /**
   * Get process information
   */
  getProcess(name) {
    return this.processes.get(name);
  }

  /**
   * Get all processes
   */
  getAllProcesses() {
    return Array.from(this.processes.values());
  }

  /**
   * Stop all processes
   */
  async stopAll() {
    const promises = [];
    
    for (const [name] of this.processes) {
      promises.push(this.stopProcess(name).catch(error => {
        logger.error(`Failed to stop process ${name}:`, error);
      }));
    }
    
    await Promise.all(promises);
  }

  /**
   * Generate cryptographically secure process ID
   */
  generateProcessId() {
    return crypto.randomBytes(16).toString('hex');
  }
}

module.exports = ProcessManager;