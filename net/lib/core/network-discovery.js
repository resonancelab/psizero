import dgram from 'dgram';
import { EventEmitter } from 'events';
import { generateKeyPair, sign, verify } from './crypto.js';

const MULTICAST_ADDR = '239.255.255.250';
const MULTICAST_PORT = 8550;

class NetworkDiscovery extends EventEmitter {
  constructor(options = {}) {
    super();
    const { privateKey, publicKey } = generateKeyPair();
    this.privateKey = privateKey;
    this.publicKey = publicKey;
    this.nodeId = options.nodeId || `node-${Math.random().toString(36).substring(7)}`;
    this.multicastPort = options.multicastPort || MULTICAST_PORT;
    this.peers = new Map();
    this.socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  }

  start(nodeInfo) {
    this.nodeInfo = { ...nodeInfo, nodeId: this.nodeId, publicKey: this.publicKey };

    this.socket.on('message', (message, rinfo) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.nodeId && data.nodeId !== this.nodeId) {
          this.handlePeer(data, rinfo);
        }
      } catch (e) {
        // Ignore invalid messages
      }
    });

    this.socket.bind(this.multicastPort, () => {
      this.socket.addMembership(MULTICAST_ADDR);
      this.broadcastPresence();
      this.presenceInterval = setInterval(() => this.broadcastPresence(), 5000);
    });
  }

  stop() {
    if (this.presenceInterval) {
      clearInterval(this.presenceInterval);
    }
    this.socket.close();
  }

  broadcastPresence() {
    const message = {
      ...this.nodeInfo,
      timestamp: Date.now()
    };
    const signature = sign(JSON.stringify(message), this.privateKey);
    const signedMessage = {
      ...message,
      signature
    };
    const buffer = Buffer.from(JSON.stringify(signedMessage));
    this.socket.send(buffer, 0, buffer.length, this.multicastPort, MULTICAST_ADDR);
  }

  handlePeer(peerInfo, rinfo) {
    const { signature, ...message } = peerInfo;
    if (verify(JSON.stringify(message), signature, message.publicKey)) {
      if (!this.peers.has(peerInfo.nodeId)) {
        const peer = { ...peerInfo, address: rinfo.address, port: rinfo.port };
        this.peers.set(peerInfo.nodeId, peer);
        this.emit('peer:discovered', peer);
      }
    }
  }

  getPeers() {
    return Array.from(this.peers.values());
  }

  queryPeers() {
    this.broadcastPresence();
  }
}

export default NetworkDiscovery;