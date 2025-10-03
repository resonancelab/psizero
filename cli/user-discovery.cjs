/**
 * User Discovery Manager for RNET Quantum Communication
 */

const { HttpClient } = require('./http-client.cjs');

class UserDiscovery {
  constructor(userId, username, spaceId, sessionId, quantumServices) {
    this.userId = userId;
    this.username = username;
    this.spaceId = spaceId;
    this.sessionId = sessionId;
    this.quantumServices = quantumServices;
    
    this.discoveredUsers = new Map();
    this.entangledUsers = new Set();
  }

  /**
   * Start telemetry monitoring for user discovery and message reception
   */
  startTelemetryMonitoring(messageProcessor) {
    console.log(`🔍 ${this.username}: Starting telemetry monitoring...`);
    
    // Circuit breaker for 404 errors
    this.consecutiveErrors = 0;
    this.maxConsecutiveErrors = 10;
    this.backoffDelay = 3000;
    this.maxBackoffDelay = 30000;
    
    const pollWithBackoff = async () => {
      // Check if monitoring was stopped
      if (!this.telemetryInterval) {
        return;
      }

      try {
        const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId);

        // Reset error count on success
        this.consecutiveErrors = 0;
        this.backoffDelay = 3000;

        // Check for quantum messages in state changes
        await messageProcessor.processQuantumMessages(snapshot);

        // Discover users from actual delta operations
        await this.discoverUsersFromDeltas();

      } catch (error) {
        this.consecutiveErrors++;
        
        if (error.message.includes('404')) {
          // Circuit breaker: stop polling after too many consecutive 404s
          if (this.consecutiveErrors >= this.maxConsecutiveErrors) {
            console.log(`   🔌 Telemetry circuit breaker activated after ${this.maxConsecutiveErrors} consecutive 404s`);
            console.log(`   💡 Space ${this.spaceId} appears to have no initial state. Creating initial delta to fix this...`);
            
            // Try to create an initial state delta to fix the 404 issue
            try {
              await this.createInitialStateDelta();
              console.log(`   ✅ Initial state created, resuming telemetry...`);
              // Reset counters and continue
              this.consecutiveErrors = 0;
              this.backoffDelay = 3000;
            } catch (deltaError) {
              console.log(`   ❌ Failed to create initial state: ${deltaError.message}`);
              this.stopTelemetryMonitoring();
              return;
            }
          } else {
            // Exponential backoff for 404s
            this.backoffDelay = Math.min(this.backoffDelay * 1.5, this.maxBackoffDelay);
            
            if (this.consecutiveErrors <= 3) {
              console.log(`   ⏳ Telemetry: Space ${this.spaceId} has no snapshots yet, waiting for initial state...`);
            } else if (this.consecutiveErrors % 5 === 0) {
              console.log(`   ⚠️  Still waiting for space state (${this.consecutiveErrors} attempts)...`);
            }
          }
        } else {
          console.error(`❌ Telemetry error:`, error.message);
          // For non-404 errors, use slower backoff to avoid spamming
          this.backoffDelay = Math.min(this.backoffDelay * 2, this.maxBackoffDelay);
        }
      }
    };
    
    // Start polling with dynamic interval and proper cleanup
    const scheduleNextPoll = () => {
      if (this.telemetryInterval) {
        this.telemetryTimeout = setTimeout(async () => {
          await pollWithBackoff();
          // Only schedule next poll if monitoring is still active
          if (this.telemetryInterval) {
            scheduleNextPoll();
          }
        }, this.backoffDelay);
      }
    };
    
    // Initial poll
    this.telemetryInterval = true;
    scheduleNextPoll();
  }

  /**
   * Create initial state delta to fix 404 issues
   */
  async createInitialStateDelta() {
    const { HttpClient } = require('./http-client.cjs');
    const crypto = require('crypto');
    
    // Create a minimal initial state delta
    const initialDelta = {
      fromVersion: 0,
      toVersion: 1,
      cv: [1],
      ops: [
        {
          op: 'set',
          path: '/state/initialized',
          value: true
        },
        {
          op: 'set',
          path: '/state/initTimestamp',
          value: new Date().toISOString()
        },
        {
          op: 'set',
          path: '/state/initBy',
          value: this.userId
        }
      ],
      timestamp: new Date().toISOString(),
      authorId: this.userId,
      sessionId: this.sessionId
    };

    await HttpClient.sendDelta(this.spaceId, initialDelta);
  }

  /**
   * Stop telemetry monitoring
   */
  stopTelemetryMonitoring() {
    if (this.telemetryInterval) {
      this.telemetryInterval = false;
      console.log(`   Telemetry monitoring stopped`);
    }
    if (this.telemetryTimeout) {
      clearTimeout(this.telemetryTimeout);
      this.telemetryTimeout = null;
      console.log(`   Telemetry timeout cleared`);
    }
  }

  /**
   * Discover users from delta operations in the space
   */
  async discoverUsersFromDeltas() {
    try {
      // Get space telemetry which includes session information
      let stats;
      try {
        stats = await HttpClient.getSpaceStats(this.spaceId);
      } catch (statsError) {
        // If stats endpoint fails, try getting snapshot as fallback
        if (statsError.message.includes('timeout') || statsError.message.includes('404')) {
          // Try to discover users from snapshot metadata
          await this.discoverUsersFromSnapshot();
          return;
        }
        throw statsError;
      }

      if (stats.current_telemetry && stats.current_telemetry.sessions) {
        for (const session of stats.current_telemetry.sessions) {
          // Skip our own session
          if (session.id === this.sessionId) continue;

          const userId = session.memberId || session.userId || `user_${session.id}`;
          const userName = session.displayName || `Peer_${session.id.substr(0, 6)}`;

          // Skip ourselves by name too (in case we have multiple sessions)
          if (userName === this.username) continue;

          // Calculate semantic resonance with this user using PRI system
          const semanticResonance = await this.quantumServices.calculateSemanticResonance(userName);

          const userData = {
            id: userId,
            name: userName,
            isOnline: true,
            isEntangled: false,
            semanticResonance,
            phaseCoherence: 0.7 + semanticResonance * 0.3,
            lastSeen: new Date(),
            sessionId: session.id,
            spaceId: this.spaceId
          };

          // Use the new addOrUpdateUser method which handles duplicates
          const existingUser = this.userExistsByName(userName);
          if (!existingUser) {
            // Only log discovery for truly new users
            this.addOrUpdateUser(userId, userData);
            console.log(`🔍 ${this.username}: Discovered quantum peer: ${userName} (semantic resonance: ${semanticResonance.toFixed(3)})`);
          } else {
            // Just update session info silently for existing users
            this.addOrUpdateUser(userId, userData);
          }
        }
      }
    } catch (error) {
      // Silent error handling to avoid spam
    }
  }

  /**
   * Fallback: Discover users from snapshot metadata
   */
  async discoverUsersFromSnapshot() {
    try {
      const snapshot = await HttpClient.getSpaceSnapshot(this.spaceId);
      
      // Check if snapshot has any user metadata
      if (snapshot && snapshot.state) {
        // Look for user information in various places
        const possibleUserSources = [
          snapshot.state.members,
          snapshot.state.sessions,
          snapshot.state.users,
          snapshot.state.participants
        ];

        for (const source of possibleUserSources) {
          if (source && Array.isArray(source)) {
            for (const userInfo of source) {
              if (userInfo && userInfo.id !== this.userId && userInfo.name !== this.username) {
                const userData = {
                  id: userInfo.id || `user_${Date.now()}`,
                  name: userInfo.name || userInfo.displayName || 'Unknown',
                  isOnline: true,
                  isEntangled: false,
                  semanticResonance: 0.8,
                  phaseCoherence: 0.85,
                  lastSeen: new Date(),
                  sessionId: userInfo.sessionId || null,
                  spaceId: this.spaceId
                };

                const existingUser = this.userExistsByName(userData.name);
                if (!existingUser) {
                  this.addOrUpdateUser(userData.id, userData);
                  console.log(`🔍 ${this.username}: Discovered quantum peer: ${userData.name} (via snapshot)`);
                }
              }
            }
          }
        }

        // Also check for any author information in state changes
        if (snapshot.state.lastAuthor && snapshot.state.lastAuthor !== this.userId) {
          const authorData = {
            id: snapshot.state.lastAuthor,
            name: `User_${snapshot.state.lastAuthor.substr(0, 6)}`,
            isOnline: true,
            isEntangled: false,
            semanticResonance: 0.75,
            phaseCoherence: 0.8,
            lastSeen: new Date(),
            sessionId: null,
            spaceId: this.spaceId
          };

          const existingUser = this.userExistsByName(authorData.name);
          if (!existingUser) {
            this.addOrUpdateUser(authorData.id, authorData);
            console.log(`🔍 ${this.username}: Discovered quantum peer: ${authorData.name} (via state author)`);
          }
        }
      }
    } catch (error) {
      // Silent fallback failure
    }
  }

  /**
   * Find user by name or ID (flexible getter)
   */
  findUserByNameOrId(search) {
    if (!search) return null;
    
    const searchLower = search.toLowerCase();
    
    // First try exact match by userId
    if (this.discoveredUsers.has(search)) {
      const user = this.discoveredUsers.get(search);
      return { userId: search, ...user };
    }
    
    // Then search by name or partial matches
    for (const [userId, user] of this.discoveredUsers) {
      if (user.name.toLowerCase() === searchLower ||
          user.name.toLowerCase().includes(searchLower) ||
          userId.toLowerCase().includes(searchLower)) {
        return { userId, ...user };
      }
    }
    
    return null;
  }

  /**
   * Check if user exists by name (prevents duplicates)
   */
  userExistsByName(userName) {
    for (const [userId, user] of this.discoveredUsers) {
      if (user.name === userName) {
        return { userId, user };
      }
    }
    return null;
  }

  /**
   * Add or update user (with duplicate prevention)
   */
  addOrUpdateUser(userId, userData) {
    // Check for existing user by name
    const existingByName = this.userExistsByName(userData.name);
    
    if (existingByName && existingByName.userId !== userId) {
      // Update existing user's session info instead of creating duplicate
      const existingUser = existingByName.user;
      existingUser.lastSeen = new Date();
      existingUser.isOnline = true;
      existingUser.sessionId = userData.sessionId;
      return existingUser;
    }
    
    // Add or update the user
    const user = this.discoveredUsers.get(userId) || {};
    const updatedUser = { ...user, ...userData };
    this.discoveredUsers.set(userId, updatedUser);
    
    return updatedUser;
  }

  /**
   * Get discovered users
   */
  getDiscoveredUsers() {
    return this.discoveredUsers;
  }

  /**
   * Get entangled users
   */
  getEntangledUsers() {
    return this.entangledUsers;
  }

  /**
   * Add entangled user (works with ID or name)
   */
  addEntangledUser(userIdOrName) {
    const userInfo = this.findUserByNameOrId(userIdOrName);
    if (userInfo) {
      this.entangledUsers.add(userInfo.userId);
      const user = this.discoveredUsers.get(userInfo.userId);
      if (user) {
        user.isEntangled = true;
      }
      return true;
    }
    return false;
  }

  /**
   * Remove entangled user (works with ID or name)
   */
  removeEntangledUser(userIdOrName) {
    const userInfo = this.findUserByNameOrId(userIdOrName);
    if (userInfo) {
      this.entangledUsers.delete(userInfo.userId);
      const user = this.discoveredUsers.get(userInfo.userId);
      if (user) {
        user.isEntangled = false;
      }
      return true;
    }
    return false;
  }

  /**
   * Check if user is entangled (works with ID or name)
   */
  isUserEntangled(userIdOrName) {
    const userInfo = this.findUserByNameOrId(userIdOrName);
    return userInfo ? this.entangledUsers.has(userInfo.userId) : false;
  }

  /**
   * Update user entanglement properties (works with ID or name)
   */
  updateUserEntanglement(userIdOrName, entanglementStrength, nonLocalCorrelation) {
    const userInfo = this.findUserByNameOrId(userIdOrName);
    if (userInfo) {
      const user = this.discoveredUsers.get(userInfo.userId);
      if (user) {
        user.entanglementStrength = entanglementStrength;
        user.nonLocalCorrelation = nonLocalCorrelation;
        return true;
      }
    }
    return false;
  }

  /**
   * Get user status summary
   */
  getUserStatusSummary() {
    return {
      discovered: this.discoveredUsers.size,
      entangled: this.entangledUsers.size,
      users: Array.from(this.discoveredUsers.values()).map(user => ({
        name: user.name,
        id: user.id.substring(0, 8) + '...',
        entangled: user.isEntangled,
        resonance: user.semanticResonance?.toFixed(3),
        coherence: user.phaseCoherence?.toFixed(3)
      }))
    };
  }
}

module.exports = { UserDiscovery };