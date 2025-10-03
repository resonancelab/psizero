/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/** assembly/types/ProtocolType */
export declare enum ProtocolType {
  /** @type `i32` */
  EIP,
  /** @type `i32` */
  MTP,
  /** @type `i32` */
  RRP,
  /** @type `i32` */
  PSP,
}
/** assembly/types/NetworkError */
export declare enum NetworkError {
  /** @type `i32` */
  NODE_NOT_FOUND,
  /** @type `i32` */
  NODE_ALREADY_EXISTS,
  /** @type `i32` */
  ENTANGLEMENT_FAILED,
  /** @type `i32` */
  LOW_COHERENCE,
  /** @type `i32` */
  NOT_ENTANGLED,
  /** @type `i32` */
  MEMORY_FULL,
  /** @type `i32` */
  NETWORK_UNSTABLE,
  /** @type `i32` */
  INVALID_PRIME,
  /** @type `i32` */
  SYNCHRONIZATION_FAILED,
}
/** assembly/types/ProtocolError */
export declare enum ProtocolError {
  /** @type `i32` */
  TIMEOUT,
  /** @type `i32` */
  INVALID_MESSAGE,
  /** @type `i32` */
  NOT_ENTANGLED,
  /** @type `i32` */
  LOW_COHERENCE,
  /** @type `i32` */
  ROUTE_NOT_FOUND,
  /** @type `i32` */
  SYNC_FAILED,
  /** @type `i32` */
  FIDELITY_TOO_LOW,
  /** @type `i32` */
  MESSAGE_TOO_LARGE,
  /** @type `i32` */
  SIGNATURE_INVALID,
}
