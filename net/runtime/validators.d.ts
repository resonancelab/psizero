/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/** validator-constellation/ValidatorNodeType */
export declare enum ValidatorNodeType {
  /** @type `i32` */
  PRIMARY,
  /** @type `i32` */
  SECONDARY,
  /** @type `i32` */
  OBSERVER,
}
/**
 * validator-constellation/createTestnetValidatorConstellation
 * @returns `validator-constellation/ValidatorConstellation`
 */
export declare function createTestnetValidatorConstellation(): __Internref8;
/** validator-constellation/ValidatorConstellation */
declare class __Internref8 extends Number {
  private __nominal8: symbol;
  private __nominal0: symbol;
}
