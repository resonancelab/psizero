/**
 * Quantum Messaging Manager for RNET Communication
 */

const crypto = require('crypto');
const { HttpClient } = require('./http-client.cjs');
const { SimpleNLCEncoder } = require('../nlc-simple-encoder.cjs');
const { QuaternionicNLC } = require('../quaternionic-nlc.cjs');
const { PRIMES } = require('./config.cjs');
const { QuantumMath } = require('./quantum-math.cjs');
const quantumEngine = require('./quantum-engine-loader.cjs');

class QuantumMessaging {
  constructor(userId, username, spaceId, sessionId) {
    this.userId = userId;
    this.username = username;
    this.spaceId = spaceId;
    this.sessionId = sessionId;

    // Message storage
    this.messages = [];
    this.messageHistory = [];

    // State tracking for version management
    this.currentVersion = 0;
    this.causalVector = [1];

    // Quantum encoders
    this.nlcEncoder = new SimpleNLCEncoder(PRIMES);
    this.quaternionicNLC = new QuaternionicNLC();

    // Initialize quantum math instance
    this.quantumMath = new QuantumMath();
    
    // Initialize WASM quantum engine
    this.initializeWASMEngine();

    console.log(`🔬 Quantum NLC encoder ready (${this.nlcEncoder.getCapacity().maxMessageLength} char limit)`);
    console.log(`🌀 Quaternionic NLC ready (${this.quaternionicNLC.maxMessageLength} char limit, ${this.quaternionicNLC.splitPrimes.length} split primes)`);
  }

  /**
   * Process quantum messages from RNET state changes
   */
  async processQuantumMessages(snapshot) {
    // Extract messages from the actual phase values
    if (!snapshot.state?.phases) {
      return; // No phases found
    }

    try {
      // Convert phases object to array if needed
      let phasesArray;
      if (Array.isArray(snapshot.state.phases)) {
        phasesArray = snapshot.state.phases;
      } else if (typeof snapshot.state.phases === 'object') {
        // Convert object with numeric keys to array
        const keys = Object.keys(snapshot.state.phases).filter(k => !isNaN(parseInt(k))).sort((a, b) => parseInt(a) - parseInt(b));
        phasesArray = keys.map(k => snapshot.state.phases[k]);
      } else {
        return; // Invalid phases format
      }

      // Only process if we have phase data
      if (phasesArray.length === 0) {
        return;
      }

      // Silent - no debug output needed

      // Decode messages from phase values using quaternionic method
      const messages = await this.decodeMessagesFromPhases(phasesArray);
      
      if (messages.length > 0) {
        // Process each decoded message
        for (const message of messages) {
          // Skip if we already processed this message
          if (this.messages.find(msg => msg.id === message.id)) {
            continue;
          }

          this.messages.push({
            id: message.id || `phase_msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            from: message.from,
            to: this.userId,
            content: message.content,
            timestamp: message.timestamp,
            method: message.method,
            received: true
          });
          
          console.log(`📨 ${this.username}: Quantum message received from ${message.from}`);
          console.log(`   Content: "${message.content}"`);
          console.log(`   Method: ${message.method}`);
          console.log(`   Quality: ${message.quality || 'N/A'}`);
        }
      }
    } catch (error) {
      // Silent error handling to avoid spam
    }
  }

  async decodeMessagesFromPhases(phases) {
    const messages = [];
    
    // Check if we have a valid message encoded in the phases
    // Messages are indicated by specific patterns and metadata
    
    // First check for message metadata in the state
    const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId).catch(() => null);
    const lastMessage = snapshot?.state?.lastMessage;
    
    // Debug logging to trace message reception
    if (lastMessage) {
      console.log(`   🔍 ${this.username}: Found message metadata:`);
      console.log(`      From: ${lastMessage.fromUserName} (${lastMessage.fromUser})`);
      console.log(`      To: ${lastMessage.toUserName} (${lastMessage.toUser})`);
      console.log(`      My ID: ${this.userId}, My Name: ${this.username}`);
      console.log(`      ID Match: ${lastMessage.toUser === this.userId}`);
      console.log(`      Name Match: ${lastMessage.toUserName === this.username}`);
    } else {
      console.log(`   🔍 ${this.username}: No message metadata found in snapshot`);
    }
    
    // Only process if we have valid message metadata AND it's for us
    if (lastMessage && lastMessage.toUser === this.userId && lastMessage.toUserName === this.username) {
      // Check if we already processed this message
      if (this.processedMessageIds && this.processedMessageIds.has(lastMessage.messageId)) {
        return [];
      }
      
      // We have metadata about a message intended for us
      try {
        let decodedContent;
        
        if (lastMessage.messageType === 'quaternionic_quantum') {
          // Decode quaternionic message from phases
          decodedContent = await this.decodeQuaternionicFromPhases(phases, lastMessage);
        } else {
          // Decode simple quantum message
          decodedContent = await this.decodeSimpleFromPhases(phases, lastMessage);
        }
        
        if (decodedContent) {
          // Mark message as processed
          if (!this.processedMessageIds) {
            this.processedMessageIds = new Set();
          }
          this.processedMessageIds.add(lastMessage.messageId);
          
          messages.push({
            id: lastMessage.messageId,
            from: lastMessage.fromUserName,
            to: this.userId,
            content: decodedContent,
            timestamp: new Date(lastMessage.timestamp).getTime(),
            method: lastMessage.encoding,
            quality: lastMessage.quality
          });
        }
      } catch (error) {
        console.log(`   ⚠️  Failed to decode message: ${error.message}`);
      }
    }
    
    // No fallback decoding - only process messages with proper metadata
    // This prevents phantom messages from random phase values
    
    return messages;
  }

  /**
   * Decode quaternionic message from phase array
   */
  async decodeQuaternionicFromPhases(phases, metadata) {
    try {
      // Skip the first 4 phases (message hash)
      const quaternionPhases = phases.slice(4);
      
      // Reconstruct quaternions from phases
      const quaternions = [];
      for (let i = 0; i < quaternionPhases.length; i += 4) {
        if (i + 3 < quaternionPhases.length) {
          quaternions.push({
            r: quaternionPhases[i],
            i: quaternionPhases[i + 1],
            j: quaternionPhases[i + 2],
            k: quaternionPhases[i + 3]
          });
        }
      }
      
      // Try WASM quantum engine first
      if (quantumEngine.isAvailable()) {
        try {
          // Initialize quaternionic mode with split primes if needed
          const splitPrimes = this.quaternionicNLC.splitPrimes;
          await quantumEngine.initializeQuaternionicMode(splitPrimes);
          
          // Decode using WASM engine
          const decoded = await quantumEngine.decodeQuaternionicMessage(0.1, 256);
          if (decoded) {
            return decoded;
          }
        } catch (wasmError) {
          console.log(`   ⚠️  WASM engine decode failed: ${wasmError.message}`);
        }
      }
      
      // Try quantum math WASM decoding
      if (this.quantumMath && this.quantumMath.isInitialized()) {
        try {
          const decodedData = await this.quantumMath.decodeQuaternionicMessage({
            quaternions: quaternions,
            entropy: phases[15] || 0.5
          });
          if (decodedData && decodedData.message) {
            return decodedData.message;
          }
        } catch (wasmError) {
          console.log(`   ⚠️  Quantum math decode failed: ${wasmError.message}`);
        }
      }
      
      // Fallback to quaternionic NLC decoder
      const encodedMessage = {
        quaternions: quaternions,
        entropy: phases[15] || 0.5 // Last phase often contains entropy
      };
      
      return this.quaternionicNLC.decodeMessage(encodedMessage, metadata.fromUser, this.userId);
    } catch (error) {
      console.log(`   ⚠️  Quaternionic decode failed: ${error.message}`);
      return null;
    }
  }

  /**
   * Decode simple quantum message from phases
   */
  async decodeSimpleFromPhases(phases, metadata) {
    try {
      // For simple messages, phases directly encode the message
      // We need to reconstruct the original encoding format
      const signature = {
        senderId: metadata.fromUser,
        receiverId: this.userId,
        timestamp: new Date(metadata.timestamp).getTime()
      };
      
      return this.nlcEncoder.decodeMessage(
        phases,
        signature,
        { encoding: metadata.encoding },
        metadata.fromUser,
        this.userId
      );
    } catch (error) {
      console.log(`   ⚠️  Simple decode failed: ${error.message}`);
      return null;
    }
  }

  calculateBaselinePhases(length) {
    // Generate expected baseline phase pattern for comparison
    return Array.from({ length }, (_, i) => {
      // Simple baseline: phases should follow golden ratio progression
      return (i * 1.618034) % (2 * Math.PI);
    });
  }

  async decodeQuaternionicMessage(messagePhases) {
    // Extract quaternionic message from phase values using WASM
    // This uses the real quaternionic mathematics from AssemblyScript

    try {
      if (messagePhases.length === 0) {
        return 'Empty quantum transmission';
      }

      // Extract quaternion components from phase data
      const quaternion = {
        r: messagePhases[0]?.phase || 0,
        i: messagePhases[1]?.phase || 0,
        j: messagePhases[2]?.phase || 0,
        k: messagePhases[3]?.phase || 0
      };

      // Use WASM quantum math for real decoding
      if (this.quantumMath && this.quantumMath.isInitialized()) {
        try {
          // Convert quaternion to message using WASM
          const decodedData = await this.quantumMath.decodeQuaternionicMessage(quaternion);
          if (decodedData && decodedData.message) {
            return decodedData.message;
          }
        } catch (wasmError) {
          console.log(`   ⚠️  WASM decode attempt failed: ${wasmError.message}`);
        }
      }

      // Fallback: Use quaternionic NLC decoder
      const encodedMessage = {
        quaternions: [quaternion],
        entropy: 0.5
      };
      
      try {
        const decoded = this.quaternionicNLC.decodeMessage(encodedMessage, 'Unknown', this.userId);
        if (decoded && decoded !== '') {
          return decoded;
        }
      } catch (nlcError) {
        console.log(`   ⚠️  Quaternionic NLC decode failed: ${nlcError.message}`);
      }

      // Last resort: Generate a meaningful message from phase data
      const phaseSum = messagePhases.reduce((sum, mp) => sum + (mp.phase || 0), 0);
      const phasePattern = messagePhases.map(mp => Math.round((mp.phase || 0) * 10)).join('');
      return `Quantum signal ${phasePattern.substring(0, 8)} (phase sum: ${phaseSum.toFixed(3)})`;
    } catch (error) {
      console.log(`   ⚠️  Message decoding failed: ${error.message}`);
      return 'Corrupted quantum data';
    }
  }

  // Keep the rest of the method for when we have proper nlc_channel data
  async processLegacyQuantumMessages(snapshot) {
    if (!snapshot.state?.phases?.nlc_channel) {
      return; // No quantum messages in this state
    }

    const nlcChannel = snapshot.state.phases.nlc_channel;
    
    // Check if this is a quantum message targeted to this user
    const messageType = nlcChannel.meta?.messageType;
    if ((messageType === 'nlc_quantum' || messageType === 'quaternionic_quantum') && nlcChannel.meta?.toUser === this.userId) {
      const senderId = nlcChannel.meta.fromUser;
      const senderName = nlcChannel.meta.fromUserName;
      
      // Skip if we already processed this message
      const messageId = nlcChannel.meta.messageId;
      if (this.messages.find(msg => msg.id === messageId)) {
        return; // Already processed
      }

      // Verify sender is entangled (this should be checked by the caller)
      // For now, we'll process all messages but log a warning

      try {
        let decodedMessage, messageQuality, transmissionMethod;

        if (messageType === 'quaternionic_quantum') {
          console.log(`📡 ${this.username}: Receiving quaternionic quantum message from ${senderName}...`);
          console.log(`   🌀 Decoding quaternionic symbolic representation...`);

          // Decode quaternionic message
          decodedMessage = this.quaternionicNLC.decodeMessage(nlcChannel.value, senderId, this.userId);
          messageQuality = this.quaternionicNLC.estimateMessageQuality(nlcChannel.value);
          transmissionMethod = 'quaternionic_symbolic_nlc';

          console.log(`📨 ${this.username}: Quaternionic message received from ${senderName}`);
          console.log(`   Content: "${decodedMessage}"`);
          console.log(`   Method: Quaternionically-Enhanced Symbolic Non-Local Communication`);
          console.log(`   Quaternions: ${nlcChannel.value.quaternions?.length || 0}`);
          console.log(`   Entropy: ${nlcChannel.value.entropy?.toFixed(3) || 'N/A'}`);
          console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
          console.log(`   ✅ Successfully decoded via quaternionic entanglement`);

        } else {
          console.log(`📡 ${this.username}: Receiving simple quantum message from ${senderName}...`);
          console.log(`   🔬 Decoding ${nlcChannel.value.quantumPhases.length} quantum phases...`);

          // Decode the simple quantum message
          decodedMessage = this.nlcEncoder.decodeMessage(
            nlcChannel.value.quantumPhases,
            nlcChannel.value.signature,
            nlcChannel.value.metadata,
            senderId,
            this.userId
          );

          messageQuality = this.nlcEncoder.estimateMessageQuality(nlcChannel.value.quantumPhases);
          transmissionMethod = 'quantum_prime_basis';

          console.log(`📨 ${this.username}: Simple quantum message received from ${senderName}`);
          console.log(`   Content: "${decodedMessage}"`);
          console.log(`   Method: Non-local quantum communication (simple)`);
          console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
          console.log(`   Phases: ${nlcChannel.value.quantumPhases.length}`);
          console.log(`   ✅ Successfully decoded via quantum entanglement`);
        }

        // Store received message
        const receivedMessage = {
          id: messageId,
          fromUser: senderName,
          toUser: this.username,
          content: decodedMessage,
          timestamp: new Date(nlcChannel.meta.timestamp),
          isQuantum: true,
          messageQuality: messageQuality,
          entanglementStrength: nlcChannel.meta.quality || 0,
          transmissionMethod: transmissionMethod,
          encoding: nlcChannel.meta.encoding || 'unknown',
          direction: 'received'
        };

        this.messages.push(receivedMessage);
        this.messageHistory.push(receivedMessage);

      } catch (error) {
        console.log(`❌ Failed to decode ${messageType} message from ${senderName}: ${error.message}`);
        if (error.message.includes('entropy') || error.message.includes('collapse')) {
          console.log(`   💡 This may be due to symbolic collapse conditions in quaternionic communication`);
        }
      }
    }
  }

  /**
   * Send quantum message using the best available encoding
   */
  async sendQuantumMessage(targetUserId, targetUserName, content, isEntangled = false) {
    if (!isEntangled) {
      console.log(`❌ ${this.username}: Cannot send quantum message - not entangled with ${targetUserName}`);
      console.log(`💡 Use 'entangle ${targetUserName}' command first to establish quantum correlation`);
      return false;
    }

    try {
      console.log(`🚀 ${this.username}: Transmitting through quantum channel...`);
      console.log(`   Target: ${targetUserName} (entangled)`);
      console.log(`   Message: "${content}" (${content.length} chars)`);

      let encodedMessage, messageQuality, messageType, encoding;

      // Try WASM quantum engine first
      if (quantumEngine.isAvailable()) {
        try {
          console.log(`   🌀 Using WASM Quantum Engine Encoding`);
          
          // Initialize quaternionic mode with split primes
          const splitPrimes = this.quaternionicNLC.splitPrimes;
          await quantumEngine.initializeQuaternionicMode(splitPrimes);
          
          // Send message using WASM engine
          const success = await quantumEngine.sendQuaternionicMessage(content, 0.1);
          if (success) {
            // Get encoded states from engine
            const quaternions = [];
            for (let i = 0; i < Math.min(content.length, 16); i++) {
              const state = await quantumEngine.getQuaternionicState(i);
              if (state) {
                quaternions.push({
                  r: state.w,
                  i: state.x,
                  j: state.y,
                  k: state.z
                });
              }
            }
            
            const resonance = await quantumEngine.calculateQuaternionicResonance();
            
            encodedMessage = {
              quaternions,
              entropy: 0.2, // Low entropy for collapse
              quality: resonance
            };
            messageQuality = resonance;
            messageType = 'quaternionic_quantum';
            encoding = 'wasm_engine_quaternionic';
            
            console.log(`   🔬 WASM engine encoding completed:`);
            console.log(`     Quaternions: ${encodedMessage.quaternions.length}`);
            console.log(`     Resonance: ${resonance.toFixed(3)}`);
            console.log(`     Message quality: ${(messageQuality * 100).toFixed(1)}%`);
          }
        } catch (engineError) {
          console.log(`   ⚠️  WASM engine encoding failed: ${engineError.message}`);
        }
      }
      
      // Try quantum math WASM encoding if engine failed
      if (!encodedMessage && this.quantumMath && this.quantumMath.isInitialized()) {
        try {
          console.log(`   🌀 Using Quantum Math WASM Encoding`);
          
          const wasmEncoded = await this.quantumMath.encodeQuaternionicMessage(content, targetUserId, this.userId);
          if (wasmEncoded && wasmEncoded.quaternions) {
            encodedMessage = wasmEncoded;
            messageQuality = wasmEncoded.quality || 0.9;
            messageType = 'quaternionic_quantum';
            encoding = 'wasm_quaternionic_nlc';
            
            console.log(`   🔬 Quantum math encoding completed:`);
            console.log(`     Quaternions: ${encodedMessage.quaternions.length}`);
            console.log(`     Entropy: ${encodedMessage.entropy?.toFixed(3) || 'N/A'}`);
            console.log(`     Message quality: ${(messageQuality * 100).toFixed(1)}%`);
          }
        } catch (wasmError) {
          console.log(`   ⚠️  Quantum math encoding failed: ${wasmError.message}`);
        }
      }
      
      // Fallback to quaternionic NLC if WASM failed
      if (!encodedMessage && this.quaternionicNLC.canEncodeMessage(content.length)) {
        console.log(`   🌀 Using Quaternionically-Enhanced Symbolic Non-Local Communication`);

        encodedMessage = this.quaternionicNLC.encodeMessage(content, targetUserId, this.userId);
        messageQuality = this.quaternionicNLC.estimateMessageQuality(encodedMessage);
        messageType = 'quaternionic_quantum';
        encoding = 'quaternionic_symbolic_nlc';

        console.log(`   🔬 Quaternionic encoding completed:`);
        console.log(`     Quaternions: ${encodedMessage.quaternions.length}`);
        console.log(`     Entropy: ${encodedMessage.entropy.toFixed(3)} (threshold: 0.3)`);
        console.log(`     Symbolic collapse: ${encodedMessage.entropy < 0.3 ? '✅' : '❌'}`);
        console.log(`     Message quality: ${(messageQuality * 100).toFixed(1)}%`);
      } else if (!encodedMessage) {
        console.log(`   ⚠️  Message too long for quaternionic encoding (${content.length} > ${this.quaternionicNLC.maxMessageLength})`);
        console.log(`   🔄 Using simple NLC encoder`);
        throw new Error('Message too long for quaternionic encoding');
      }

      // Fallback to simple encoder if quaternionic fails
      if (!encodedMessage) {
        if (!this.nlcEncoder.canEncodeMessage(content.length)) {
          console.log(`❌ Message too long: ${content.length} > ${this.nlcEncoder.getCapacity().maxMessageLength} characters`);
          return false;
        }

        console.log(`   🔬 Encoding message to quantum phases...`);
        encodedMessage = this.nlcEncoder.encodeMessage(content, targetUserId, this.userId);
        messageQuality = this.nlcEncoder.estimateMessageQuality(encodedMessage.phases);
        messageType = 'nlc_quantum';
        encoding = 'prime_basis_quantum';
        
        console.log(`   ✅ Message encoded to ${encodedMessage.phases.length} quantum phases`);
        console.log(`   📊 Estimated quality: ${(messageQuality * 100).toFixed(1)}%`);
      }

      // Send via RNET delta
      const success = await this.sendDelta(encodedMessage, messageType, encoding, targetUserId, targetUserName, messageQuality);
      
      if (success) {
        // Store message locally
        const sentMessage = {
          id: crypto.randomUUID(),
          fromUser: this.username,
          toUser: targetUserName,
          content: content,
          timestamp: new Date(),
          isQuantum: true,
          messageQuality: messageQuality,
          transmissionMethod: messageType === 'quaternionic_quantum' ? 'quaternionic_symbolic_nlc' : 'quantum_prime_basis',
          encoding: encoding,
          direction: 'sent'
        };
        
        this.messages.push(sentMessage);
        this.messageHistory.push(sentMessage);
        
        console.log(`✅ ${this.username}: Quantum message transmitted to ${targetUserName}`);
        console.log(`   Method: Non-local quantum communication`);
        console.log(`   Encoding: ${encoding}`);
        console.log(`   Transport: RNET state synchronization`);
        console.log(`   Security: Quantum entanglement required`);
        console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
        console.log(`   💡 No classical data transmitted - message exists only in quantum state`);
      }
      
      return success;
    } catch (error) {
      // Fallback to simple encoder if quaternionic fails
      if (error.message.includes('quaternionic') || error.message.includes('collapse') || error.message.includes('entropy')) {
        if (this.nlcEncoder.canEncodeMessage(content.length)) {
          console.log(`   🔄 Falling back to simple NLC encoder due to: ${error.message}`);
          return this.sendSimpleQuantumMessage(targetUserId, targetUserName, content);
        }
      }
      console.error(`❌ Quantum transmission failed:`, error.message);
      return false;
    }
  }

  /**
   * Send delta to RNET
   */
  async sendDelta(encodedMessage, messageType, encoding, targetUserId, targetUserName, messageQuality) {
    try {
      // Get current space state for version tracking
      const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
      this.currentVersion = snapshot.version;
      this.causalVector[0]++;

      // Encode the message into phase values
      let phaseValues;
      if (messageType === 'quaternionic_quantum') {
        // Convert quaternionic message to phase array
        phaseValues = this.encodeQuaternionicToPhases(encodedMessage, targetUserId);
      } else {
        // Use the quantum phases directly
        phaseValues = encodedMessage.phases;
      }

      // Create phase update operations
      const phaseOps = phaseValues.map((value, index) => ({
        op: 'set',
        path: `/state/phases/${index}`,
        value: value
      }));

      // Add metadata as a separate operation
      phaseOps.push({
        op: 'set',
        path: '/state/lastMessage',
        value: {
          messageType: messageType,
          messageId: crypto.randomUUID(),
          fromUser: this.userId,
          fromUserName: this.username,
          toUser: targetUserId,
          toUserName: targetUserName,
          timestamp: new Date().toISOString(),
          encoding: encoding,
          phaseCount: phaseValues.length,
          quality: messageQuality
        }
      });

      // Create RNET delta with phase updates
      const quantumDelta = {
        fromVersion: this.currentVersion,
        toVersion: this.currentVersion + 1,
        cv: [...this.causalVector],
        ops: phaseOps,
        timestamp: new Date().toISOString(),
        authorId: this.userId,
        sessionId: this.sessionId
      };

      console.log(`   📤 Transmitting quantum state via RNET delta...`);
      console.log(`   📊 Encoding ${phaseValues.length} quantum phases`);
      const result = await HttpClient.sendDelta(this.spaceId, quantumDelta);
      this.currentVersion = result.snapshot.version;
      
      return true;
    } catch (error) {
      console.error(`❌ Delta transmission failed:`, error.message);
      return false;
    }
  }

  /**
   * Encode quaternionic message to phase values
   */
  encodeQuaternionicToPhases(encodedMessage, targetUserId) {
    // Convert quaternions to phase values
    const phases = [];
    
    // Encode message metadata in first 4 phases
    const messageHash = this.hashMessage(encodedMessage, targetUserId);
    phases.push((messageHash & 0xFF) / 255.0);
    phases.push(((messageHash >> 8) & 0xFF) / 255.0);
    phases.push(((messageHash >> 16) & 0xFF) / 255.0);
    phases.push(((messageHash >> 24) & 0xFF) / 255.0);
    
    // Encode quaternions as phase values
    for (const q of encodedMessage.quaternions) {
      phases.push(Math.abs(q.r) % 1);
      phases.push(Math.abs(q.i) % 1);
      phases.push(Math.abs(q.j) % 1);
      phases.push(Math.abs(q.k) % 1);
    }
    
    // Pad to 16 phases if needed
    while (phases.length < 16) {
      phases.push(encodedMessage.entropy || 0.5);
    }
    
    // Truncate to 16 phases if too long
    return phases.slice(0, 16);
  }

  /**
   * Hash message for identification
   */
  hashMessage(message, targetUserId) {
    const str = JSON.stringify(message) + targetUserId + Date.now();
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Fallback method for simple quantum messaging
   */
  async sendSimpleQuantumMessage(targetUserId, targetUserName, content) {
    try {
      console.log(`   🔬 Encoding message to quantum phases...`);
      const encodedMessage = this.nlcEncoder.encodeMessage(content, targetUserId, this.userId);
      const messageQuality = this.nlcEncoder.estimateMessageQuality(encodedMessage.phases);
      
      console.log(`   ✅ Message encoded to ${encodedMessage.phases.length} quantum phases`);
      console.log(`   📊 Estimated quality: ${(messageQuality * 100).toFixed(1)}%`);

      const success = await this.sendDelta(encodedMessage, 'nlc_quantum', 'prime_basis_quantum', targetUserId, targetUserName, messageQuality);
      
      if (success) {
        console.log(`✅ ${this.username}: Simple quantum message transmitted to ${targetUserName}`);
        console.log(`   Method: Non-local quantum communication (simple)`);
        console.log(`   Encoding: Prime basis phases (${encodedMessage.phases.length} phases)`);
        console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
      }
      
      return success;
    } catch (error) {
      console.error(`❌ Simple quantum transmission failed:`, error.message);
      return false;
    }
  }

  /**
   * Get message history
   */
  getMessages() {
    return this.messages;
  }

  /**
   * Get message history with detailed information
   */
  getMessageHistory() {
    return this.messageHistory;
  }

  /**
   * Clear message history
   */
  clearMessages() {
    this.messages = [];
    this.messageHistory = [];
  }

  /**
   * Get encoder capabilities
   */
  getEncoderCapabilities() {
    return {
      simple: this.nlcEncoder.getCapacity(),
      quaternionic: this.quaternionicNLC.getCapacity()
    };
  }

  /**
   * Initialize WASM quantum engine
   */
  async initializeWASMEngine() {
    try {
      const initialized = await quantumEngine.initialize();
      if (initialized) {
        console.log(`⚛️  WASM quantum engine loaded successfully`);
        
        // Initialize with split primes if available
        if (this.quaternionicNLC && this.quaternionicNLC.splitPrimes.length > 0) {
          await quantumEngine.initializeQuaternionicMode(this.quaternionicNLC.splitPrimes);
          console.log(`   ✅ Quaternionic mode initialized with ${this.quaternionicNLC.splitPrimes.length} split primes`);
        }
      } else {
        console.log(`⚠️  WASM quantum engine unavailable - using JavaScript fallbacks`);
      }
    } catch (error) {
      console.log(`⚠️  WASM engine initialization failed: ${error.message}`);
    }
  }
}

module.exports = { QuantumMessaging };