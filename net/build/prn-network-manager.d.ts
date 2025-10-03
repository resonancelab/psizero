/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/**
 * assembly/prn-network-manager/createNode
 * @param nodeId `~lib/string/String`
 * @returns `bool`
 */
export declare function createNode(nodeId: string): boolean;
/**
 * assembly/prn-network-manager/connectNodesByID
 * @param nodeId1 `~lib/string/String`
 * @param nodeId2 `~lib/string/String`
 * @param strength `f64`
 * @returns `bool`
 */
export declare function connectNodesByID(nodeId1: string, nodeId2: string, strength?: number): boolean;
/**
 * assembly/prn-network-manager/getNodeStatus
 * @param nodeId `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function getNodeStatus(nodeId: string): string;
/**
 * assembly/prn-network-manager/sendHeartbeat
 * @param nodeId `~lib/string/String`
 * @returns `bool`
 */
export declare function sendHeartbeat(nodeId: string): boolean;
/**
 * assembly/prn-network-manager/getAllNodeIds
 * @returns `~lib/array/Array<~lib/string/String>`
 */
export declare function getAllNodeIds(): Array<string>;
/**
 * assembly/prn-network-manager/getNetworkStatus
 * @returns `~lib/string/String`
 */
export declare function getNetworkStatus(): string;
/**
 * assembly/prn-network-manager/synchronizePhases
 * @param nodeId1 `~lib/string/String`
 * @param nodeId2 `~lib/string/String`
 * @returns `bool`
 */
export declare function synchronizePhases(nodeId1: string, nodeId2: string): boolean;
/**
 * assembly/prn-network-manager/broadcastMemory
 * @param sourceId `~lib/string/String`
 * @param fragment `assembly/resonlang/ResonantFragment`
 * @returns `i32`
 */
export declare function broadcastMemory(sourceId: string, fragment: __Internref9): number;
/**
 * assembly/prn-network-manager/handleNodeMessage
 * @param nodeId `~lib/string/String`
 * @param messageType `~lib/string/String`
 * @param payload `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function handleNodeMessage(nodeId: string, messageType: string, payload: string): string;
/** assembly/resonlang/ResonantFragment */
declare class __Internref9 extends Number {
  private __nominal9: symbol;
  private __nominal0: symbol;
}
