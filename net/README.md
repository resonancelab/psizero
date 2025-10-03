# ResonNet - Unified CLI for Quantum-Inspired Distributed Computing

ResonNet is a unified command-line interface for creating, configuring, and running quantum-inspired distributed computing network deployments. It provides docker-compose-like functionality for ResonNet networks while preserving all existing CLI capabilities.

## Quick Start

```bash
# Initialize a new testnet deployment
resonnet init my-testnet --template testnet

# Configure the deployment
cd my-testnet
resonnet config set validators.count 5
resonnet config set quantum.coherenceThreshold 0.9

# Start the entire network
resonnet up

# Check deployment status
resonnet status

# View logs from all components
resonnet logs --follow

# Stop the deployment
resonnet down
```

## Architecture

The new ResonNet CLI provides a hybrid architecture with:

### Core Deployment Commands
- **Docker-compose-like workflow** for network orchestration
- **Unified binary** that handles all resonnet operations
- **Template-based deployments** for quick setup

### Legacy Command Compatibility
- **All existing CLI commands preserved** for backward compatibility
- **Individual component management** still available
- **Gradual migration path** for existing users

## Command Structure

```
resonnet/
├── Core Deployment Commands
│   ├── init <name>           # Initialize new deployment
│   ├── up                    # Start deployment
│   ├── down                  # Stop deployment
│   ├── status                # Show deployment status
│   └── logs [service]        # View deployment logs
├── Network Management
│   ├── network create        # Create network configuration
│   ├── network join          # Join existing network
│   ├── network list          # List available networks
│   └── network info          # Show network information
├── Node Operations
│   ├── node start <node>     # Start specific node
│   ├── node stop <node>      # Stop specific node
│   ├── node restart <node>   # Restart node
│   └── node status [node]    # Show node status
├── Configuration Management
│   ├── config show [key]     # Show configuration
│   ├── config set <key> <val># Set configuration value
│   └── config validate       # Validate configuration
├── Keystore Management
│   ├── keystore init         # Initialize keystore
│   ├── keystore list         # List keys
│   └── keystore generate     # Generate new key
├── Runtime Management
│   ├── runtime list          # List runtime assets
│   ├── runtime validate      # Validate required assets
│   ├── runtime copy <dir>    # Copy assets to deployment
│   └── runtime info <asset>  # Show asset information
├── Package Management
│   ├── package create <name> # Create deployment package
│   ├── package extract <pkg> # Extract deployment package
│   └── package info <pkg>    # Show package information
└── Legacy Commands (preserved)
    ├── identity              # Identity management
    ├── domain                # Domain operations
    ├── validator             # Validator operations
    ├── quantum               # Quantum features
    └── ... (all existing commands)
```

## Project Structure

```
resonnet/
├── index.js                 # Main CLI entry point
├── package.json             # Project configuration
├── lib/
│   ├── commands/            # Core deployment commands
│   │   ├── deployment.js    # Deployment management
│   │   ├── network.js       # Network operations
│   │   ├── node.js          # Node management
│   │   ├── config.js        # Configuration management
│   │   ├── keystore.js      # Keystore operations
│   │   ├── runtime.js       # Runtime asset management
│   │   └── package.js       # Package management
│   ├── core/                # Core management classes
│   │   ├── deployment-manager.js
│   │   ├── network-manager.js
│   │   ├── node-manager.js
│   │   ├── config-manager.js
│   │   ├── template-manager.js
│   │   ├── log-manager.js
│   │   ├── keystore-manager.js
│   │   ├── runtime-manager.js
│   │   └── client.js        # ResonNet client
│   └── legacy/              # Existing CLI commands
│       ├── identity.js      # Identity management
│       ├── domain.js        # Domain operations
│       ├── validator.js     # Validator operations
│       ├── quantum.js       # Quantum features
│       └── ... (all existing commands)
├── templates/               # Deployment templates
│   ├── testnet.json        # Testnet configuration
│   ├── mainnet.json        # Mainnet configuration
│   ├── development.json    # Development setup
│   └── single-node.json    # Single node setup
├── runtime/                # Runtime assets
│   ├── *.wasm             # WASM modules
│   ├── resonnet-server.*  # Server scripts
│   └── *.json             # Configuration files
└── assembly/               # Existing WASM components
```

## Deployment Templates

### Testnet Template
- 3 primary validators
- 2 secondary validators  
- 2 observer nodes
- 8 quantum prime anchors
- Development-friendly settings

### Mainnet Template
- 5 primary validators
- 3 secondary validators
- 3 observer nodes
- 10 quantum prime anchors
- Production-ready configuration

### Development Template
- 1 validator
- 1 observer
- 3 quantum prime anchors
- Fast mining, debug logging

### Single Node Template
- 1 validator only
- Minimal configuration
- Quick testing setup

## Usage Examples

### Deployment-Focused Workflow

```bash
# Create and start a testnet
resonnet init my-testnet --template testnet
cd my-testnet
resonnet up

# Scale validators
resonnet config set validators.primary.count 5
resonnet restart

# Monitor the network
resonnet status
resonnet logs --follow

# Individual node operations
resonnet node start validator-4
resonnet node status validator-1
resonnet node logs validator-1 --follow

# Stop everything
resonnet down
```

### Legacy Operations (Still Work!)

```bash
# Identity management
resonnet identity create --name alice
resonnet identity list

# Domain operations
resonnet domain create --name myapp
resonnet domain list

# Validator operations
resonnet validator list
resonnet validator delegate --validator V1 --amount 1000

# Quantum operations
resonnet quantum coherence
resonnet quantum resonance did:resonet:alice123
```

### Network Management

```bash
# Create custom network
resonnet network create my-network --validators 7 --observers 3

# Join existing network
resonnet network join mainnet --endpoint https://mainnet.resonnet.io

# List available networks
resonnet network list

# Get network information
resonnet network info my-network
```

## Configuration Management

```bash
# Show current configuration
resonnet config show

# Set configuration values
resonnet config set quantum.coherenceThreshold 0.95
resonnet config set validators.primary.0.stake 200000

# Validate configuration
resonnet config validate --fix

# Export/import configuration
resonnet config export my-config.json
resonnet config import my-config.json --merge
```

## Migration from Old CLI

The new CLI is fully backward compatible. Existing scripts and workflows will continue to work unchanged:

```bash
# These still work exactly as before
resonnet identity create --name alice
resonnet domain create --name myapp
resonnet validator list
resonnet quantum coherence
```

New deployment features can be adopted gradually:

```bash
# Start using new deployment features
resonnet init existing-network --template testnet
# Copy existing configuration
resonnet config import old-config.json
# Start with new orchestration
resonnet up
```

## Development

### Building

```bash
npm install
npm run build
```

### Testing

```bash
npm test
```

### Global Installation

```bash
npm install -g .
# or
npm run install:global
```

## Key Benefits

1. **Docker-compose-like Experience**: Familiar workflow for network deployment
2. **Unified Management**: Single binary for all ResonNet operations
3. **Template-Based Setup**: Quick deployment with proven configurations
4. **Full Backward Compatibility**: Existing scripts continue to work
5. **Gradual Migration**: Adopt new features at your own pace
6. **Comprehensive Orchestration**: Manage entire networks or individual components
7. **Rich Configuration Management**: Validate, export, import configurations
8. **Advanced Logging**: Centralized log management with filtering and following

## Support

- GitHub: https://github.com/resonnet/resonnet
- Documentation: https://docs.resonnet.io
- Discord: https://discord.gg/resonnet
- Email: support@resonnet.dev

## License

MIT License - see LICENSE file for details.