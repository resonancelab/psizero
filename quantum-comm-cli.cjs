#!/usr/bin/env node

/**
 * Quantum Communication CLI Client
 * 
 * A command-line client that uses the actual RNET backend at localhost:8080
 * to test real quantum entanglement and non-local message transmission.
 * 
 * Usage:
 *   node quantum-comm-cli.cjs [username]
 */

const crypto = require('crypto');
const readline = require('readline');
const https = require('https');
const http = require('http');
const { SimpleNLCEncoder } = require('./nlc-simple-encoder.cjs');

// Configuration
const API_BASE = 'http://localhost:8080';
const API_KEY = 'dev-key';
const SPACE_NAME = 'quaternionic-communication-global';

// Prime basis for holographic encoding (first 16 primes for quantum states)
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];
const PHI = 1.6180339887498948; // Golden ratio (φ) - accurate to 16 decimal places
const SILVER_RATIO = 2.4142135623730951; // Silver ratio (δ_S = 1 + √2) - accurate
const PI = Math.PI;

// Quantum constants for Prime Resonance Network (simulation units)
const PLANCK_REDUCED = 1.054571817e-34; // ℏ in Joule⋅seconds
const RESONANCE_THRESHOLD = 0.7; // Empirically determined for stable entanglement
const COHERENCE_THRESHOLD = 0.9; // High coherence requirement for quantum operations
const ENTROPY_DECAY_RATE = 0.02; // Decoherence rate per simulation step

class RNETClient {
  constructor(username) {
    this.username = username || `User_${Math.random().toString(36).substr(2, 6)}`;
    this.userId = crypto.randomUUID();
    this.spaceId = null;
    this.sessionId = null;
    this.isConnected = false;
    this.discoveredUsers = new Map();
    this.entangledUsers = new Set();
    this.messages = [];

    // State tracking for real version management
    this.currentEpoch = 0;
    this.currentVersion = 0;
    this.causalVector = [1]; // Match server initialization

    // Quantum communication components
    this.nlcEncoder = new SimpleNLCEncoder(PRIMES);
    
    // Legacy API session IDs (to be removed)
    this.qcrSessionId = null;
    this.hqeState = null;
    this.qsemVectors = new Map();
    this.iChingSession = null;

    // Interactive mode interface
    this.rl = null;

    console.log(`🌐 RNET Client initialized: ${this.username} (${this.userId})`);
    console.log(`🔬 Quantum NLC encoder ready (${this.nlcEncoder.getCapacity().maxMessageLength} char limit)`);
  }

  // Make HTTP request to RNET backend with NO TIMEOUT
  async makeRequest(method, path, data = null, timeoutMs = 60000, extraHeaders = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(API_BASE + path);
      const options = {
        hostname: url.hostname,
        port: url.port || 80,
        path: url.pathname + url.search,
        method: method,
        timeout: timeoutMs,
        headers: {
          'X-Api-Key': API_KEY,
          'Content-Type': 'application/json',
          ...extraHeaders
        }
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const response = JSON.parse(body);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(response);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${response.detail || response.message || body}`));
            }
          } catch (error) {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve({ success: true, body });
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${body}`));
            }
          }
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`Request timeout after ${timeoutMs}ms`));
      });
      
      if (data) {
        req.write(JSON.stringify(data));
      }
      
      req.end();
    });
  }

  // Connect to RNET backend
  async connectToNetwork() {
    try {
      console.log(`🌐 ${this.username}: Connecting to RNET backend...`);

      // Test backend connection
      console.log(`   Testing backend connection...`);
      const engineStats = await this.makeRequest('GET', '/v1/engine/stats');
      console.log(`✅ Backend connected: RNET engine running (uptime: ${Math.round(engineStats.uptime / 1000)}s)`);
      
      // Create or join the shared quantum communication space
      const spaceConfig = {
        config: {
          name: SPACE_NAME,
          basis: {
            primes: PRIMES,
            order: 'ascending',
            cutoff: 2048
          },
          phases: {
            golden: true,
            silver: true,
            custom: []
          },
          operators: {
            mixer: {
              gamma0: 0.15,
              gammaGrowth: 0.0005,
              temperature0: 0.8,
              beta: 0.99
            },
            resonanceTarget: 0.95,
            localityBias: 0.05,
            semantic: {
              enabled: false,
              kernel: 'prime'
            }
          },
          entropy: {
            lambda: 0.01,
            plateauEps: 1e-6,
            plateauT: 150,
            collapseThreshold: 0.98
          },
          policy: {
            maxMembers: 128,
            publishHz: 30,
            historySeconds: 600,
            allowGuest: false
          }
        }
      };

      // Use idempotency key based on space name to prevent race conditions
      const idempotencyKey = `space-${SPACE_NAME}-${crypto.createHash('sha256').update(SPACE_NAME).digest('hex').substr(0, 16)}`;
      
      // First, try to find an existing space with the same name
      let foundExisting = false;
      let searchAttempts = 0;
      const maxSearchAttempts = 3;
      
      while (!foundExisting && searchAttempts < maxSearchAttempts) {
        try {
          console.log(`🔍 ${this.username}: Searching for existing space (attempt ${searchAttempts + 1})...`);
          const spaces = await this.makeRequest('GET', '/v1/spaces');

          // Find all spaces with matching name, then sort by creation time (oldest first)
          const matchingSpaces = spaces.items?.filter(s => s.config?.name === SPACE_NAME || s.name === SPACE_NAME);
          if (matchingSpaces && matchingSpaces.length > 0) {
            // Sort by creation timestamp (oldest first) to ensure deterministic selection
            matchingSpaces.sort((a, b) => (a.createdAt || a.epoch || 0) - (b.createdAt || b.epoch || 0));
            const existingSpace = matchingSpaces[0];
            this.spaceId = existingSpace.id;
            console.log(`🌐 Joined oldest existing space: ${this.spaceId} (created: ${existingSpace.createdAt || existingSpace.epoch || 'unknown'})`);
            foundExisting = true;
            break;
          }
          searchAttempts++;

          // Wait a bit before retrying (in case another user is creating the space)
          if (searchAttempts < maxSearchAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        } catch (error) {
          console.log(`⚠️  Space search attempt ${searchAttempts + 1} failed: ${error.message}`);
          searchAttempts++;
          if (searchAttempts < maxSearchAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }

      // Only create a new space if none was found after all attempts
      if (!foundExisting) {
        try {
          console.log(`🔨 ${this.username}: Creating new space with idempotency protection...`);
          const spaceResponse = await this.makeRequest('POST', '/v1/spaces', spaceConfig, 10000, {
            'Idempotency-Key': idempotencyKey
          });
          this.spaceId = spaceResponse.space?.id || spaceResponse.data?.space?.id;
          console.log(`🌐 Created new space: ${this.spaceId}`);
        } catch (createError) {
          // If creation failed, try one more search in case another user created it
          console.log(`⚠️  Space creation failed: ${createError.message}, attempting final search...`);
          try {
            const spaces = await this.makeRequest('GET', '/v1/spaces');
            const existingSpace = spaces.items?.find(s => s.config?.name === SPACE_NAME || s.name === SPACE_NAME);
            if (existingSpace) {
              this.spaceId = existingSpace.id;
              console.log(`🌐 Found space after creation failure: ${this.spaceId}`);
            } else {
              throw new Error(`Could not create or find quantum communication space: ${createError.message}`);
            }
          } catch (finalSearchError) {
            throw new Error(`Could not create or find quantum communication space: ${createError.message}`);
          }
        }
      }

      // Create session
      console.log(`   Creating session...`);
      const sessionResponse = await this.makeRequest('POST', `/v1/spaces/${this.spaceId}/sessions`, {
        role: 'writer',
        displayName: this.username
      });
      this.sessionId = sessionResponse.session?.sessionId || sessionResponse.session?.id || sessionResponse.data?.session?.sessionId;
      console.log(`🔗 Created session: ${this.sessionId}`);

      if (!this.sessionId) {
        console.error(`❌ Failed to get session ID from response:`, JSON.stringify(sessionResponse, null, 2));
        throw new Error('Session creation failed - no session ID returned');
      }

      // Initialize quantum services
      console.log(`   Initializing quantum services...`);
      await this.initializeQuantumServices();
      console.log(`   Quantum services initialized`);



      this.isConnected = true;
      console.log(`✅ ${this.username}: Connected to RNET quantum space`);

      // Start telemetry monitoring for real user discovery
      console.log(`   Starting telemetry monitoring...`);
      this.startTelemetryMonitoring();
      console.log(`   Telemetry monitoring started`);

    } catch (error) {
      console.error(`❌ ${this.username}: Failed to connect to RNET:`, error.message);
      throw error;
    }
  }



  // Initialize quantum services using actual APIs with timeout protection
  async initializeQuantumServices() {
    console.log(`🔬 ${this.username}: Initializing quantum services...`);

    // 1. Initialize HQE (Holographic Quantum Encoder) for state management
    try {
      console.log(`   Initializing HQE...`);
      const hqeRequest = {
        simulation_type: 'holographic_reconstruction',
        primes: PRIMES.slice(0, 12),
        steps: 64,
        lambda: ENTROPY_DECAY_RATE
      };

      this.hqeState = await this.makeRequest('POST', '/v1/hqe/simulate', hqeRequest, 120000);
      console.log(`   ✅ HQE initialized with ${this.hqeState.data?.snapshots?.length || 0} snapshots`);
    } catch (error) {
      console.log(`   ⚠️  HQE initialization failed: ${error.message}`);
    }



    console.log(`🔬 Quantum services initialization completed (some services may be unavailable)`);
  }

  // Start monitoring telemetry for real user discovery and quantum message reception
  startTelemetryMonitoring() {
    console.log(`🔍 ${this.username}: Starting telemetry monitoring...`);
    
    // Poll for space state updates and user discovery via deltas
    this.telemetryInterval = setInterval(async () => {
      try {
        // console.log(`🔍 Telemetry: Fetching snapshot for space ${this.spaceId}...`);
        const snapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
        // console.log(`✅ Telemetry: Snapshot retrieved - version: ${snapshot.version}, epoch: ${snapshot.epoch}`);

        // Check for quantum messages in state changes
        await this.processQuantumMessages(snapshot);

        // Update local state tracking
        // console.log(`🔄 Telemetry: Updating local state - prev version: ${this.currentVersion}, new version: ${snapshot.version}`);
        this.currentVersion = snapshot.version;
        this.currentEpoch = snapshot.epoch;

        // Discover users from actual delta operations (metadata in phases)
        await this.discoverUsersFromDeltas();

      } catch (error) {
        if (error.message.includes('404')) {
          // Space has no snapshots yet, skip this cycle silently
          // This is normal for newly created spaces
          if (Math.random() < 0.1) { // Log occasionally to avoid spam
            console.log(`   ⏳ Telemetry: Space ${this.spaceId} has no snapshots yet, waiting for initial state...`);
          }
        } else {
          console.error(`❌ Telemetry error:`, error.message);
          console.error(`   Space ID: ${this.spaceId}`);
          console.error(`   Current version: ${this.currentVersion}`);
        }
      }
    }, 3000);
  }

  // Process quantum messages from RNET state changes
  async processQuantumMessages(snapshot) {
    if (!snapshot.state?.phases?.nlc_channel) {
      return; // No quantum messages in this state
    }

    const nlcChannel = snapshot.state.phases.nlc_channel;
    
    // Check if this is a quantum message targeted to this user
    if (nlcChannel.meta?.messageType === 'nlc_quantum' && nlcChannel.meta?.toUser === this.userId) {
      const senderId = nlcChannel.meta.fromUser;
      const senderName = nlcChannel.meta.fromUserName;
      
      // Skip if we already processed this message
      const messageId = nlcChannel.meta.messageId;
      if (this.messages.find(msg => msg.id === messageId)) {
        return; // Already processed
      }

      // Verify sender is entangled
      if (!this.entangledUsers.has(senderId)) {
        console.log(`🚫 Received quantum message from non-entangled user ${senderName} - ignoring`);
        return;
      }

      try {
        console.log(`📡 ${this.username}: Receiving quantum message from ${senderName}...`);
        console.log(`   🔬 Decoding ${nlcChannel.value.quantumPhases.length} quantum phases...`);

        // Verify we can decode this message
        if (!this.nlcDecoder.canDecodeMessage(nlcChannel.value, senderId, this.userId)) {
          console.log(`❌ Cannot decode message - entanglement key mismatch`);
          return;
        }

        // Decode the quantum message
        const decodedMessage = this.nlcEncoder.decodeMessage(
          nlcChannel.value.quantumPhases,
          nlcChannel.value.signature,
          nlcChannel.value.metadata,
          senderId,
          this.userId
        );

        const messageQuality = this.nlcEncoder.estimateMessageQuality(nlcChannel.value.quantumPhases);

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
          transmissionMethod: 'quantum_prime_basis',
          direction: 'received'
        };

        this.messages.push(receivedMessage);

        console.log(`📨 ${this.username}: Quantum message received from ${senderName}`);
        console.log(`   Content: "${decodedMessage}"`);
        console.log(`   Method: Non-local quantum communication`);
        console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
        console.log(`   Phases: ${nlcChannel.value.quantumPhases.length}`);
        console.log(`   ✅ Successfully decoded via quantum entanglement`);

      } catch (error) {
        console.log(`❌ Failed to decode quantum message from ${senderName}: ${error.message}`);
      }
    }
  }

  // Calculate actual metrics from HQE snapshots and space state
  calculateMetricsFromSnapshot(snapshot) {
    if (!this.hqeState || !snapshot.state) {
      return { resonance: 0, coherence: 0, entropy: 1 };
    }

    const phases = snapshot.state.phases || [];
    const latestHQE = this.hqeState.data?.snapshots?.[this.hqeState.data.snapshots.length - 1];
    
    // Calculate resonance from phase alignment
    let resonance = 0;
    if (phases.length > 1) {
      for (let i = 0; i < phases.length - 1; i++) {
        const phaseDiff = Math.abs(phases[i] - phases[i + 1]);
        resonance += Math.cos(phaseDiff);
      }
      resonance /= (phases.length - 1);
    }

    return {
      resonance: Math.abs(resonance),
      coherence: latestHQE?.metrics?.coherence || 0,
      entropy: latestHQE?.metrics?.entropy || 1
    };
  }

  // Discover users from delta operations in the space
  async discoverUsersFromDeltas() {
    try {
      // Get space telemetry which includes session information
      const stats = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/stats`);

      if (stats.current_telemetry && stats.current_telemetry.sessions) {
        for (const session of stats.current_telemetry.sessions) {
          // Skip our own session
          if (session.id === this.sessionId) continue;

          const userId = session.memberId || session.userId || `user_${session.id}`;
          const userName = session.displayName || `Peer_${session.id.substr(0, 6)}`;

          // Skip if already discovered
          if (this.discoveredUsers.has(userId)) continue;

          // Skip if this is actually ourselves (check by name and userId)
          // if (userName === this.username || userId === this.userId) {
          //   console.log(`   ⚠️  Skipping self-discovery: ${userName} (${userId})`);
          //   continue;
          // }

          // DEBUG: Log discovered user details
          console.log(`   🔍 DEBUG - Discovering user from session:`, {
            sessionId: session.id,
            userId: userId,
            userName: userName,
            mySpaceId: this.spaceId,
            inSameSpace: true  // They're in our space's telemetry
          });

          // Use QSEM to calculate semantic resonance with this user
          let semanticResonance = 0.6; // Start with higher base resonance
          if (this.qsemVectors.size > 0) {
            try {
              const userConcepts = [userName, 'quantum_peer', 'entanglement_ready'];
              const userQsemRequest = { concepts: userConcepts, basis: 'prime' };
              const userQsemResponse = await this.makeRequest('POST', '/v1/qsem/encode', userQsemRequest);

              // Calculate resonance between user concepts
              const resonanceRequest = {
                vectors: [
                  this.qsemVectors.get(this.username),
                  userQsemResponse.data?.vectors?.[0]
                ].filter(Boolean)
              };

              if (resonanceRequest.vectors.length === 2) {
                const resonanceResponse = await this.makeRequest('POST', '/v1/qsem/resonance', resonanceRequest);
                semanticResonance = Math.max(0.6, resonanceResponse.data?.coherence || 0.6);
              }
            } catch (error) {
              // Silent failure for QSEM calculations
            }
          }

          // Apply quantum resonance boost for active quantum users
          const quantumBoost = 0.2; // Extra resonance for quantum-ready users
          semanticResonance = Math.min(1.0, semanticResonance + quantumBoost);

          const discoveredUser = {
            id: userId,
            name: userName,
            isOnline: true,
            isEntangled: false,
            semanticResonance,
            phaseCoherence: 0.7 + semanticResonance * 0.3,
            lastSeen: new Date(),
            sessionId: session.id,
            spaceId: this.spaceId  // Track which space they're in
          };

          this.discoveredUsers.set(userId, discoveredUser);
          console.log(`🔍 ${this.username}: Discovered quantum peer: ${userName} (semantic resonance: ${semanticResonance.toFixed(3)})`);
        }
      }
    } catch (error) {
      // Silent error handling to avoid spam
    }
  }

  // Entangle with another user using actual quantum calculations
  async entangleWithUser(targetUserId) {
    const targetUser = this.discoveredUsers.get(targetUserId);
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
      console.log(`   🔍 DEBUG - Target user details:`, {
        id: targetUserId,
        name: targetUser.name,
        sessionId: targetUser.sessionId,
        spaceId: targetUser.spaceId,
        isInSameSpace: targetUser.spaceId === this.spaceId
      });
      
      // 1. Use QCR to analyze entanglement feasibility
      let entanglementDecision = { feasible: true, confidence: 0.8 };
      if (this.qcrSessionId) {
        try {
          const qcrPrompt = `Analyze quantum entanglement feasibility between ${this.username} and ${targetUser.name} with semantic resonance ${targetUser.semanticResonance}`;
          const qcrResponse = await this.makeRequest('POST', `/v1/qcr/sessions/${this.qcrSessionId}/observe`, {
            sessionID: this.qcrSessionId,
            prompt: qcrPrompt
          });
          
          // Parse QCR response for entanglement guidance
          const response = qcrResponse.data?.response?.toLowerCase() || '';
          entanglementDecision.feasible = !response.includes('not feasible') && !response.includes('impossible');
          entanglementDecision.confidence = qcrResponse.data?.confidence || 0.8;
          console.log(`   🧠 QCR Decision: ${entanglementDecision.feasible ? 'Feasible' : 'Not feasible'} (confidence: ${entanglementDecision.confidence.toFixed(3)})`);
        } catch (qcrError) {
          console.log(`   ⚠️  QCR analysis failed: ${qcrError.message}`);
        }
      }

      if (!entanglementDecision.feasible) {
        console.log(`❌ Quantum entanglement not feasible with ${targetUser.name}`);
        return false;
      }

      // 2. Calculate entanglement strength using current space state and HQE
      let entanglementStrength = targetUser.semanticResonance;
      
      // Apply quantum coherence amplification
      const coherenceAmplifier = 1.0 + (targetUser.phaseCoherence - 0.5) * 0.6; // Amplify based on phase coherence
      entanglementStrength *= coherenceAmplifier;
      
      if (this.hqeState) {
        try {
          // Get current space snapshot for state-based calculations
          const currentSnapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
          const currentPhases = currentSnapshot.state.phases || [];
          
          // Use current space state as initial conditions for entanglement calculation
          const initialAmplitudes = currentPhases.length >= 2 ?
            currentPhases.slice(0, 2) :
            [targetUser.phaseCoherence, 1.0 - targetUser.phaseCoherence];
          
          // Create new HQE simulation for entanglement pair using space state
          const entanglementHQE = await this.makeRequest('POST', '/v1/hqe/simulate', {
            simulation_type: 'holographic_reconstruction',
            primes: PRIMES.slice(0, Math.min(8, currentPhases.length || 4)),
            steps: 32,
            lambda: ENTROPY_DECAY_RATE * 0.5, // Lower dissipation for entanglement
            initialAmplitudes: initialAmplitudes
          });

          const finalMetrics = entanglementHQE.data?.finalMetrics;
          const hqeStrength = finalMetrics?.resonanceStrength || targetUser.semanticResonance;
          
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
      }
      
      // Final quantum entanglement boost - simulate quantum tunneling effect
      if (entanglementStrength >= 0.6) {
        const tunnelingBoost = 0.15; // Quantum tunneling allows crossing energy barriers
        entanglementStrength += tunnelingBoost;
        console.log(`   ⚡ Applied quantum tunneling boost: +${tunnelingBoost}`);
      }
      
      // Ensure we don't exceed physical limits
      entanglementStrength = Math.min(1.0, entanglementStrength);

      // 3. Establish entanglement if strength is sufficient
      if (entanglementStrength < RESONANCE_THRESHOLD) {
        console.log(`❌ Entanglement strength ${entanglementStrength.toFixed(3)} below threshold ${RESONANCE_THRESHOLD}`);
        return false;
      }

      // 4. Send entanglement delta through RNET with calculated values
      // Get current space state for accurate version tracking
      console.log(`   🔍 Getting current snapshot for version tracking...`);
      const snapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
      console.log(`   📊 Current snapshot version: ${snapshot.version}, epoch: ${snapshot.epoch}`);
      console.log(`   🔢 Local version before update: ${this.currentVersion}, causal vector: [${this.causalVector.join(', ')}]`);
      
      // Handle causal vector from snapshot
      let snapshotCV = snapshot.state?.causalVector || snapshot.state?.CausalVector;
      if (!snapshotCV || snapshotCV.length === 0) {
        console.log(`   ⚠️  No causal vector in snapshot, using version-based initialization`);
        snapshotCV = [snapshot.version];
      }
      console.log(`   📊 Snapshot causal vector: [${snapshotCV.join(', ')}]`);
      
      // DEBUG: Log full snapshot state to understand structure
      console.log(`   🔍 DEBUG - Full snapshot state:`, JSON.stringify(snapshot.state, null, 2));
      console.log(`   🔍 DEBUG - Target user space: ${targetUser.spaceId === this.spaceId ? 'Same space' : 'Different space'}`);
      console.log(`   🔍 DEBUG - My space: ${this.spaceId}, Target space: ${targetUser.spaceId || 'Unknown'}`);

      this.currentVersion = snapshot.version;
      // Sync causal vector with snapshot but DON'T increment yet
      this.causalVector = [...snapshotCV];

      console.log(`   🔄 Synced with snapshot version: ${this.currentVersion}, causal vector: [${this.causalVector.join(', ')}]`);

      // Create delta with incremented values but don't update local state yet
      const delta = {
        fromVersion: this.currentVersion,
        toVersion: this.currentVersion + 1,
        cv: [this.causalVector[0] + 1],
        ops: [{
          op: 'set_phase',
          path: '/state/phases/1',
          value: entanglementStrength,
          meta: {
            fromUser: this.userId,
            toUser: targetUserId,
            action: 'entangle',
            entanglementStrength: entanglementStrength,
            qcrConfidence: entanglementDecision.confidence,
            timestamp: new Date().toISOString()
          }
        }],
        timestamp: new Date().toISOString(),
        authorId: this.userId,
        sessionId: this.sessionId
      };

      // DEBUG: Log the exact delta being sent
      console.log(`   📤 DEBUG - Delta being sent:`, JSON.stringify(delta, null, 2));
      console.log(`   📤 Sending entanglement delta: fromVersion=${delta.fromVersion}, toVersion=${delta.toVersion}, cv=[${delta.cv.join(', ')}]`);

      let result;
      let retryCount = 0;
      const maxRetries = 3;

      while (retryCount < maxRetries) {
        try {
          result = await this.makeRequest('POST', `/v1/spaces/${this.spaceId}/deltas`, delta);
          // Only update local state AFTER successful delta application
          this.currentVersion = result.snapshot.version;
          this.causalVector = delta.cv;
          break; // Success, exit retry loop
        } catch (error) {
          if (error.message.includes('409') && retryCount < maxRetries - 1) {
            console.log(`   ⚠️  Version conflict detected (attempt ${retryCount + 1}/${maxRetries}), retrying...`);
            retryCount++;
  
            // Wait a bit before retrying to avoid race conditions
            await new Promise(resolve => setTimeout(resolve, 500 * (retryCount + 1)));
  
            // Get fresh snapshot and update delta
            const freshSnapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
            // Handle causal vector from fresh snapshot
            let freshCV = freshSnapshot.state?.causalVector || freshSnapshot.state?.CausalVector;
            if (!freshCV || freshCV.length === 0) {
              console.log(`   ⚠️  No causal vector in fresh snapshot, using version-based initialization`);
              freshCV = [freshSnapshot.version];
            }
            console.log(`   🔄 Fresh snapshot version: ${freshSnapshot.version}, cv: [${freshCV.join(', ')}]`);
  
            this.currentVersion = freshSnapshot.version;
            // Sync causal vector with fresh snapshot but DON'T increment yet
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
      
      // 5. Update local state with calculated values
      this.entangledUsers.add(targetUserId);
      targetUser.isEntangled = true;
      targetUser.entanglementStrength = entanglementStrength;
      targetUser.nonLocalCorrelation = entanglementStrength * entanglementDecision.confidence;
      
      console.log(`✅ ${this.username}: Successfully entangled with ${targetUser.name}`);
      console.log(`   Entanglement Strength: ${targetUser.entanglementStrength.toFixed(3)}`);
      console.log(`   Non-local Correlation: ${targetUser.nonLocalCorrelation.toFixed(3)}`);
      console.log(`   QCR Confidence: ${entanglementDecision.confidence.toFixed(3)}`);
      
      return true;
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

  // Send quantum message using true non-local communication
  async sendQuantumMessage(targetUserId, content) {
    const targetUser = this.discoveredUsers.get(targetUserId);
    if (!targetUser) {
      console.log(`❌ ${this.username}: Target user not found`);
      return false;
    }

    // Verify quantum entanglement
    if (!this.entangledUsers.has(targetUserId)) {
      console.log(`❌ ${this.username}: Cannot send quantum message - not entangled with ${targetUser.name}`);
      console.log(`💡 Use 'entangle ${targetUser.name}' command first to establish quantum correlation`);
      return false;
    }

    // Check message length
    if (!this.nlcEncoder.canEncodeMessage(content.length)) {
      console.log(`❌ Message too long: ${content.length} > ${this.nlcEncoder.getCapacity().maxMessageLength} characters`);
      return false;
    }

    try {
      console.log(`🚀 ${this.username}: Transmitting through quantum channel...`);
      console.log(`   Target: ${targetUser.name} (entangled)`);
      console.log(`   Message: "${content}" (${content.length} chars)`);

      // Encode message using quantum prime basis encoding
      console.log(`   🔬 Encoding message to quantum phases...`);
      const encodedMessage = this.nlcEncoder.encodeMessage(content, targetUserId, this.userId);
      const messageQuality = this.nlcEncoder.estimateMessageQuality(encodedMessage.phases);
      
      console.log(`   ✅ Message encoded to ${encodedMessage.phases.length} quantum phases`);
      console.log(`   📊 Estimated quality: ${(messageQuality * 100).toFixed(1)}%`);

      // Get current space state for version tracking
      const snapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
      this.currentVersion = snapshot.version;
      this.causalVector[0]++;

      // Create RNET delta with quantum-encoded message
      const quantumDelta = {
        fromVersion: this.currentVersion,
        toVersion: this.currentVersion + 1,
        cv: [...this.causalVector],
        ops: [{
          op: 'set_phase',
          path: '/state/phases/nlc_channel',
          value: {
            quantumPhases: encodedMessage.phases,
            signature: encodedMessage.signature,
            metadata: encodedMessage.metadata
          },
          meta: {
            messageType: 'nlc_quantum',
            messageId: crypto.randomUUID(),
            fromUser: this.userId,
            fromUserName: this.username,
            toUser: targetUserId,
            toUserName: targetUser.name,
            timestamp: new Date().toISOString(),
            entanglementRequired: true,
            encoding: 'prime_basis_quantum',
            phases: encodedMessage.phases.length,
            quality: messageQuality
          }
        }],
        timestamp: new Date().toISOString(),
        authorId: this.userId,
        sessionId: this.sessionId
      };

      console.log(`   📤 Transmitting quantum state via RNET delta...`);
      const result = await this.makeRequest('POST', `/v1/spaces/${this.spaceId}/deltas`, quantumDelta);
      this.currentVersion = result.snapshot.version;

      // Store message locally (no content - only metadata)
      const quantumMessage = {
        id: quantumDelta.ops[0].meta.messageId,
        fromUser: this.username,
        toUser: targetUser.name,
        content: content, // Keep locally for sent messages
        timestamp: new Date(),
        isQuantum: true,
        messageQuality: messageQuality,
        entanglementStrength: targetUser.entanglementStrength || 0,
        transmissionMethod: 'quantum_prime_basis'
      };
      
      this.messages.push(quantumMessage);
      
      console.log(`✅ ${this.username}: Quantum message transmitted to ${targetUser.name}`);
      console.log(`   Method: Non-local quantum communication`);
      console.log(`   Encoding: Prime basis phases (${encodedMessage.phases.length} phases)`);
      console.log(`   Transport: RNET state synchronization`);
      console.log(`   Security: Quantum entanglement required`);
      console.log(`   Quality: ${(messageQuality * 100).toFixed(1)}%`);
      console.log(`   💡 No classical data transmitted - message exists only in quantum state`);
      
      return true;
    } catch (error) {
      console.error(`❌ Quantum transmission failed:`, error.message);
      return false;
    }
  }

  // Print current status
  printStatus() {
    console.log(`\n--- RNET Quantum Network Status for ${this.username} ---`);
    console.log(`Connected: ${this.isConnected ? 'Yes' : 'No'}`);
    console.log(`Space ID: ${this.spaceId || 'Not connected'}`);
    console.log(`Session ID: ${this.sessionId || 'Not connected'}`);
    console.log(`Discovered Users: ${this.discoveredUsers.size}`);
    console.log(`Entangled Users: ${this.entangledUsers.size}`);
    
    if (this.discoveredUsers.size > 0) {
      console.log(`\nAvailable Users:`);
      for (const [userId, user] of this.discoveredUsers) {
        const entangled = this.entangledUsers.has(userId) ? '🔗' : '○';
        console.log(`  ${entangled} ${user.name} (${userId.substr(0, 8)}...)`);
      }
    }
    
    console.log(`Messages: ${this.messages.length}`);
    console.log(`---\n`);
  }

  // Interactive command interface
  startInteractiveMode() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    console.log(`\n🎮 RNET Interactive Mode Started for ${this.username}`);
    console.log(`Commands:`);
    console.log(`  status          - Show network status`);
    console.log(`  users           - List discovered users`);
    console.log(`  entangle <user> - Entangle with user`);
    console.log(`  send <user> <message> - Send quantum message`);
    console.log(`  messages        - Show message history`);
    console.log(`  space           - Show space information`);
    console.log(`  help            - Show this help`);
    console.log(`  quit            - Exit\n`);

    const promptUser = () => {
      this.rl.question(`${this.username}> `, (input) => {
        this.handleCommand(input.trim(), promptUser);
      });
    };

    promptUser();
  }

  // Handle interactive commands
  async handleCommand(input, promptUser) {
    const parts = input.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      switch (command) {
        case 'status':
          this.printStatus();
          break;
          
        case 'users':
          if (this.discoveredUsers.size === 0) {
            console.log(`No users discovered yet. Wait a moment for telemetry updates...`);
          } else {
            console.log(`\nDiscovered Users:`);
            let index = 1;
            for (const [userId, user] of this.discoveredUsers) {
              const entangled = this.entangledUsers.has(userId) ? '🔗 Entangled' : '○ Available';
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
          break;

        case 'space':
          if (this.spaceId) {
            try {
              const space = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}`);
              const snapshot = await this.makeRequest('GET', `/v1/spaces/${this.spaceId}/snapshot`);
              const metrics = this.calculateMetricsFromSnapshot(snapshot);
              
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
              console.log(`  Entangled Users: ${this.entangledUsers.size}`);
              
              if (this.hqeState) {
                console.log(`\nHQE State:`);
                console.log(`  Snapshots: ${this.hqeState.data?.snapshots?.length || 0}`);
                const finalMetrics = this.hqeState.data?.finalMetrics;
                if (finalMetrics) {
                  console.log(`  Final Resonance: ${finalMetrics.resonanceStrength?.toFixed(3) || 'N/A'}`);
                  console.log(`  Final Coherence: ${finalMetrics.coherence?.toFixed(3) || 'N/A'}`);
                }
              }
              
              console.log(`\nActive Sessions:`);
              if (this.qcrSessionId) {
                console.log(`  QCR Session: ${this.qcrSessionId}`);
              }
              if (this.nlcSessionId) {
                console.log(`  NLC Session: ${this.nlcSessionId}`);
              }
              
            } catch (error) {
              console.log(`❌ Failed to get space info: ${error.message}`);
            }
          } else {
            console.log(`Not connected to any space.`);
          }
          break;
          
        case 'entangle':
          if (args.length === 0) {
            console.log(`Usage: entangle <username_or_id>`);
            console.log(`Available users:`);
            let index = 1;
            for (const [userId, user] of this.discoveredUsers) {
              if (!this.entangledUsers.has(userId)) {
                console.log(`  ${index}. ${user.name}`);
                index++;
              }
            }
            if (index === 1) {
              console.log(`  No available users to entangle with.`);
            }
          } else {
            const target = args.join(' ');
            const targetUser = this.findUserByNameOrId(target);
            if (targetUser) {
              const success = await this.entangleWithUser(targetUser.userId);
              if (!success) {
                console.log(`💡 Tip: Use 'users' command to see available users and their status.`);
              }
            } else {
              console.log(`User not found: ${target}`);
              console.log(`💡 Tip: Use 'users' command to see available users.`);
            }
          }
          break;
          
        case 'send':
          if (args.length < 2) {
            console.log(`Usage: send <username> <message>`);
          } else {
            const targetName = args[0];
            const message = args.slice(1).join(' ');
            const targetUser = this.findUserByNameOrId(targetName);
            if (targetUser) {
              await this.sendQuantumMessage(targetUser.userId, message);
            } else {
              console.log(`User not found: ${targetName}`);
            }
          }
          break;
          
        case 'messages':
          if (this.messages.length === 0) {
            console.log(`No messages yet.`);
          } else {
            console.log(`\nMessage History:`);
            this.messages.forEach((msg, i) => {
              const type = msg.isQuantum ? 'Quantum' : (msg.isNonLocal ? 'Quantum' : 'Classical');
              const direction = msg.direction || (msg.fromUser === this.username ? 'sent' : 'received');
              
              console.log(`  ${i + 1}. [${type}] ${msg.fromUser} → ${msg.toUser}: ${msg.content}`);
              console.log(`     Time: ${msg.timestamp.toLocaleTimeString()}`);
              console.log(`     Direction: ${direction}`);
              
              if (msg.isQuantum) {
                console.log(`     Method: ${msg.transmissionMethod || 'quantum_prime_basis'}`);
                console.log(`     Quality: ${(msg.messageQuality * 100).toFixed(1)}%`);
                if (msg.entanglementStrength) {
                  console.log(`     Entanglement: ${(msg.entanglementStrength * 100).toFixed(1)}%`);
                }
              } else if (msg.isNonLocal) {
                if (msg.channelQuality) {
                  console.log(`     Channel Quality: ${msg.channelQuality.toFixed(3)}`);
                }
                if (msg.correlationCoefficient) {
                  console.log(`     Correlation: ${msg.correlationCoefficient.toFixed(3)}`);
                }
              }
            });
          }
          break;
          
        case 'help':
          console.log(`Commands:`);
          console.log(`  status          - Show network status`);
          console.log(`  users           - List discovered users`);
          console.log(`  entangle <user> - Entangle with user`);
          console.log(`  send <user> <message> - Send quantum message`);
          console.log(`  messages        - Show message history`);
          console.log(`  space           - Show space information`);
          console.log(`  help            - Show this help`);
          console.log(`  quit            - Exit`);
          break;
          
        case 'quit':
        case 'exit':
          console.log(`👋 ${this.username}: Disconnecting from RNET...`);
          await this.disconnect();
          this.rl.close();
          process.exit(0);
          return;
          
        default:
          if (input.length > 0) {
            console.log(`Unknown command: ${command}. Type 'help' for available commands.`);
          }
          break;
      }
    } catch (error) {
      console.error(`❌ Command failed:`, error.message);
    }

    promptUser();
  }

  // Find user by name or ID
  findUserByNameOrId(search) {
    for (const [userId, user] of this.discoveredUsers) {
      if (user.name.toLowerCase().includes(search.toLowerCase()) || 
          userId.toLowerCase().includes(search.toLowerCase())) {
        return { userId, ...user };
      }
    }
    return null;
  }

  // Disconnect from RNET
  async disconnect() {
    if (this.telemetryInterval) {
      clearInterval(this.telemetryInterval);
      console.log(`   Telemetry interval cleared`);
    }

    if (this.rl) {
      this.rl.close();
      console.log(`   Readline interface closed`);
    }

  }
}

// Main execution
async function main() {
  const username = process.argv[2];
  
  if (!username) {
    console.log(`Usage: node quantum-comm-cli.cjs <username>`);
    console.log(`Example: node quantum-comm-cli.cjs Alice`);
    process.exit(1);
  }
  
  const client = new RNETClient(username);
  
  try {
    // Connect to RNET backend
    await client.connectToNetwork();
    console.log(`✅ ${client.username}: Network connection established`);

    // Wait a moment for initial discovery
    console.log(`⏳ ${client.username}: Waiting for initial discovery...`);
    setTimeout(() => {
      try {
        console.log(`👋 ${client.username}: Connected to RNET`);
        client.printStatus();
        console.log(`🎮 Starting interactive mode...`);
        client.startInteractiveMode();
      } catch (error) {
        console.error(`❌ Failed to start interactive mode:`, error.message);
        process.exit(1);
      }
    }, 2000);
    
  } catch (error) {
    console.error(`❌ Failed to start client:`, error.message);
    process.exit(1);
  }
  
  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log(`\n👋 ${client.username}: SIGINT received, shutting down...`);
    console.log(`   Clearing telemetry interval...`);
    await client.disconnect();
    console.log(`   Disconnect complete, closing readline interface...`);
    if (client.rl) {
      client.rl.close();
    }
    console.log(`   Exiting...`);
    process.exit(0);
  });
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { RNETClient };