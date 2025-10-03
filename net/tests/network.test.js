import NetworkDiscovery from '../lib/core/network-discovery.js';
import assert from 'assert';

const discovery1 = new NetworkDiscovery({ nodeId: 'node1' });
const discovery2 = new NetworkDiscovery({ nodeId: 'node2' });

discovery1.on('peer:discovered', (peer) => {
  assert.strictEqual(peer.nodeId, 'node2');
  discovery1.stop();
  discovery2.stop();
});

discovery2.on('peer:discovered', (peer) => {
  assert.strictEqual(peer.nodeId, 'node1');
});

discovery1.start({ networkId: 'test-network' });
discovery2.start({ networkId: 'test-network' });