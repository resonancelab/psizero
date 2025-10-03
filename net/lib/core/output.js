import chalk from 'chalk';
import Table from 'cli-table3';

/**
 * Output formatting utilities for ResonNet CLI
 * Supports JSON, table, and human-readable formats
 */
export class OutputFormatter {
  constructor(format = 'human') {
    this.format = format;
  }

  setFormat(format) {
    this.format = format;
  }

  print(data, options = {}) {
    switch (this.format) {
      case 'json':
        this.printJson(data);
        break;
      case 'table':
        this.printTable(data, options);
        break;
      case 'human':
      default:
        this.printHuman(data, options);
        break;
    }
  }

  printJson(data) {
    console.log(JSON.stringify(data, null, 2));
  }

  printTable(data, options = {}) {
    if (!Array.isArray(data) && typeof data === 'object') {
      // Convert single object to array
      data = [data];
    }

    if (!Array.isArray(data) || data.length === 0) {
      console.log('No data to display');
      return;
    }

    // Extract headers from first object
    const headers = options.headers || Object.keys(data[0]);
    const table = new Table({
      head: headers.map(h => chalk.cyan(h)),
      style: { head: [], border: [] }
    });

    // Add rows
    data.forEach(item => {
      const row = headers.map(header => {
        const value = this.getNestedValue(item, header);
        return this.formatValue(value);
      });
      table.push(row);
    });

    console.log(table.toString());
  }

  printHuman(data, options = {}) {
    if (options.title) {
      console.log(chalk.bold.blue(`\n${options.title}`));
      console.log(chalk.gray('─'.repeat(options.title.length)));
    }

    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        if (index > 0) console.log('');
        this.printObject(item, options.indent || 0);
      });
    } else if (typeof data === 'object' && data !== null) {
      this.printObject(data, options.indent || 0);
    } else {
      console.log(data);
    }
  }

  printObject(obj, indent = 0) {
    const indentStr = ' '.repeat(indent);
    
    Object.entries(obj).forEach(([key, value]) => {
      const formattedKey = chalk.green(key + ':');
      
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        console.log(`${indentStr}${formattedKey}`);
        this.printObject(value, indent + 2);
      } else if (Array.isArray(value)) {
        console.log(`${indentStr}${formattedKey}`);
        value.forEach(item => {
          if (typeof item === 'object') {
            this.printObject(item, indent + 2);
            console.log('');
          } else {
            console.log(`${indentStr}  - ${this.formatValue(item)}`);
          }
        });
      } else {
        console.log(`${indentStr}${formattedKey} ${this.formatValue(value)}`);
      }
    });
  }

  formatValue(value) {
    if (value === null || value === undefined) {
      return chalk.gray('null');
    }
    if (typeof value === 'boolean') {
      return value ? chalk.green('true') : chalk.red('false');
    }
    if (typeof value === 'number') {
      return chalk.yellow(value.toString());
    }
    if (typeof value === 'string') {
      // Special formatting for certain types of strings
      if (value.startsWith('did:')) {
        return chalk.magenta(value);
      }
      if (value.match(/^0x[a-fA-F0-9]+$/)) {
        return chalk.cyan(value);
      }
      if (value === 'active' || value === 'online' || value === 'locked') {
        return chalk.green(value);
      }
      if (value === 'inactive' || value === 'offline' || value === 'syncing') {
        return chalk.yellow(value);
      }
      if (value === 'error' || value === 'failed') {
        return chalk.red(value);
      }
    }
    return value;
  }

  getNestedValue(obj, path) {
    const keys = path.split('.');
    let value = obj;
    for (const key of keys) {
      value = value?.[key];
    }
    return value;
  }

  success(message) {
    console.log(chalk.green('✓'), message);
  }

  error(message) {
    console.error(chalk.red('✗'), message);
  }

  warning(message) {
    console.log(chalk.yellow('⚠'), message);
  }

  info(message) {
    console.log(chalk.blue('ℹ'), message);
  }

  // Special formatters for specific data types
  printIdentity(identity) {
    this.printHuman(identity, {
      title: `Identity: ${identity.did}`,
      indent: 0
    });
  }

  printDomainTree(hierarchy, indent = 0) {
    const indentStr = ' '.repeat(indent);
    
    if (typeof hierarchy === 'string') {
      console.log(`${indentStr}├── ${chalk.cyan(hierarchy)}`);
    } else if (typeof hierarchy === 'object') {
      Object.entries(hierarchy).forEach(([key, value]) => {
        if (key === 'root') {
          console.log(chalk.bold.cyan(value));
        } else {
          console.log(`${indentStr}├── ${chalk.green(key)}`);
          if (Array.isArray(value)) {
            value.forEach(item => {
              console.log(`${indentStr}│   ├── ${chalk.cyan(item)}`);
            });
          } else {
            this.printDomainTree(value, indent + 4);
          }
        }
      });
    }
  }

  printValidators(validators) {
    console.log(chalk.bold.blue('\nValidator Constellation'));
    console.log(chalk.gray('─'.repeat(50)));
    
    if (validators.primary) {
      console.log(chalk.bold.green('\nPrimary Validators:'));
      this.printTable(validators.primary, {
        headers: ['id', 'status', 'stake', 'uptime']
      });
    }
    
    if (validators.secondary) {
      console.log(chalk.bold.yellow('\nSecondary Validators:'));
      this.printTable(validators.secondary, {
        headers: ['id', 'status', 'stake', 'uptime']
      });
    }
    
    if (validators.observers) {
      console.log(chalk.bold.gray('\nObserver Validators:'));
      this.printTable(validators.observers, {
        headers: ['id', 'status', 'stake', 'uptime']
      });
    }
  }

  printQuantumCoherence(coherence) {
    console.log(chalk.bold.blue('\nQuantum Field Coherence'));
    console.log(chalk.gray('─'.repeat(50)));
    
    const coherenceBar = this.createProgressBar(coherence.value, 100);
    console.log(`Coherence Level: ${coherenceBar} ${chalk.yellow(coherence.value + '%')}`);
    console.log(`Prime Anchors: ${chalk.cyan(coherence.anchors)}`);
    console.log(`Phase Lock: ${this.formatValue(coherence.phaseLock)}`);
    
    if (coherence.resonanceField) {
      console.log('\nResonance Field Strengths:');
      Object.entries(coherence.resonanceField).forEach(([anchor, strength]) => {
        const bar = this.createProgressBar(strength, 100, 20);
        console.log(`  ${chalk.green(anchor.padEnd(8))}: ${bar} ${chalk.yellow(strength.toFixed(1) + '%')}`);
      });
    }
  }

  createProgressBar(value, max, width = 30) {
    const percentage = (value / max) * 100;
    const filled = Math.round((percentage / 100) * width);
    const empty = width - filled;
    
    const filledChar = '█';
    const emptyChar = '░';
    
    let color;
    if (percentage >= 90) color = chalk.green;
    else if (percentage >= 70) color = chalk.yellow;
    else color = chalk.red;
    
    return color(filledChar.repeat(filled)) + chalk.gray(emptyChar.repeat(empty));
  }
}

// Export singleton instance with default format
export const output = new OutputFormatter();