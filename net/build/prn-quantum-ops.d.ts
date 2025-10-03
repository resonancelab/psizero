/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/** assembly/prn-quantum-ops/QuantumOp */
export declare enum QuantumOp {
  /** @type `i32` */
  SUPERPOSE,
  /** @type `i32` */
  MEASURE,
  /** @type `i32` */
  COLLAPSE,
  /** @type `i32` */
  TELEPORT,
  /** @type `i32` */
  ENTANGLE,
  /** @type `i32` */
  PHASE_SHIFT,
}
/**
 * assembly/prn-quantum-ops/createQuantumExecutor
 * @param node `assembly/prn-node/NetworkNode`
 * @returns `assembly/prn-quantum-ops/QuantumExecutor`
 */
export declare function createQuantumExecutor(node: __Internref7): __Internref18;
/**
 * assembly/prn-quantum-ops/executeQuantumOp
 * @param executor `assembly/prn-quantum-ops/QuantumExecutor`
 * @param operation `i32`
 * @param params `~lib/string/String`
 * @returns `~lib/string/String`
 */
export declare function executeQuantumOp(executor: __Internref18, operation: number, params: string): string;
/**
 * assembly/prn-quantum-ops/executeBatchOps
 * @param executor `assembly/prn-quantum-ops/QuantumExecutor`
 * @param operations `~lib/array/Array<i32>`
 * @param paramsList `~lib/array/Array<~lib/string/String>`
 * @returns `~lib/string/String`
 */
export declare function executeBatchOps(executor: __Internref18, operations: Array<number>, paramsList: Array<string>): string;
/** assembly/prn-node/NetworkNode */
declare class __Internref7 extends Number {
  private __nominal7: symbol;
  private __nominal0: symbol;
}
/** assembly/prn-quantum-ops/QuantumExecutor */
declare class __Internref18 extends Number {
  private __nominal18: symbol;
  private __nominal0: symbol;
}
