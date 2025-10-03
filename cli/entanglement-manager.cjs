/**
 * Quantum Entanglement Manager for RNET Communication
 */

const { HttpClient } = require('./http-client.cjs');
const { RESONANCE_THRESHOLD } = require('./config.cjs');

class EntanglementManager {
  constructor(userId, username, spaceId, sessionId, quantumServices, userDiscovery) {
    this.userId = userId;
    this.username = username;
    this.spaceId = spaceId;
    this.sessionId = sessionId;
    this.quantumServices = quantumServices;
    this.userDiscovery = userDiscovery;
    
    // State tracking for version management
    this.currentVersion = 0;
    this.causalVector = [1];
  }

  /**
   * Entangle with another user using quantum calculations
   */
  async entangleWithUser(targetUserId) {
    const targetUser = this.userDiscovery.getDiscoveredUsers().get(targetUserId);
    if (!targetUser) {
      console.log(`❌ ${this.username}: User not found: ${targetUserId}`);
      return false;
    }

    // Check if trying to entangle with self
    if (targetUser.name === this.username || targetUserId === this.userId) {
      console.log(`❌ ${this.username}: Cannot entangle with yourself!`);
      return false;
    }

    // Check if users are in the same space
    if (targetUser.spaceId && targetUser.spaceId !== this.spaceId) {
      console.log(`❌ ${this.username}: Cannot entangle with users in different spaces!`);
      console.log(`   Your space: ${this.spaceId}`);
      console.log(`   Target space: ${targetUser.spaceId}`);
      return false;
    }

    try {
      console.log(`🔗 ${this.username}: Attempting quantum entanglement with ${targetUser.name}...`);
      
      // 1. Use QCR to analyze entanglement feasibility
      const entanglementDecision = await this.quantumServices.getQCREntanglementDecision(targetUser.name, targetUser.semanticResonance);
      console.log(`   🧠 QCR Decision: ${entanglementDecision.feasible ? 'Feasible' : 'Not feasible'} (confidence: ${entanglementDecision.confidence.toFixed(3)})`);

      if (!entanglementDecision.feasible) {
        console.log(`❌ Quantum entanglement not feasible with ${targetUser.name}`);
        return false;
      }

      // 2. Calculate entanglement strength using current space state and HQE
      let entanglementStrength = await this.calculateEntanglementStrength(targetUser);
      
      // Ensure we don't exceed physical limits
      entanglementStrength = Math.min(1.0, entanglementStrength);

      // 3. Establish entanglement if strength is sufficient
      if (entanglementStrength < RESONANCE_THRESHOLD) {
        console.log(`❌ Entanglement strength ${entanglementStrength.toFixed(3)} below threshold ${RESONANCE_THRESHOLD}`);
        return false;
      }

      // 4. Send entanglement delta through RNET
      const success = await this.sendEntanglementDelta(targetUserId, entanglementStrength, entanglementDecision.confidence);
      
      if (success) {
        // 5. Update local state
        this.userDiscovery.addEntangledUser(targetUserId);
        this.userDiscovery.updateUserEntanglement(
          targetUserId, 
          entanglementStrength, 
          entanglementStrength * entanglementDecision.confidence
        );
        
        console.log(`✅ ${this.username}: Successfully entangled with ${targetUser.name}`);
        console.log(`   Entanglement Strength: ${entanglementStrength.toFixed(3)}`);
        console.log(`   Non-local Correlation: ${(entanglementStrength * entanglementDecision.confidence).toFixed(3)}`);
        console.log(`   QCR Confidence: ${entanglementDecision.confidence.toFixed(3)}`);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`❌ Entanglement failed:`, error.message);
      
      // Provide helpful suggestions based on error type
      if (error.message.includes('version conflict')) {
        console.log(`   💡 This might be due to rapid state changes. Try again in a moment.`);
      } else if (error.message.includes('404')) {
        console.log(`   💡 The space or user might not exist anymore.`);
      } else if (error.message.includes('timeout')) {
        console.log(`   💡 The operation timed out. Check your connection and try again.`);
      }
      
      return false;
    }
  }

  /**
   * Calculate entanglement strength using multiple quantum metrics
   */
  async calculateEntanglementStrength(targetUser) {
    let entanglementStrength = targetUser.semanticResonance;
    
    // Apply quantum coherence amplification
    const coherenceAmplifier = 1.0 + (targetUser.phaseCoherence - 0.5) * 0.6;
    entanglementStrength *= coherenceAmplifier;
    
    // Get current space state for HQE calculations
    try {
      const currentSnapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
      const currentPhases = currentSnapshot.state.phases || [];
      
      // Use current space state as initial conditions for entanglement calculation
      const initialAmplitudes = currentPhases.length >= 2 ?
        currentPhases.slice(0, 2) :
        [targetUser.phaseCoherence, 1.0 - targetUser.phaseCoherence];
      
      // Calculate HQE-based entanglement strength
      const hqeStrength = await this.quantumServices.calculateHQEEntanglementStrength(
        targetUser, 
        initialAmplitudes, 
        currentPhases
      );
      
      // Combine semantic and HQE strength with weighted average
      entanglementStrength = (entanglementStrength * 0.6) + (hqeStrength * 0.4);
      
      // Factor in current space resonance with boost
      if (currentSnapshot.state.resonanceStrength) {
        const spaceBoost = Math.max(0.1, currentSnapshot.state.resonanceStrength);
        entanglementStrength = Math.max(entanglementStrength, entanglementStrength + spaceBoost);
      }
      
      console.log(`   🔬 HQE Entanglement Strength: ${entanglementStrength.toFixed(3)} (amplified & space-adjusted)`);
    } catch (hqeError) {
      console.log(`   ⚠️  HQE calculation failed, using amplified semantic: ${hqeError.message}`);
    }
    
    // Final quantum entanglement boost - simulate quantum tunneling effect
    if (entanglementStrength >= 0.6) {
      const tunnelingBoost = 0.15; // Quantum tunneling allows crossing energy barriers
      entanglementStrength += tunnelingBoost;
      console.log(`   ⚡ Applied quantum tunneling boost: +${tunnelingBoost}`);
    }
    
    return entanglementStrength;
  }

  /**
   * Send entanglement delta to RNET with retry logic
   */
  async sendEntanglementDelta(targetUserId, entanglementStrength, qcrConfidence) {
    // Get current space state for accurate version tracking
    console.log(`   🔍 Getting current snapshot for version tracking...`);
    const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
    console.log(`   📊 Current snapshot version: ${snapshot.version}, epoch: ${snapshot.epoch}`);
    console.log(`   🔢 Local version before update: ${this.currentVersion}, causal vector: [${this.causalVector.join(', ')}]`);
    
    // Handle causal vector from snapshot
    let snapshotCV = snapshot.state?.causalVector || snapshot.state?.CausalVector;
    if (!snapshotCV || snapshotCV.length === 0) {
      console.log(`   ⚠️  No causal vector in snapshot, using version-based initialization`);
      snapshotCV = [snapshot.version];
    }
    console.log(`   📊 Snapshot causal vector: [${snapshotCV.join(', ')}]`);

    this.currentVersion = snapshot.version;
    // Sync causal vector with snapshot but DON'T increment yet
    this.causalVector = [...snapshotCV];

    console.log(`   🔄 Synced with snapshot version: ${this.currentVersion}, causal vector: [${this.causalVector.join(', ')}]`);

    // Create delta with entanglement data in the correct format
    const delta = {
      fromVersion: this.currentVersion,
      toVersion: this.currentVersion + 1,
      cv: [this.causalVector[0] + 1],
      ops: [{
        op: 'set_phase',
        path: '/state/phases',
        value: {
          entanglementStrength: entanglementStrength,
          qcrConfidence: qcrConfidence,
          fromUser: this.userId,
          toUser: targetUserId,
          action: 'entangle',
          timestamp: new Date().toISOString()
        },
        meta: {
          fromUser: this.userId,
          toUser: targetUserId,
          action: 'entangle',
          entanglementStrength: entanglementStrength,
          qcrConfidence: qcrConfidence,
          timestamp: new Date().toISOString()
        }
      }],
      timestamp: new Date().toISOString(),
      authorId: this.userId,
      sessionId: this.sessionId
    };

    console.log(`   📤 Sending entanglement delta: fromVersion=${delta.fromVersion}, toVersion=${delta.toVersion}, cv=[${delta.cv.join(', ')}]`);

    let result;
    let retryCount = 0;
    const maxRetries = 3;
    const entanglementTimeout = 15000; // 15 second timeout for entanglement operations

    while (retryCount < maxRetries) {
      try {
        console.log(`   Attempting to send delta (attempt ${retryCount + 1})...`);
        result = await HttpClient.sendDelta(this.spaceId, delta);
        console.log(`   Delta sent successfully. Result: ${JSON.stringify(result)}`);
        // Only update local state AFTER successful delta application
        this.currentVersion = result.snapshot.version;
        this.causalVector = delta.cv;
        return true; // Success
      } catch (error) {
        if (error.message.includes('409') && retryCount < maxRetries - 1) {
          console.log(`   ⚠️  Version conflict detected (attempt ${retryCount + 1}/${maxRetries}), retrying...`);
          retryCount++;

          // Wait a bit before retrying to avoid race conditions
          await new Promise(resolve => setTimeout(resolve, 500 * (retryCount + 1)));

          // Get fresh snapshot and update delta
          const freshSnapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
          let freshCV = freshSnapshot.state?.causalVector || freshSnapshot.state?.CausalVector;
          if (!freshCV || freshCV.length === 0) {
            console.log(`   ⚠️  No causal vector in fresh snapshot, using version-based initialization`);
            freshCV = [freshSnapshot.version];
          }
          console.log(`   🔄 Fresh snapshot version: ${freshSnapshot.version}, cv: [${freshCV.join(', ')}]`);

          this.currentVersion = freshSnapshot.version;
          this.causalVector = [...freshCV];

          // Update delta with new version info
          delta.fromVersion = this.currentVersion;
          delta.toVersion = this.currentVersion + 1;
          delta.cv = [this.causalVector[0] + 1];
          delta.timestamp = new Date().toISOString();

          console.log(`   🔄 Retrying with updated delta: fromVersion=${delta.fromVersion}, toVersion=${delta.toVersion}`);
        } else {
          // Provide more helpful error messages
          if (error.message.includes('409')) {
            console.log(`   ❌ Persistent version conflict after ${maxRetries} attempts`);
            console.log(`   💡 Suggestion: Try again in a moment or restart the client`);
          }
          throw error; // Re-throw if not 409 or max retries reached
        }
      }
    }
    
    return false; // Failed after all retries
  }

  /**
   * Check if user is entangled
   */
  isEntangledWith(userId) {
    return this.userDiscovery.isUserEntangled(userId);
  }

  /**
   * Remove entanglement with user
   */
  async disentangleFromUser(userId) {
    if (!this.isEntangledWith(userId)) {
      console.log(`❌ ${this.username}: Not entangled with user ${userId}`);
      return false;
    }

    try {
      // Send disentanglement delta
      const success = await this.sendDisentanglementDelta(userId);
      
      if (success) {
        this.userDiscovery.removeEntangledUser(userId);
        console.log(`✅ ${this.username}: Successfully disentangled from user`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`❌ Disentanglement failed:`, error.message);
      return false;
    }
  }

  /**
   * Send disentanglement delta
   */
  async sendDisentanglementDelta(targetUserId) {
    const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
    this.currentVersion = snapshot.version;
    this.causalVector[0]++;

    const delta = {
      fromVersion: this.currentVersion,
      toVersion: this.currentVersion + 1,
      cv: [...this.causalVector],
      ops: [{
        op: 'remove_phase',
        path: '/state/phases/1',
        meta: {
          fromUser: this.userId,
          toUser: targetUserId,
          action: 'disentangle',
          timestamp: new Date().toISOString()
        }
      }],
      timestamp: new Date().toISOString(),
      authorId: this.userId,
      sessionId: this.sessionId
    };

    try {
      const result = await HttpClient.sendDelta(this.spaceId, delta);
      this.currentVersion = result.snapshot.version;
      return true;
    } catch (error) {
      console.error(`❌ Disentanglement delta failed:`, error.message);
      return false;
    }
  }

  /**
   * Get entanglement status
   */
  getEntanglementStatus() {
    const entangledUsers = this.userDiscovery.getEntangledUsers();
    const discoveredUsers = this.userDiscovery.getDiscoveredUsers();
    
    const status = {
      total: entangledUsers.size,
      users: []
    };
    
    for (const userId of entangledUsers) {
      const user = discoveredUsers.get(userId);
      if (user) {
        status.users.push({
          id: userId,
          name: user.name,
          strength: user.entanglementStrength?.toFixed(3) || 'N/A',
          correlation: user.nonLocalCorrelation?.toFixed(3) || 'N/A'
        });
      }
    }
    
    return status;
  }
}

module.exports = { EntanglementManager };