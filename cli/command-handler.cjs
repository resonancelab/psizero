/**
 * Command Handler for RNET Quantum Communication CLI
 */

const { HttpClient } = require('./http-client.cjs');

class CommandHandler {
  constructor(rnetClient) {
    this.client = rnetClient;
  }

  /**
   * Handle interactive commands
   */
  async handleCommand(input) {
    const parts = input.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      switch (command) {
        case 'status':
          this.handleStatus();
          break;
          
        case 'users':
          this.handleUsers();
          break;

        case 'space':
          await this.handleSpace();
          break;
          
        case 'entangle':
          await this.handleEntangle(args);
          break;
          
        case 'send':
          await this.handleSend(args);
          break;
          
        case 'messages':
          this.handleMessages();
          break;
          
        case 'help':
          this.handleHelp();
          break;
          
        case 'quit':
        case 'exit':
          return await this.handleQuit();
          
        default:
          if (input.length > 0) {
            console.log(`Unknown command: ${command}. Type 'help' for available commands.`);
          }
          break;
      }
    } catch (error) {
      console.error(`❌ Command failed:`, error.message);
    }

    return false; // Continue running
  }

  /**
   * Handle status command
   */
  handleStatus() {
    console.log(`\n--- RNET Quantum Network Status for ${this.client.username} ---`);
    console.log(`Connected: ${this.client.isConnected ? 'Yes' : 'No'}`);
    console.log(`Space ID: ${this.client.spaceId || 'Not connected'}`);
    console.log(`Session ID: ${this.client.sessionId || 'Not connected'}`);
    
    const userStatus = this.client.userDiscovery.getUserStatusSummary();
    console.log(`Discovered Users: ${userStatus.discovered}`);
    console.log(`Entangled Users: ${userStatus.entangled}`);
    
    if (userStatus.users.length > 0) {
      console.log(`\nAvailable Users:`);
      for (const user of userStatus.users) {
        const entangled = user.entangled ? '🔗' : '○';
        console.log(`  ${entangled} ${user.name} (${user.id})`);
      }
    }
    
    const messages = this.client.quantumMessaging.getMessages();
    console.log(`Messages: ${messages.length}`);
    console.log(`---\n`);
  }

  /**
   * Handle users command
   */
  handleUsers() {
    const discoveredUsers = this.client.userDiscovery.getDiscoveredUsers();
    const entangledUsers = this.client.userDiscovery.getEntangledUsers();
    
    if (discoveredUsers.size === 0) {
      console.log(`No users discovered yet. Wait a moment for telemetry updates...`);
    } else {
      console.log(`\nDiscovered Users:`);
      let index = 1;
      for (const [userId, user] of discoveredUsers) {
        const entangled = entangledUsers.has(userId) ? '🔗 Entangled' : '○ Available';
        console.log(`  ${index}. ${user.name} - ${entangled}`);
        console.log(`     ID: ${userId}`);
        console.log(`     Semantic Resonance: ${user.semanticResonance.toFixed(3)}`);
        console.log(`     Phase Coherence: ${user.phaseCoherence.toFixed(3)}`);
        if (user.entanglementStrength) {
          console.log(`     Entanglement Strength: ${user.entanglementStrength.toFixed(3)}`);
        }
        if (user.nonLocalCorrelation) {
          console.log(`     Non-local Correlation: ${user.nonLocalCorrelation.toFixed(3)}`);
        }
        index++;
      }
    }
  }

  /**
   * Handle space command
   */
  async handleSpace() {
    if (this.client.spaceId) {
      try {
        const space = await HttpClient.getSpace(this.client.spaceId);
        const snapshot = await HttpClient.getSpaceSnapshot(this.client.spaceId);
        const metrics = this.client.quantumServices.calculateMetricsFromSnapshot(snapshot);
        
        console.log(`\nSpace Information:`);
        console.log(`  Name: ${space.config?.name || 'Unknown'}`);
        console.log(`  ID: ${space.id}`);
        console.log(`  Epoch: ${space.epoch || 0}`);
        console.log(`  Version: ${space.version || 0}`);
        console.log(`  Members: ${space.members || 1}`);
        console.log(`  Prime Basis: [${space.config?.basis?.primes?.slice(0, 6).join(', ') || 'N/A'}...]`);
        console.log(`\nReal-time Metrics:`);
        console.log(`  Resonance Strength: ${metrics.resonance.toFixed(3)}`);
        console.log(`  Coherence: ${metrics.coherence.toFixed(3)}`);
        console.log(`  Entropy: ${metrics.entropy.toFixed(3)}`);
        console.log(`  Entangled Users: ${this.client.entanglementManager.getEntanglementStatus().total}`);
        
        const serviceStatus = this.client.quantumServices.getServiceStatus();
        console.log(`\nQuantum Services:`);
        console.log(`  HQE: ${serviceStatus.hqe.initialized ? '✅' : '❌'} (${serviceStatus.hqe.snapshots} snapshots)`);
        console.log(`  QCR: ${serviceStatus.qcr.initialized ? '✅' : '❌'}`);
        console.log(`  QSEM: ${serviceStatus.qsem.initialized ? '✅' : '❌'} (${serviceStatus.qsem.vectors} vectors)`);
        
        const encoderCapabilities = this.client.quantumMessaging.getEncoderCapabilities();
        console.log(`\nEncoding Capabilities:`);
        console.log(`  Simple NLC: ${encoderCapabilities.simple.maxMessageLength} chars`);
        console.log(`  Quaternionic: ${encoderCapabilities.quaternionic.maxMessageLength} chars (${encoderCapabilities.quaternionic.splitPrimeCount} split primes)`);
        
      } catch (error) {
        console.log(`❌ Failed to get space info: ${error.message}`);
      }
    } else {
      console.log(`Not connected to any space.`);
    }
  }

  /**
   * Handle entangle command
   */
  async handleEntangle(args) {
    if (args.length === 0) {
      console.log(`Usage: entangle <username_or_id>`);
      console.log(`Available users:`);
      let index = 1;
      const discoveredUsers = this.client.userDiscovery.getDiscoveredUsers();
      const entangledUsers = this.client.userDiscovery.getEntangledUsers();
      
      for (const [userId, user] of discoveredUsers) {
        if (!entangledUsers.has(userId)) {
          console.log(`  ${index}. ${user.name}`);
          index++;
        }
      }
      if (index === 1) {
        console.log(`  No available users to entangle with.`);
      }
    } else {
      const target = args.join(' ');
      const targetUser = this.client.userDiscovery.findUserByNameOrId(target);
      if (targetUser) {
        const success = await this.client.entanglementManager.entangleWithUser(targetUser.userId);
        if (!success) {
          console.log(`💡 Tip: Use 'users' command to see available users and their status.`);
        }
      } else {
        console.log(`User not found: ${target}`);
        console.log(`💡 Tip: Use 'users' command to see available users.`);
      }
    }
  }

  /**
   * Handle send command
   */
  async handleSend(args) {
    if (args.length < 2) {
      console.log(`Usage: send <username> <message>`);
    } else {
      const targetName = args[0];
      const message = args.slice(1).join(' ');
      const targetUser = this.client.userDiscovery.findUserByNameOrId(targetName);
      if (targetUser) {
        const isEntangled = this.client.entanglementManager.isEntangledWith(targetUser.userId);
        await this.client.quantumMessaging.sendQuantumMessage(
          targetUser.userId, 
          targetUser.name, 
          message, 
          isEntangled
        );
      } else {
        console.log(`User not found: ${targetName}`);
      }
    }
  }

  /**
   * Handle messages command
   */
  handleMessages() {
    const messages = this.client.quantumMessaging.getMessages();
    if (messages.length === 0) {
      console.log(`No messages yet.`);
    } else {
      console.log(`\nMessage History:`);
      messages.forEach((msg, i) => {
        const type = msg.isQuantum ? 'Quantum' : 'Classical';
        const direction = msg.direction || (msg.fromUser === this.client.username ? 'sent' : 'received');
        
        console.log(`  ${i + 1}. [${type}] ${msg.fromUser} → ${msg.toUser}: ${msg.content}`);
        const timestamp = msg.timestamp instanceof Date ? msg.timestamp : new Date(msg.timestamp);
        console.log(`     Time: ${timestamp.toLocaleTimeString()}`);
        console.log(`     Direction: ${direction}`);
        
        if (msg.isQuantum) {
          console.log(`     Method: ${msg.transmissionMethod || 'quantum_prime_basis'}`);
          console.log(`     Encoding: ${msg.encoding || 'unknown'}`);
          console.log(`     Quality: ${(msg.messageQuality * 100).toFixed(1)}%`);
          if (msg.entanglementStrength) {
            console.log(`     Entanglement: ${(msg.entanglementStrength * 100).toFixed(1)}%`);
          }
        }
      });
    }
  }

  /**
   * Handle help command
   */
  handleHelp() {
    console.log(`Commands:`);
    console.log(`  status          - Show network status`);
    console.log(`  users           - List discovered users`);
    console.log(`  entangle <user> - Entangle with user`);
    console.log(`  send <user> <message> - Send quantum message`);
    console.log(`  messages        - Show message history`);
    console.log(`  space           - Show space information`);
    console.log(`  help            - Show this help`);
    console.log(`  quit            - Exit`);
  }

  /**
   * Handle quit command
   */
  async handleQuit() {
    console.log(`👋 ${this.client.username}: Disconnecting from RNET...`);
    await this.client.disconnect();
    return true; // Exit
  }
}

module.exports = { CommandHandler };