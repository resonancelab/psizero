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
    }),
  };
  const { exports } = await WebAssembly.instantiate(module, adaptedImports);
  const memory = exports.memory || imports.env.memory;
  const adaptedExports = Object.setPrototypeOf({
    createNetworkNode(id, primes) {
      // assembly/prn-node/createNetworkNode(~lib/string/String, ~lib/array/Array<u32> | null?) => assembly/prn-node/NetworkNode
      id = __retain(__lowerString(id) || __notnull());
      primes = __lowerArray(__setU32, 7, 2, primes);
      try {
        exports.__setArgumentsLength(arguments.length);
        return __liftInternref(exports.createNetworkNode(id, primes) >>> 0);
      } finally {
        __release(id);
      }
    },
    initializeNode(nodeId) {
      // assembly/prn-node/initializeNode(~lib/string/String) => assembly/prn-node/NetworkNode
      nodeId = __lowerString(nodeId) || __notnull();
      return __liftInternref(exports.initializeNode(nodeId) >>> 0);
    },
    connectNodes(node1, node2, strength) {
      // assembly/prn-node/connectNodes(assembly/prn-node/NetworkNode, assembly/prn-node/NetworkNode, f64?) => bool
      node1 = __retain(__lowerInternref(node1) || __notnull());
      node2 = __lowerInternref(node2) || __notnull();
      try {
        exports.__setArgumentsLength(arguments.length);
        return exports.connectNodes(node1, node2, strength) != 0;
      } finally {
        __release(node1);
      }
    },
    broadcastMemory(source, fragment) {
      // assembly/prn-node/broadcastMemory(assembly/prn-node/NetworkNode, assembly/resonlang/ResonantFragment) => i32
      source = __retain(__lowerInternref(source) || __notnull());
      fragment = __lowerInternref(fragment) || __notnull();
      try {
        return exports.broadcastMemory(source, fragment);
      } finally {
        __release(source);
      }
    },
    handleHeartbeat(node, payload) {
      // assembly/prn-node/handleHeartbeat(assembly/prn-node/NetworkNode, ~lib/string/String) => ~lib/string/String
      node = __retain(__lowerInternref(node) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handleHeartbeat(node, payload) >>> 0);
      } finally {
        __release(node);
      }
    },
    handleEntanglementRequest(node, payload) {
      // assembly/prn-node/handleEntanglementRequest(assembly/prn-node/NetworkNode, ~lib/string/String) => ~lib/string/String
      node = __retain(__lowerInternref(node) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handleEntanglementRequest(node, payload) >>> 0);
      } finally {
        __release(node);
      }
    },
    handleMemoryTransfer(node, payload) {
      // assembly/prn-node/handleMemoryTransfer(assembly/prn-node/NetworkNode, ~lib/string/String) => ~lib/string/String
      node = __retain(__lowerInternref(node) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handleMemoryTransfer(node, payload) >>> 0);
      } finally {
        __release(node);
      }
    },
    handlePhaseSync(node, payload) {
      // assembly/prn-node/handlePhaseSync(assembly/prn-node/NetworkNode, ~lib/string/String) => ~lib/string/String
      node = __retain(__lowerInternref(node) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handlePhaseSync(node, payload) >>> 0);
      } finally {
        __release(node);
      }
    },
    handleMessage(nodePtr, messageType, payload) {
      // assembly/prn-node/handleMessage(assembly/prn-node/NetworkNode, i32, ~lib/string/String) => ~lib/string/String
      nodePtr = __retain(__lowerInternref(nodePtr) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handleMessage(nodePtr, messageType, payload) >>> 0);
      } finally {
        __release(nodePtr);
      }
    },
    getNodeStatus(node) {
      // assembly/prn-node/getNodeStatus(assembly/prn-node/NetworkNode) => ~lib/string/String
      node = __lowerInternref(node) || __notnull();
      return __liftString(exports.getNodeStatus(node) >>> 0);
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
  createNetworkNode,
  initializeNode,
  connectNodes,
  broadcastMemory,
  handleHeartbeat,
  handleEntanglementRequest,
  handleMemoryTransfer,
  handlePhaseSync,
  handleMessage,
  getNodeStatus,
} = await (async url => instantiate(
  await (async () => {
    const isNodeOrBun = typeof process != "undefined" && process.versions != null && (process.versions.node != null || process.versions.bun != null);
    if (isNodeOrBun) { return globalThis.WebAssembly.compile(await (await import("node:fs/promises")).readFile(url)); }
    else { return await globalThis.WebAssembly.compileStreaming(globalThis.fetch(url)); }
  })(), {
  }
))(new URL("prn-node.wasm", import.meta.url));
