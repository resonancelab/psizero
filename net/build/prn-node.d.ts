/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/**
 * assembly/prn-node/createNetworkNode
 * @param id `~lib/string/String`
 * @param primes `~lib/array/Array<u32> | null`
 * @returns `assembly/prn-node/NetworkNode`
 */
export declare function createNetworkNode(id: string, primes?: Array<number> | null): __Internref8;
/**
 * assembly/prn-node/initializeNode
 * @param nodeId `~lib/string/String`
 * @returns `assembly/prn-node/NetworkNode`
 */
export declare function initializeNode(nodeId: string): __Internref8;
/**
 * assembly/prn-node/connectNodes
 * @param node1 `assembly/prn-node/NetworkNode`
 * @param node2 `assembly/prn-node/NetworkNode`
 * @param strength `f64`
 * @returns `bool`
 */
export declare function connectNodes(node1: __Internref8, node2: __Internref8, strength?: number): boolean;
/**
 * assembly/prn-node/broadcastMemory
 * @param source `assembly/prn-node/NetworkNode`
 * @param fragment `assembly/resonlang/ResonantFragment`
 * @returns `i32`
 */
export declare function broadcastMemory(source: __Internref8, fragment: __Internref10): number;
/**
 * assembly/prn-node/handleHeartbeat
 * @param node `assembly/prn-node/NetworkNode`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handleHeartbeat(node: __Internref8, payload: string): string;
/**
 * assembly/prn-node/handleEntanglementRequest
 * @param node `assembly/prn-node/NetworkNode`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handleEntanglementRequest(node: __Internref8, payload: string): string;
/**
 * assembly/prn-node/handleMemoryTransfer
 * @param node `assembly/prn-node/NetworkNode`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handleMemoryTransfer(node: __Internref8, payload: string): string;
/**
 * assembly/prn-node/handlePhaseSync
 * @param node `assembly/prn-node/NetworkNode`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handlePhaseSync(node: __Internref8, payload: string): string;
/**
 * assembly/prn-node/handleMessage
 * @param nodePtr `assembly/prn-node/NetworkNode`
 * @param messageType `i32`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handleMessage(nodePtr: __Internref8, messageType: number, payload: string): string;
/**
 * assembly/prn-node/getNodeStatus
 * @param node `assembly/prn-node/NetworkNode`
 * @returns `~lib/string/String`
 */
export declare function getNodeStatus(node: __Internref8): string;
/** assembly/prn-node/NetworkNode */
declare class __Internref8 extends Number {
  private __nominal8: symbol;
  private __nominal0: symbol;
}
/** assembly/resonlang/ResonantFragment */
declare class __Internref10 extends Number {
  private __nominal10: symbol;
  private __nominal0: symbol;
}
