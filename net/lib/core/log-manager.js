import fs from 'fs-extra';
import path from 'path';
import { spawn } from 'child_process';
import chokidar from 'chokidar';

export class LogManager {
  constructor(deploymentPath) {
    this.deploymentPath = deploymentPath;
    this.logsDir = path.join(deploymentPath, 'logs');
  }

  async showLogs(serviceName = null, options = {}) {
    await fs.ensureDir(this.logsDir);
    
    if (serviceName) {
      await this.showServiceLogs(serviceName, options);
    } else {
      await this.showAllLogs(options);
    }
  }

  async showServiceLogs(serviceName, options = {}) {
    const logFile = path.join(this.logsDir, `${serviceName}.log`);
    
    if (!await fs.pathExists(logFile)) {
      console.log(`No logs found for service: ${serviceName}`);
      return;
    }

    if (options.follow) {
      await this.followLogFile(logFile, options);
    } else {
      await this.displayLogFile(logFile, options);
    }
  }

  async showAllLogs(options = {}) {
    const logFiles = await this.getLogFiles();
    
    if (logFiles.length === 0) {
      console.log('No log files found');
      return;
    }

    if (options.follow) {
      await this.followMultipleLogs(logFiles, options);
    } else {
      for (const logFile of logFiles) {
        const serviceName = path.basename(logFile, '.log');
        console.log(`\n=== ${serviceName} ===`);
        await this.displayLogFile(logFile, options);
      }
    }
  }

  async showNodeLogs(nodeName, options = {}) {
    const logFile = path.join(this.logsDir, `${nodeName}.log`);
    
    if (!await fs.pathExists(logFile)) {
      console.log(`No logs found for node: ${nodeName}`);
      return;
    }

    if (options.follow) {
      await this.followLogFile(logFile, options);
    } else {
      await this.displayLogFile(logFile, options);
    }
  }

  async streamNodeLogs(nodeName) {
    const logFile = path.join(this.logsDir, `${nodeName}.log`);
    await this.followLogFile(logFile, { follow: true });
  }

  async displayLogFile(logFile, options = {}) {
    try {
      const content = await fs.readFile(logFile, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      
      // Apply filters
      let filteredLines = lines;
      
      if (options.since) {
        const sinceTime = new Date(options.since);
        filteredLines = filteredLines.filter(line => {
          const timestamp = this.extractTimestamp(line);
          return timestamp && timestamp >= sinceTime;
        });
      }
      
      if (options.level) {
        filteredLines = filteredLines.filter(line => 
          line.toLowerCase().includes(options.level.toLowerCase())
        );
      }
      
      // Limit lines
      const maxLines = options.lines || 100;
      if (filteredLines.length > maxLines) {
        filteredLines = filteredLines.slice(-maxLines);
      }
      
      // Display with colors
      filteredLines.forEach(line => {
        console.log(this.colorizeLogLine(line));
      });
      
    } catch (error) {
      console.error(`Error reading log file: ${error.message}`);
    }
  }

  async followLogFile(logFile, options = {}) {
    // Ensure log file exists
    await fs.ensureFile(logFile);
    
    // Show existing content first
    if (!options.noHistory) {
      await this.displayLogFile(logFile, { lines: options.lines || 50 });
    }
    
    // Watch for changes
    const watcher = chokidar.watch(logFile);
    let lastSize = (await fs.stat(logFile)).size;
    
    watcher.on('change', async () => {
      try {
        const stats = await fs.stat(logFile);
        if (stats.size > lastSize) {
          const stream = fs.createReadStream(logFile, {
            start: lastSize,
            encoding: 'utf8'
          });
          
          stream.on('data', (chunk) => {
            const lines = chunk.split('\n').filter(line => line.trim());
            lines.forEach(line => {
              if (this.shouldShowLine(line, options)) {
                console.log(this.colorizeLogLine(line));
              }
            });
          });
          
          lastSize = stats.size;
        }
      } catch (error) {
        console.error(`Error reading log updates: ${error.message}`);
      }
    });
    
    // Handle cleanup
    process.on('SIGINT', () => {
      watcher.close();
      process.exit(0);
    });
    
    // Keep process alive
    return new Promise(() => {}); // Never resolves, keeps following
  }

  async followMultipleLogs(logFiles, options = {}) {
    const watchers = [];
    const lastSizes = new Map();
    
    // Initialize last sizes
    for (const logFile of logFiles) {
      await fs.ensureFile(logFile);
      const stats = await fs.stat(logFile);
      lastSizes.set(logFile, stats.size);
      
      // Show existing content
      if (!options.noHistory) {
        const serviceName = path.basename(logFile, '.log');
        console.log(`\n=== ${serviceName} ===`);
        await this.displayLogFile(logFile, { lines: 20 });
      }
    }
    
    // Watch all files
    for (const logFile of logFiles) {
      const watcher = chokidar.watch(logFile);
      watchers.push(watcher);
      
      watcher.on('change', async () => {
        try {
          const stats = await fs.stat(logFile);
          const lastSize = lastSizes.get(logFile);
          
          if (stats.size > lastSize) {
            const serviceName = path.basename(logFile, '.log');
            const stream = fs.createReadStream(logFile, {
              start: lastSize,
              encoding: 'utf8'
            });
            
            stream.on('data', (chunk) => {
              const lines = chunk.split('\n').filter(line => line.trim());
              lines.forEach(line => {
                if (this.shouldShowLine(line, options)) {
                  console.log(`[${serviceName}] ${this.colorizeLogLine(line)}`);
                }
              });
            });
            
            lastSizes.set(logFile, stats.size);
          }
        } catch (error) {
          console.error(`Error reading log updates: ${error.message}`);
        }
      });
    }
    
    // Handle cleanup
    process.on('SIGINT', () => {
      watchers.forEach(watcher => watcher.close());
      process.exit(0);
    });
    
    // Keep process alive
    return new Promise(() => {}); // Never resolves, keeps following
  }

  async getLogFiles() {
    if (!await fs.pathExists(this.logsDir)) {
      return [];
    }
    
    const files = await fs.readdir(this.logsDir);
    return files
      .filter(file => file.endsWith('.log'))
      .map(file => path.join(this.logsDir, file));
  }

  shouldShowLine(line, options = {}) {
    if (options.level) {
      return line.toLowerCase().includes(options.level.toLowerCase());
    }
    return true;
  }

  colorizeLogLine(line) {
    const chalk = require('chalk');
    
    // Color based on log level
    if (line.includes('ERROR') || line.includes('error')) {
      return chalk.red(line);
    } else if (line.includes('WARN') || line.includes('warn')) {
      return chalk.yellow(line);
    } else if (line.includes('INFO') || line.includes('info')) {
      return chalk.blue(line);
    } else if (line.includes('DEBUG') || line.includes('debug')) {
      return chalk.gray(line);
    }
    
    return line;
  }

  extractTimestamp(line) {
    // Try to extract timestamp from log line
    const timestampRegex = /(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2})/;
    const match = line.match(timestampRegex);
    return match ? new Date(match[1]) : null;
  }

  async rotateLogs() {
    const logFiles = await this.getLogFiles();
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    for (const logFile of logFiles) {
      const stats = await fs.stat(logFile);
      if (stats.size > maxSize) {
        const rotatedFile = `${logFile}.${Date.now()}`;
        await fs.move(logFile, rotatedFile);
        await fs.ensureFile(logFile);
        console.log(`Rotated log file: ${path.basename(logFile)}`);
      }
    }
  }

  async clearLogs(serviceName = null) {
    if (serviceName) {
      const logFile = path.join(this.logsDir, `${serviceName}.log`);
      if (await fs.pathExists(logFile)) {
        await fs.writeFile(logFile, '');
        console.log(`Cleared logs for: ${serviceName}`);
      }
    } else {
      const logFiles = await this.getLogFiles();
      for (const logFile of logFiles) {
        await fs.writeFile(logFile, '');
      }
      console.log('Cleared all logs');
    }
  }

  async archiveLogs() {
    const archiveDir = path.join(this.logsDir, 'archive');
    await fs.ensureDir(archiveDir);
    
    const logFiles = await this.getLogFiles();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    for (const logFile of logFiles) {
      const fileName = path.basename(logFile);
      const archiveFile = path.join(archiveDir, `${timestamp}-${fileName}`);
      await fs.copy(logFile, archiveFile);
      await fs.writeFile(logFile, '');
    }
    
    console.log(`Archived logs to: ${archiveDir}`);
  }
}