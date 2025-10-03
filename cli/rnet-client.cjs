/**
 * RNET Client - Refactored Quantum Communication Client
 * 
 * Main client class that orchestrates all quantum communication components
 */

const crypto = require('crypto');
const { HttpClient } = require('./http-client.cjs');
const { QuantumServices } = require('./quantum-services.cjs');
const { UserDiscovery } = require('./user-discovery.cjs');
const { QuantumMessaging } = require('./quantum-messaging.cjs');
const { EntanglementManager } = require('./entanglement-manager.cjs');
const { CommandHandler } = require('./command-handler.cjs');
const { SPACE_CONFIG, SPACE_NAME } = require('./config.cjs');

class RNETClient {
  constructor(username) {
    this.username = username || `User_${Math.random().toString(36).substr(2, 6)}`;
    this.userId = crypto.randomUUID();
    this.spaceId = null;
    this.sessionId = null;
    this.isConnected = false;

    // Initialize all component managers
    this.quantumServices = new QuantumServices(this.userId, this.username);
    this.userDiscovery = null; // Will be initialized after connection
    this.quantumMessaging = null; // Will be initialized after connection
    this.entanglementManager = null; // Will be initialized after connection
    this.commandHandler = new CommandHandler(this);

    console.log(`🌐 RNET Client initialized: ${this.username} (${this.userId})`);
  }

  /**
   * Connect to RNET backend and initialize all services
   */
  async connectToNetwork() {
    try {
      console.log(`🌐 ${this.username}: Connecting to RNET backend...`);

      // Test backend connection
      console.log(`   Testing backend connection...`);
      const connectionTest = await HttpClient.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Backend connection failed: ${connectionTest.error}`);
      }
      console.log(`✅ Backend connected: RNET engine running (uptime: ${connectionTest.uptime}s)`);
      
      // Create or join the shared quantum communication space
      await this.createOrJoinSpace();

      // Create session
      await this.createSession();

      // Initialize all component managers
      this.initializeManagers();

      // Initialize quantum services
      console.log(`   Initializing quantum services...`);
      await this.quantumServices.initializeQuantumServices();
      console.log(`   Quantum services initialized`);

      this.isConnected = true;
      console.log(`✅ ${this.username}: Connected to RNET quantum space`);

      // Start telemetry monitoring for real user discovery
      console.log(`   Starting telemetry monitoring...`);
      this.userDiscovery.startTelemetryMonitoring(this.quantumMessaging);
      console.log(`   Telemetry monitoring started`);

    } catch (error) {
      console.error(`❌ ${this.username}: Failed to connect to RNET:`, error.message);
      throw error;
    }
  }

  /**
   * Create or join the quantum communication space
   */
  async createOrJoinSpace() {
    // Use idempotency key based on space name to prevent race conditions
    const idempotencyKey = `space-${SPACE_NAME}-${crypto.createHash('sha256').update(SPACE_NAME).digest('hex').substr(0, 16)}`;
    
    // First, try to find an existing space with the same name
    let foundExisting = false;
    let searchAttempts = 0;
    const maxSearchAttempts = 3;
    
    while (!foundExisting && searchAttempts < maxSearchAttempts) {
      try {
        console.log(`🔍 ${this.username}: Searching for existing space (attempt ${searchAttempts + 1})...`);
        const spaces = await HttpClient.getSpaces();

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
        const spaceResponse = await HttpClient.createSpace(SPACE_CONFIG, idempotencyKey);
        this.spaceId = spaceResponse.space?.id || spaceResponse.data?.space?.id;
        console.log(`🌐 Created new space: ${this.spaceId}`);
      } catch (createError) {
        // If creation failed, try one more search in case another user created it
        console.log(`⚠️  Space creation failed: ${createError.message}, attempting final search...`);
        try {
          const spaces = await HttpClient.getSpaces();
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
  }

  /**
   * Create session in the space
   */
  async createSession() {
    console.log(`   Creating session...`);
    console.log(`   DEBUG - Space ID: ${this.spaceId}`);
    console.log(`   DEBUG - Username: ${this.username}`);
    
    try {
      // Add shorter timeout for session creation to detect hangs faster
      const sessionResponse = await Promise.race([
        HttpClient.createSession(this.spaceId, {
          role: 'writer',
          displayName: this.username
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Session creation timeout after 15 seconds')), 15000)
        )
      ]);
      
      console.log(`   DEBUG - Session response:`, JSON.stringify(sessionResponse, null, 2));
      
      this.sessionId = sessionResponse.session?.sessionId ||
                      sessionResponse.session?.id ||
                      sessionResponse.data?.session?.sessionId ||
                      sessionResponse.sessionId ||
                      sessionResponse.id;
      
      // Update userId to match the server-assigned memberId for consistent identification
      const memberId = sessionResponse.session?.memberId ||
                      sessionResponse.session?.member_id ||
                      sessionResponse.data?.session?.memberId ||
                      sessionResponse.memberId;
      
      if (memberId) {
        console.log(`🔗 Updated user ID to session member ID: ${memberId}`);
        const oldUserId = this.userId;
        this.userId = memberId;
        
        // Update all components with the new user ID
        if (this.quantumServices) {
          this.quantumServices.userId = this.userId;
        }
      }
      
      console.log(`🔗 Created session: ${this.sessionId}`);

      if (!this.sessionId) {
        console.error(`❌ Failed to get session ID from response:`, JSON.stringify(sessionResponse, null, 2));
        throw new Error('Session creation failed - no session ID returned');
      }
    } catch (error) {
      console.error(`❌ Session creation failed:`, error.message);
      console.log(`   This could be due to:`);
      console.log(`   - Backend API endpoint not responding`);
      console.log(`   - Invalid space ID: ${this.spaceId}`);
      console.log(`   - Network connectivity issues`);
      console.log(`   - Backend service overload`);
      throw error;
    }
  }

  /**
   * Initialize all component managers
   */
  initializeManagers() {
    this.userDiscovery = new UserDiscovery(
      this.userId,
      this.username,
      this.spaceId,
      this.sessionId,
      this.quantumServices
    );

    this.quantumMessaging = new QuantumMessaging(
      this.userId,
      this.username,
      this.spaceId,
      this.sessionId
    );

    this.entanglementManager = new EntanglementManager(
      this.userId,
      this.username,
      this.spaceId,
      this.sessionId,
      this.quantumServices,
      this.userDiscovery
    );

    // Update all component user IDs to ensure consistency
    if (this.userDiscovery) {
      this.userDiscovery.userId = this.userId;
    }
    if (this.quantumMessaging) {
      this.quantumMessaging.userId = this.userId;
    }
    if (this.entanglementManager) {
      this.entanglementManager.userId = this.userId;
    }
  }

  /**
   * Print current status
   */
  printStatus() {
    this.commandHandler.handleStatus();
  }

  /**
   * Execute a single command (for non-interactive mode)
   */
  async executeCommand(command) {
    return await this.commandHandler.handleCommand(command);
  }

  /**
   * Start interactive mode
   */
  startInteractiveMode() {
    const readline = require('readline');
    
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
      this.rl.question(`${this.username}> `, async (input) => {
        const shouldExit = await this.commandHandler.handleCommand(input.trim());
        if (shouldExit) {
          this.rl.close();
          process.exit(0);
        } else {
          promptUser();
        }
      });
    };

    promptUser();
  }

  /**
   * Disconnect from RNET
   */
  async disconnect() {
    if (this.userDiscovery) {
      this.userDiscovery.stopTelemetryMonitoring();
    }

    if (this.rl) {
      this.rl.close();
      console.log(`   Readline interface closed`);
    }

    this.isConnected = false;
    console.log(`   Disconnect complete, closing readline interface...`);
  }

  /**
   * Get connection status
   */
  getConnectionStatus() {
    return {
      connected: this.isConnected,
      username: this.username,
      userId: this.userId,
      spaceId: this.spaceId,
      sessionId: this.sessionId,
      services: this.quantumServices?.getServiceStatus() || {},
      users: this.userDiscovery?.getUserStatusSummary() || { discovered: 0, entangled: 0 },
      messages: this.quantumMessaging?.getMessages().length || 0
    };
  }
}

module.exports = { RNETClient };