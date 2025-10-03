import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * System metrics collection utility
 * Provides real system and process metrics for nodes
 */
export class SystemMetrics {
  constructor() {
    this.platform = os.platform();
    this.cpuCount = os.cpus().length;
  }

  /**
   * Get current system metrics
   */
  async getSystemMetrics() {
    const metrics = {
      timestamp: Date.now(),
      system: {
        platform: this.platform,
        arch: os.arch(),
        hostname: os.hostname(),
        uptime: os.uptime(),
        loadAverage: os.loadavg(),
        cpuCount: this.cpuCount
      },
      memory: this.getMemoryMetrics(),
      cpu: await this.getCPUMetrics(),
      network: await this.getNetworkMetrics()
    };

    return metrics;
  }

  /**
   * Get memory metrics
   */
  getMemoryMetrics() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    
    return {
      total: totalMem,
      free: freeMem,
      used: usedMem,
      usagePercent: Math.round((usedMem / totalMem) * 100),
      formatted: {
        total: this.formatBytes(totalMem),
        free: this.formatBytes(freeMem),
        used: this.formatBytes(usedMem)
      }
    };
  }

  /**
   * Get CPU metrics
   */
  async getCPUMetrics() {
    const cpus = os.cpus();
    
    // Calculate average CPU usage
    let totalIdle = 0;
    let totalTick = 0;
    
    cpus.forEach(cpu => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });
    
    const idle = totalIdle / cpus.length;
    const total = totalTick / cpus.length;
    const usage = 100 - ~~(100 * idle / total);
    
    return {
      usage,
      model: cpus[0].model,
      speed: cpus[0].speed,
      cores: cpus.length,
      loadAverage: os.loadavg()
    };
  }

  /**
   * Get network metrics
   */
  async getNetworkMetrics() {
    const interfaces = os.networkInterfaces();
    const activeInterfaces = [];
    
    for (const [name, addresses] of Object.entries(interfaces)) {
      const ipv4 = addresses.find(addr => addr.family === 'IPv4' && !addr.internal);
      const ipv6 = addresses.find(addr => addr.family === 'IPv6' && !addr.internal);
      
      if (ipv4 || ipv6) {
        activeInterfaces.push({
          name,
          ipv4: ipv4?.address,
          ipv6: ipv6?.address,
          mac: addresses[0]?.mac
        });
      }
    }
    
    return {
      interfaces: activeInterfaces,
      hostname: os.hostname()
    };
  }

  /**
   * Get process-specific metrics
   */
  async getProcessMetrics(pid) {
    if (!pid) {
      return null;
    }

    try {
      // Platform-specific commands
      let command;
      if (this.platform === 'darwin' || this.platform === 'linux') {
        command = `ps -p ${pid} -o %cpu,%mem,rss,vsz,etime`;
      } else if (this.platform === 'win32') {
        command = `wmic process where ProcessId=${pid} get WorkingSetSize,VirtualSize,KernelModeTime,UserModeTime`;
      } else {
        return null;
      }

      const { stdout } = await execAsync(command);
      const lines = stdout.trim().split('\n');
      
      if (lines.length < 2) {
        return null;
      }

      if (this.platform === 'darwin' || this.platform === 'linux') {
        const [cpu, mem, rss, vsz, etime] = lines[1].trim().split(/\s+/);
        return {
          cpu: parseFloat(cpu),
          memoryPercent: parseFloat(mem),
          memoryRSS: parseInt(rss) * 1024, // Convert KB to bytes
          memoryVirtual: parseInt(vsz) * 1024,
          uptime: this.parseElapsedTime(etime)
        };
      } else if (this.platform === 'win32') {
        // Parse Windows output
        const values = lines[1].trim().split(/\s+/);
        return {
          memoryRSS: parseInt(values[0]),
          memoryVirtual: parseInt(values[1])
        };
      }
    } catch (error) {
      // Process might have exited
      return null;
    }
  }

  /**
   * Monitor a process continuously
   */
  async monitorProcess(pid, interval = 1000, duration = 60000) {
    const metrics = [];
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      const intervalId = setInterval(async () => {
        const metric = await this.getProcessMetrics(pid);
        if (metric) {
          metrics.push({
            timestamp: Date.now(),
            ...metric
          });
        }
        
        if (Date.now() - startTime >= duration) {
          clearInterval(intervalId);
          resolve(this.analyzeMetrics(metrics));
        }
      }, interval);
    });
  }

  /**
   * Analyze collected metrics
   */
  analyzeMetrics(metrics) {
    if (metrics.length === 0) {
      return null;
    }

    const cpuValues = metrics.map(m => m.cpu).filter(v => v !== undefined);
    const memValues = metrics.map(m => m.memoryRSS).filter(v => v !== undefined);
    
    return {
      samples: metrics.length,
      cpu: {
        min: Math.min(...cpuValues),
        max: Math.max(...cpuValues),
        avg: cpuValues.reduce((a, b) => a + b, 0) / cpuValues.length
      },
      memory: {
        min: Math.min(...memValues),
        max: Math.max(...memValues),
        avg: memValues.reduce((a, b) => a + b, 0) / memValues.length
      }
    };
  }

  /**
   * Format bytes to human readable format
   */
  formatBytes(bytes) {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  /**
   * Parse elapsed time from ps command
   */
  parseElapsedTime(etime) {
    // Format can be: [[DD-]HH:]MM:SS
    const parts = etime.split(/[-:]/);
    let seconds = 0;
    
    if (parts.length === 4) {
      // DD-HH:MM:SS
      seconds = parseInt(parts[0]) * 86400 + parseInt(parts[1]) * 3600 + 
                parseInt(parts[2]) * 60 + parseInt(parts[3]);
    } else if (parts.length === 3) {
      // HH:MM:SS
      seconds = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
    } else if (parts.length === 2) {
      // MM:SS
      seconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    } else {
      // SS
      seconds = parseInt(parts[0]);
    }
    
    return seconds;
  }

  /**
   * Get disk usage for a path
   */
  async getDiskUsage(path) {
    try {
      let command;
      if (this.platform === 'win32') {
        command = `wmic logicaldisk get size,freespace,caption`;
      } else {
        command = `df -k "${path}" | tail -1`;
      }

      const { stdout } = await execAsync(command);
      
      if (this.platform === 'win32') {
        // Parse Windows output
        const lines = stdout.trim().split('\n').slice(1);
        const diskInfo = {};
        
        lines.forEach(line => {
          const [caption, freespace, size] = line.trim().split(/\s+/);
          if (caption && size) {
            diskInfo[caption] = {
              total: parseInt(size),
              free: parseInt(freespace),
              used: parseInt(size) - parseInt(freespace)
            };
          }
        });
        
        return diskInfo;
      } else {
        // Parse Unix df output
        const parts = stdout.trim().split(/\s+/);
        const total = parseInt(parts[1]) * 1024; // Convert KB to bytes
        const used = parseInt(parts[2]) * 1024;
        const available = parseInt(parts[3]) * 1024;
        
        return {
          total,
          used,
          available,
          usagePercent: Math.round((used / total) * 100)
        };
      }
    } catch (error) {
      return null;
    }
  }
}

// Export singleton instance
export const systemMetrics = new SystemMetrics();