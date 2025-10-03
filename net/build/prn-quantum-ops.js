async function instantiate(module, imports = {}) {
  const adaptedImports = {
    env: Object.assign(Object.create(globalThis), imports.env || {}, {
      abort(message, fileName, lineNumber, columnNumber) {
        // ~lib/builtins/abort(~lib/string/String | null?, ~lib/string/String | null?, u32?, u32?) => void
        message = __liftString(message >>> 0);
        fileName = __liftString(fileName >>> 0);
        lineNumber = lineNumber >>> 0;
        columnNumber = columnNumber >>> 0;
        (() => {
          // @external.js
          throw Error(`${message} in ${fileName}:${lineNumber}:${columnNumber}`);
        })();
      },
      "console.log"(text) {
        // ~lib/bindings/dom/console.log(~lib/string/String) => void
        text = __liftString(text >>> 0);
        console.log(text);
      },
      seed() {
        // ~lib/builtins/seed() => f64
        return (() => {
          // @external.js
          return Date.now() * Math.random();
        })();
      },
    }),
  };
  const { exports } = await WebAssembly.instantiate(module, adaptedImports);
  const memory = exports.memory || imports.env.memory;
  const adaptedExports = Object.setPrototypeOf({
    QuantumOp: (values => (
      // assembly/prn-quantum-ops/QuantumOp
      values[values.SUPERPOSE = exports["QuantumOp.SUPERPOSE"].valueOf()] = "SUPERPOSE",
      values[values.MEASURE = exports["QuantumOp.MEASURE"].valueOf()] = "MEASURE",
      values[values.COLLAPSE = exports["QuantumOp.COLLAPSE"].valueOf()] = "COLLAPSE",
      values[values.TELEPORT = exports["QuantumOp.TELEPORT"].valueOf()] = "TELEPORT",
      values[values.ENTANGLE = exports["QuantumOp.ENTANGLE"].valueOf()] = "ENTANGLE",
      values[values.PHASE_SHIFT = exports["QuantumOp.PHASE_SHIFT"].valueOf()] = "PHASE_SHIFT",
      values
    ))({}),
    createQuantumExecutor(node) {
      // assembly/prn-quantum-ops/createQuantumExecutor(assembly/prn-node/NetworkNode) => assembly/prn-quantum-ops/QuantumExecutor
      node = __lowerInternref(node) || __notnull();
      return __liftInternref(exports.createQuantumExecutor(node) >>> 0);
    },
    executeQuantumOp(executor, operation, params) {
      // assembly/prn-quantum-ops/executeQuantumOp(assembly/prn-quantum-ops/QuantumExecutor, i32, ~lib/string/String) => ~lib/string/String
      executor = __retain(__lowerInternref(executor) || __notnull());
      params = __lowerString(params) || __notnull();
      try {
        return __liftString(exports.executeQuantumOp(executor, operation, params) >>> 0);
      } finally {
        __release(executor);
      }
    },
    executeBatchOps(executor, operations, paramsList) {
      // assembly/prn-quantum-ops/executeBatchOps(assembly/prn-quantum-ops/QuantumExecutor, ~lib/array/Array<i32>, ~lib/array/Array<~lib/string/String>) => ~lib/string/String
      executor = __retain(__lowerInternref(executor) || __notnull());
      operations = __retain(__lowerArray(__setU32, 21, 2, operations) || __notnull());
      paramsList = __lowerArray((pointer, value) => { __setU32(pointer, __lowerString(value) || __notnull()); }, 23, 2, paramsList) || __notnull();
      try {
        return __liftString(exports.executeBatchOps(executor, operations, paramsList) >>> 0);
      } finally {
        __release(executor);
        __release(operations);
      }
    },
  }, exports);
  function __liftString(pointer) {
    if (!pointer) return null;
    const
      end = pointer + new Uint32Array(memory.buffer)[pointer - 4 >>> 2] >>> 1,
      memoryU16 = new Uint16Array(memory.buffer);
    let
      start = pointer >>> 1,
      string = "";
    while (end - start > 1024) string += String.fromCharCode(...memoryU16.subarray(start, start += 1024));
    return string + String.fromCharCode(...memoryU16.subarray(start, end));
  }
  function __lowerString(value) {
    if (value == null) return 0;
    const
      length = value.length,
      pointer = exports.__new(length << 1, 2) >>> 0,
      memoryU16 = new Uint16Array(memory.buffer);
    for (let i = 0; i < length; ++i) memoryU16[(pointer >>> 1) + i] = value.charCodeAt(i);
    return pointer;
  }
  function __lowerArray(lowerElement, id, align, values) {
    if (values == null) return 0;
    const
      length = values.length,
      buffer = exports.__pin(exports.__new(length << align, 1)) >>> 0,
      header = exports.__pin(exports.__new(16, id)) >>> 0;
    __setU32(header + 0, buffer);
    __dataview.setUint32(header + 4, buffer, true);
    __dataview.setUint32(header + 8, length << align, true);
    __dataview.setUint32(header + 12, length, true);
    for (let i = 0; i < length; ++i) lowerElement(buffer + (i << align >>> 0), values[i]);
    exports.__unpin(buffer);
    exports.__unpin(header);
    return header;
  }
  class Internref extends Number {}
  const registry = new FinalizationRegistry(__release);
  function __liftInternref(pointer) {
    if (!pointer) return null;
    const sentinel = new Internref(__retain(pointer));
    registry.register(sentinel, pointer);
    return sentinel;
  }
  function __lowerInternref(value) {
    if (value == null) return 0;
    if (value instanceof Internref) return value.valueOf();
    throw TypeError("internref expected");
  }
  const refcounts = new Map();
  function __retain(pointer) {
    if (pointer) {
      const refcount = refcounts.get(pointer);
      if (refcount) refcounts.set(pointer, refcount + 1);
      else refcounts.set(exports.__pin(pointer), 1);
    }
    return pointer;
  }
  function __release(pointer) {
    if (pointer) {
      const refcount = refcounts.get(pointer);
      if (refcount === 1) exports.__unpin(pointer), refcounts.delete(pointer);
      else if (refcount) refcounts.set(pointer, refcount - 1);
      else throw Error(`invalid refcount '${refcount}' for reference '${pointer}'`);
    }
  }
  function __notnull() {
    throw TypeError("value must not be null");
  }
  let __dataview = new DataView(memory.buffer);
  function __setU32(pointer, value) {
    try {
      __dataview.setUint32(pointer, value, true);
    } catch {
      __dataview = new DataView(memory.buffer);
      __dataview.setUint32(pointer, value, true);
    }
  }
  return adaptedExports;
}
export const {
  memory,
  __new,
  __pin,
  __unpin,
  __collect,
  __rtti_base,
  QuantumOp,
  createQuantumExecutor,
  executeQuantumOp,
  executeBatchOps,
} = await (async url => instantiate(
  await (async () => {
    const isNodeOrBun = typeof process != "undefined" && process.versions != null && (process.versions.node != null || process.versions.bun != null);
    if (isNodeOrBun) { return globalThis.WebAssembly.compile(await (await import("node:fs/promises")).readFile(url)); }
    else { return await globalThis.WebAssembly.compileStreaming(globalThis.fetch(url)); }
  })(), {
  }
))(new URL("prn-quantum-ops.wasm", import.meta.url));
