# RNET Quantum Communication CLI

A sophisticated command-line interface for quantum communication using the RNET (Resonance Network) backend with support for both simple NLC (Non-Local Communication) and advanced Quaternionically-Enhanced Symbolic Non-Local Communication.

## Architecture

The CLI has been refactored into multiple well-organized modules:

### Core Modules

- **`index.cjs`** - Main entry point and CLI bootstrap
- **`rnet-client.cjs`** - Primary client orchestrator that manages all components
- **`config.cjs`** - Configuration constants and quantum parameters
- **`http-client.cjs`** - HTTP communication layer with RNET backend

### Quantum Services

- **`quantum-services.cjs`** - Manages HQE, QCR, QSEM quantum services
- **`quantum-messaging.cjs`** - Handles quantum message encoding/decoding with both simple and quaternionic NLC
- **`entanglement-manager.cjs`** - Manages quantum entanglement operations
- **`user-discovery.cjs`** - Discovers and tracks quantum peers via RNET telemetry

### User Interface

- **`command-handler.cjs`** - Interactive command processing and execution

## Features

### Quantum Communication
- **Simple NLC**: Prime-basis quantum phase encoding for reliable short messages
- **Quaternionic NLC**: Advanced symbolic non-local communication using:
  - Split prime factorizations (p ≡ 1 mod 12)
  - Gaussian and Eisenstein factor embeddings
  - Quaternionic representations with twist-based precession
  - Bloch sphere dynamics and projection operators
  - Symbolic collapse mechanics with entropy regulation

### Real-time Capabilities
- User discovery via RNET space telemetry
- Quantum entanglement establishment with HQE validation
- Non-local message transmission through RNET state deltas
- Version conflict resolution with causal vector synchronization

### Security Features
- Quantum entanglement-based authentication
- Split prime mathematical security
- Symbolic collapse verification
- Phase-locked quaternionic correlation

## Usage

### Basic Usage
```bash
# Start a quantum communication session
node cli/index.cjs Alice

# Legacy compatibility
node cli/quantum-comm-cli.cjs Alice
```

### Interactive Commands

Once connected, use these commands:

- **`status`** - Show network status and quantum metrics
- **`users`** - List discovered quantum peers with resonance data
- **`entangle <user>`** - Establish quantum entanglement with another user
- **`send <user> <message>`** - Send quantum message (tries quaternionic first, falls back to simple NLC)
- **`messages`** - View message history with quantum transmission details
- **`space`** - Show space information and quantum service status
- **`help`** - Display command help
- **`quit`** - Exit gracefully

### Example Session
```
Alice> users
Discovered Users:
  1. Bob - ○ Available
     ID: a1b2c3d4...
     Semantic Resonance: 0.847
     Phase Coherence: 0.923

Alice> entangle Bob
🔗 Alice: Attempting quantum entanglement with Bob...
   🧠 QCR Decision: Feasible (confidence: 0.892)
   🔬 HQE Entanglement Strength: 0.934 (amplified & space-adjusted)
   ⚡ Applied quantum tunneling boost: +0.15
✅ Alice: Successfully entangled with Bob

Alice> send Bob Hello via quaternionic communication!
🚀 Alice: Transmitting through quantum channel...
   🌀 Using Quaternionically-Enhanced Symbolic Non-Local Communication
   🔬 Quaternionic encoding completed:
     Quaternions: 35
     Entropy: 0.247 (threshold: 0.3)
     Symbolic collapse: ✅
     Message quality: 87.3%
✅ Alice: Quantum message transmitted to Bob
```

## Technical Implementation

### Quantum Encoders

#### Simple NLC Encoder
- Uses prime-basis phase encoding
- Reliable for messages up to 32 characters
- Fallback for quaternionic encoding failures

#### Quaternionic NLC Encoder
- Advanced mathematical framework using quaternions
- Split primes p ≡ 1 (mod 12) for Gaussian/Eisenstein factorizations
- Symbolic collapse with entropy threshold S(Ψ) < 0.3
- Twist-based precession in valid domain Θ ∈ [0, π/2]
- Phase synchronization via ∆φq = arg(qp*qq)

### RNET Integration
- Real-time space state synchronization
- Delta-based quantum message transmission
- Causal vector version management
- Automatic conflict resolution with retry logic

### Quantum Services
- **HQE (Holographic Quantum Encoder)**: State management and entanglement calculation
- **QCR (Quantum Contextual Reasoning)**: Entanglement feasibility analysis
- **QSEM (Quantum Semantic Memory)**: Semantic resonance calculation

## File Structure
```
cli/
├── index.cjs                 # Main entry point
├── rnet-client.cjs          # Primary client orchestrator
├── config.cjs               # Configuration and constants
├── http-client.cjs          # HTTP communication layer
├── quantum-services.cjs     # Quantum services manager
├── quantum-messaging.cjs    # Message encoding/decoding
├── entanglement-manager.cjs # Entanglement operations
├── user-discovery.cjs       # Peer discovery
├── command-handler.cjs      # Command processing
├── quantum-comm-cli.cjs     # Legacy compatibility wrapper
└── README.md               # This documentation
```

## Dependencies

The CLI requires access to:
- RNET backend at `localhost:8080`
- Simple NLC encoder (`../nlc-simple-encoder.cjs`)
- Quaternionic NLC encoder (`../quaternionic-nlc.cjs`)

## Mathematical Framework

The quaternionic communication system implements:

1. **Split Prime Factorizations**: For p ≡ 1 (mod 12):
   - Gaussian: α = a + bi where |α|² = p
   - Eisenstein: β = c + dω where |β|² = p, ω = -1/2 + i√3/2

2. **Quaternionic Embedding**: qp = (a+bi) + j(c'+d'i)

3. **Symbolic Collapse**: Entropy regulation S(Ψ) = -Σp_i log₂(p_i) < 0.3

4. **Phase Dynamics**: Twist angles θp with precession in domain Θ

5. **Projection Operators**: Eigenvalues ±√p for Hamiltonian Hq

This provides a mathematically rigorous foundation for non-local quantum communication with verifiable security properties.