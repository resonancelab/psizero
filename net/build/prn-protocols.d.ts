/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/** assembly/prn-protocols/ProtocolType */
export declare enum ProtocolType {
  /** @type `i32` */
  EIP_REQUEST,
  /** @type `i32` */
  EIP_RESPONSE,
  /** @type `i32` */
  MTP_INITIATE,
  /** @type `i32` */
  MTP_CONFIRM,
  /** @type `i32` */
  RRP_DISCOVER,
  /** @type `i32` */
  RRP_ROUTE,
  /** @type `i32` */
  SYNC_PHASE,
  /** @type `i32` */
  HEARTBEAT,
}
/**
 * assembly/prn-protocols/initializeProtocols
 * @returns `assembly/prn-protocols/ProtocolHandler`
 */
export declare function initializeProtocols(): __Internref7;
/**
 * assembly/prn-protocols/handleProtocolMessage
 * @param handler `assembly/prn-protocols/ProtocolHandler`
 * @param node `assembly/prn-node/NetworkNode`
 * @param message `assembly/prn-protocols/ProtocolMessage`
 * @returns `assembly/prn-protocols/ProtocolMessage | null`
 */
export declare function handleProtocolMessage(handler: __Internref7, node: __Internref14, message: __Internref25): __Internref25 | null;
/** assembly/prn-protocols/ProtocolHandler */
declare class __Internref7 extends Number {
  private __nominal7: symbol;
  private __nominal0: symbol;
}
/** assembly/prn-node/NetworkNode */
declare class __Internref14 extends Number {
  private __nominal14: symbol;
  private __nominal0: symbol;
}
/** assembly/prn-protocols/ProtocolMessage */
declare class __Internref25 extends Number {
  private __nominal25: symbol;
  private __nominal0: symbol;
}
