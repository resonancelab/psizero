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
    createNode(nodeId) {
      // assembly/prn-network-manager/createNode(~lib/string/String) => bool
      nodeId = __lowerString(nodeId) || __notnull();
      return exports.createNode(nodeId) != 0;
    },
    connectNodesByID(nodeId1, nodeId2, strength) {
      // assembly/prn-network-manager/connectNodesByID(~lib/string/String, ~lib/string/String, f64?) => bool
      nodeId1 = __retain(__lowerString(nodeId1) || __notnull());
      nodeId2 = __lowerString(nodeId2) || __notnull();
      try {
        exports.__setArgumentsLength(arguments.length);
        return exports.connectNodesByID(nodeId1, nodeId2, strength) != 0;
      } finally {
        __release(nodeId1);
      }
    },
    getNodeStatus(nodeId) {
      // assembly/prn-network-manager/getNodeStatus(~lib/string/String) => ~lib/string/String
      nodeId = __lowerString(nodeId) || __notnull();
      return __liftString(exports.getNodeStatus(nodeId) >>> 0);
    },
    sendHeartbeat(nodeId) {
      // assembly/prn-network-manager/sendHeartbeat(~lib/string/String) => bool
      nodeId = __lowerString(nodeId) || __notnull();
      return exports.sendHeartbeat(nodeId) != 0;
    },
    getAllNodeIds() {
      // assembly/prn-network-manager/getAllNodeIds() => ~lib/array/Array<~lib/string/String>
      return __liftArray(pointer => __liftString(__getU32(pointer)), 2, exports.getAllNodeIds() >>> 0);
    },
    getNetworkStatus() {
      // assembly/prn-network-manager/getNetworkStatus() => ~lib/string/String
      return __liftString(exports.getNetworkStatus() >>> 0);
    },
    synchronizePhases(nodeId1, nodeId2) {
      // assembly/prn-network-manager/synchronizePhases(~lib/string/String, ~lib/string/String) => bool
      nodeId1 = __retain(__lowerString(nodeId1) || __notnull());
      nodeId2 = __lowerString(nodeId2) || __notnull();
      try {
        return exports.synchronizePhases(nodeId1, nodeId2) != 0;
      } finally {
        __release(nodeId1);
      }
    },
    broadcastMemory(sourceId, fragment) {
      // assembly/prn-network-manager/broadcastMemory(~lib/string/String, assembly/resonlang/ResonantFragment) => i32
      sourceId = __retain(__lowerString(sourceId) || __notnull());
      fragment = __lowerInternref(fragment) || __notnull();
      try {
        return exports.broadcastMemory(sourceId, fragment);
      } finally {
        __release(sourceId);
      }
    },
    handleNodeMessage(nodeId, messageType, payload) {
      // assembly/prn-network-manager/handleNodeMessage(~lib/string/String, ~lib/string/String, ~lib/string/String) => ~lib/string/String
      nodeId = __retain(__lowerString(nodeId) || __notnull());
      messageType = __retain(__lowerString(messageType) || __notnull());
      payload = __lowerString(payload) || __notnull();
      try {
        return __liftString(exports.handleNodeMessage(nodeId, messageType, payload) >>> 0);
      } finally {
        __release(nodeId);
        __release(messageType);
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
  function __liftArray(liftElement, align, pointer) {
    if (!pointer) return null;
    const
      dataStart = __getU32(pointer + 4),
      length = __dataview.getUint32(pointer + 12, true),
      values = new Array(length);
    for (let i = 0; i < length; ++i) values[i] = liftElement(dataStart + (i << align >>> 0));
    return values;
  }
  class Internref extends Number {}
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
  function __getU32(pointer) {
    try {
      return __dataview.getUint32(pointer, true);
    } catch {
      __dataview = new DataView(memory.buffer);
      return __dataview.getUint32(pointer, true);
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
  createNode,
  connectNodesByID,
  getNodeStatus,
  sendHeartbeat,
  getAllNodeIds,
  getNetworkStatus,
  synchronizePhases,
  broadcastMemory,
  handleNodeMessage,
} = await (async url => instantiate(
  await (async () => {
    const isNodeOrBun = typeof process != "undefined" && process.versions != null && (process.versions.node != null || process.versions.bun != null);
    if (isNodeOrBun) { return globalThis.WebAssembly.compile(await (await import("node:fs/promises")).readFile(url)); }
    else { return await globalThis.WebAssembly.compileStreaming(globalThis.fetch(url)); }
  })(), {
  }
))(new URL("prn-network-manager.wasm", import.meta.url));
