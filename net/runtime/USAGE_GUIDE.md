# ResonNet Testnet Usage Guide

## Overview
The ResonNet testnet is now running with quantum-inspired distributed computing capabilities, identity management, and domain hierarchy systems.

## Network Endpoints

- **RPC Endpoint**: http://localhost:8545
- **WebSocket**: ws://localhost:8546
- **Explorer**: http://localhost:3000

## Quick Start Examples

### 1. Creating a Self-Sovereign Identity

```javascript
// Connect to ResonNet
const resonnet = new ResonNetClient('http://localhost:8545');

// Create a new self-sovereign identity
const identity = await resonnet.identity.create({
  type: 'self-sovereign',
  metadata: {
    name: 'Alice',
    email: 'alice@example.com'
  }
});

console.log('DID:', identity.did); // did:resonet:alice123...
console.log('Public Key:', identity.publicKey);
```

### 2. Creating and Managing Domains

```javascript
// Create a new domain under the root
const domain = await resonnet.domains.create({
  name: 'myapp',
  parent: 'resonet', // root domain
  owner: identity.did,
  permissions: {
    read: ['public'],
    write: [identity.did],
    admin: [identity.did]
  }
});

// Create a subdomain
const subdomain = await resonnet.domains.create({
  name: 'users',
  parent: 'myapp.resonet',
  owner: identity.did
});
```

### 3. Working with Domain Objects

```javascript
// Create a domain object
const object = await resonnet.objects.create({
  domain: 'myapp.resonet',
  type: 'document',
  data: {
    title: 'Welcome to ResonNet',
    content: 'This is a quantum-resonant document'
  },
  owner: identity.did
});

// Transfer ownership
await resonnet.objects.transfer({
  objectId: object.id,
  newOwner: 'did:resonet:bob456...',
  signature: await identity.sign(object.id + 'did:resonet:bob456...')
});
```

### 4. Using Quantum Resonance Features

```javascript
// Get prime resonance for an identity
const resonance = await resonnet.quantum.getResonance(identity.did);
console.log('Prime Anchor:', resonance.anchor); // e.g., "Alpha"
console.log('Resonance Pattern:', resonance.pattern); // [2, 3, 5]

// Query quantum field coherence
const coherence = await resonnet.quantum.getCoherence();
console.log('Network Coherence:', coherence.value); // 0.85-1.0
```

### 5. Validator Operations

```javascript
// Get validator status
const validators = await resonnet.validators.list();
validators.forEach(v => {
  console.log(`${v.id}: ${v.status} (stake: ${v.stake})`);
});

// Delegate to a validator
await resonnet.validators.delegate({
  validator: 'V1',
  amount: 1000,
  from: identity.did
});
```

### 6. Using the Gateway Client

```javascript
// For Layer 1 operations
const gateway = resonnet.gateway;

// Bridge assets
await gateway.bridge({
  from: 'ethereum',
  to: 'resonnet',
  asset: 'ETH',
  amount: '1.0',
  recipient: identity.did
});

// Cross-chain identity verification
await gateway.verifyIdentity({
  did: identity.did,
  chain: 'ethereum',
  proof: ethereumSignature
});
```

## Command Line Interface

### Identity Management
```bash
# Create a new identity
resonnet identity create --type self-sovereign --name "Alice"

# List identities
resonnet identity list

# Show identity details
resonnet identity show did:resonet:alice123...
```

### Domain Operations
```bash
# Create a domain
resonnet domain create --name myapp --parent resonet --owner did:resonet:alice123...

# List domains
resonnet domain list

# Show domain hierarchy
resonnet domain tree
```

### Network Status
```bash
# Show network status
resonnet status

# Show validator constellation
resonnet validators list

# Show quantum field coherence
resonnet quantum coherence

# Show prime phase-lock status
resonnet sync status
```

## WebSocket Real-time Events

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:8546');

// Subscribe to events
ws.send(JSON.stringify({
  method: 'subscribe',
  params: ['identity.created', 'domain.created', 'quantum.coherence']
}));

// Handle events
ws.on('message', (data) => {
  const event = JSON.parse(data);
  console.log('Event:', event.type, event.data);
});
```

## API Reference

### Identity Endpoints
- `POST /api/identity` - Create identity
- `GET /api/identity/:did` - Get identity
- `PUT /api/identity/:did` - Update identity
- `POST /api/identity/:did/verify` - Verify identity

### Domain Endpoints
- `POST /api/domains` - Create domain
- `GET /api/domains` - List domains
- `GET /api/domains/:name` - Get domain
- `POST /api/domains/:name/objects` - Create domain object

### Quantum Endpoints
- `GET /api/quantum/field` - Get quantum field state
- `GET /api/quantum/coherence` - Get coherence level
- `GET /api/quantum/resonance/:did` - Get identity resonance

### Validator Endpoints
- `GET /api/validators` - List validators
- `POST /api/validators/delegate` - Delegate to validator
- `GET /api/validators/:id/status` - Get validator status

## Security Best Practices

1. **Private Key Management**: Never expose private keys. Store them securely.
2. **Identity Recovery**: Set up recovery guardians for your identity.
3. **Domain Permissions**: Use principle of least privilege for domain access.
4. **Transaction Signing**: Always verify transaction details before signing.

## Troubleshooting

### Connection Issues
```bash
# Check if ResonNet is running
curl http://localhost:8545/health

# Check logs
tail -f resonnet.log
```

### Identity Issues
```bash
# Recover identity
resonnet identity recover --did did:resonet:alice123... --guardians guardian1,guardian2
```

### Sync Issues
```bash
# Check prime phase-lock status
resonnet sync status

# Force resync
resonnet sync force
```

## Advanced Features

### Multi-Signature Operations
```javascript
// Create multi-sig identity
const multiSig = await resonnet.identity.createMultiSig({
  signers: [identity1.did, identity2.did, identity3.did],
  threshold: 2 // 2 of 3 signatures required
});
```

### KYC Integration
```javascript
// Submit KYC verification
await resonnet.kyc.submit({
  identity: identity.did,
  provider: 'verified-provider',
  level: 2,
  documents: [...]
});
```

### Quantum Entanglement
```javascript
// Create entangled identities
const entangled = await resonnet.quantum.entangle({
  identities: [identity1.did, identity2.did],
  coherence: 0.95
});
```

## Next Steps

1. Explore the [API Documentation](/api)
2. Try the [Interactive Tutorial](http://localhost:3000/tutorial)
3. Join the [Developer Community](https://resonnet.dev)
4. Read the [Technical Whitepaper](/docs/whitepaper.pdf)

## Support

- GitHub: https://github.com/resonnet/testnet
- Discord: https://discord.gg/resonnet
- Email: support@resonnet.dev