# Endpoint Configuration Guide

This guide explains how ResonNet handles network endpoints and how to configure them.

## Overview

ResonNet has replaced all hardcoded localhost endpoints with a dynamic configuration system that allows you to:
- Configure endpoints per network type (testnet, mainnet, private)
- Override endpoints via command-line options
- Set global defaults in your user configuration

## Configuration Hierarchy

Endpoints are resolved in the following order (highest priority first):

1. **Command-line options** - Explicitly provided endpoints
2. **Network-specific config** - Endpoints defined for specific networks
3. **Global defaults** - Default endpoints in user configuration
4. **Fallback defaults** - Built-in fallbacks if no config exists

## Configuration Files

### Global Configuration
Location: `~/.resonnet/config.json`

```json
{
  "network": "testnet",
  "networks": {
    "testnet": {
      "endpoint": "http://localhost:8545",
      "wsEndpoint": "ws://localhost:8546",
      "chainId": 1337
    },
    "mainnet": {
      "endpoint": "https://api.resonnet.io",
      "wsEndpoint": "wss://api.resonnet.io",
      "chainId": 1
    }
  }
}
```

### Project Configuration
Location: `./resonnet.json` (in your project directory)

```json
{
  "endpoints": {
    "rpc": "http://your-custom-endpoint:8545",
    "ws": "ws://your-custom-endpoint:8546",
    "api": "http://your-custom-endpoint:3000"
  }
}
```

## Command-Line Options

When creating networks or running commands, you can override endpoints:

```bash
# Create network with custom endpoints
resonnet network create mynet \
  --rpc-endpoint http://my-node:8545 \
  --ws-endpoint ws://my-node:8546 \
  --api-endpoint http://my-api:3000

# Connect client to custom endpoint
resonnet node status --endpoint http://remote-node:8545
```

## Environment Variables

You can also set endpoints via environment variables:

```bash
export RESONNET_RPC_ENDPOINT=http://my-node:8545
export RESONNET_WS_ENDPOINT=ws://my-node:8546
export RESONNET_API_ENDPOINT=http://my-api:3000
```

## Programmatic Usage

When using the ResonNet client programmatically:

```javascript
import { ResonNetClient } from '@resonnet/core';

// Use default configuration
const client = new ResonNetClient();

// Use custom endpoint
const client = new ResonNetClient('http://my-node:8545');

// Use network-specific configuration
const client = new ResonNetClient(null, { network: 'mainnet' });
```

## Configuration Methods

### Set Global Default Endpoint
```bash
resonnet config set networks.testnet.endpoint http://my-default:8545
```

### Set Project-Specific Endpoint
```bash
resonnet config set endpoints.rpc http://project-node:8545
```

### View Current Configuration
```bash
resonnet config list
```

## Network Templates

Network templates now use dynamic endpoints based on the network type:

- **testnet**: Uses testnet configuration
- **mainnet**: Uses mainnet configuration  
- **development**: Uses local development endpoints
- **private**: Uses private network endpoints

## Migration from Hardcoded Endpoints

All instances of hardcoded `http://localhost:8545` have been replaced with:

1. **ConfigManager** integration for dynamic endpoint resolution
2. **Command-line options** for runtime overrides
3. **Network-aware defaults** based on network type

## Best Practices

1. **Use network-specific configs** for different environments
2. **Override via CLI** for temporary connections
3. **Set global defaults** for your common endpoints
4. **Use environment variables** in CI/CD pipelines
5. **Document custom endpoints** in your project README

## Troubleshooting

### Connection Refused
If you get connection errors, check:
1. Your endpoint configuration: `resonnet config get endpoints`
2. The node is running: `resonnet node status`
3. Network connectivity: `ping your-endpoint-host`

### Wrong Network
Ensure you're connected to the right network:
```bash
resonnet config get network
resonnet config set network mainnet
```

### Reset to Defaults
To reset endpoints to defaults:
```bash
resonnet config unset endpoints
```

## Summary

The new endpoint configuration system provides flexibility while maintaining backward compatibility. All components now use the centralized ConfigManager for endpoint resolution, eliminating hardcoded values and making the system more maintainable and deployable across different environments.