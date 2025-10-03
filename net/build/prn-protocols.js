async function instantiate(module, imports = {}) {
  const adaptedImports = {
    env: Object.assign(Object.create(globalThis), imports.env || {}, {
      "console.log"(text) {
        // ~lib/bindings/dom/console.log(~lib/string/String) => void
        text = __liftString(text >>> 0);
        console.log(text);
      },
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
      "Date.now"() {
        // ~lib/bindings/dom/Date.now() => f64
        return Date.now();
      },
    }),
  };
  const { exports } = await WebAssembly.instantiate(module, adaptedImports);
  const memory = exports.memory || imports.env.memory;
  const adaptedExports = Object.setPrototypeOf({
    ProtocolType: (values => (
      // assembly/prn-protocols/ProtocolType
      values[values.EIP_REQUEST = exports["ProtocolType.EIP_REQUEST"].valueOf()] = "EIP_REQUEST",
      values[values.EIP_RESPONSE = exports["ProtocolType.EIP_RESPONSE"].valueOf()] = "EIP_RESPONSE",
      values[values.MTP_INITIATE = exports["ProtocolType.MTP_INITIATE"].valueOf()] = "MTP_INITIATE",
      values[values.MTP_CONFIRM = exports["ProtocolType.MTP_CONFIRM"].valueOf()] = "MTP_CONFIRM",
      values[values.RRP_DISCOVER = exports["ProtocolType.RRP_DISCOVER"].valueOf()] = "RRP_DISCOVER",
      values[values.RRP_ROUTE = exports["ProtocolType.RRP_ROUTE"].valueOf()] = "RRP_ROUTE",
      values[values.SYNC_PHASE = exports["ProtocolType.SYNC_PHASE"].valueOf()] = "SYNC_PHASE",
      values[values.HEARTBEAT = exports["ProtocolType.HEARTBEAT"].valueOf()] = "HEARTBEAT",
      values
    ))({}),
    initializeProtocols() {
      // assembly/prn-protocols/initializeProtocols() => assembly/prn-protocols/ProtocolHandler
      return __liftInternref(exports.initializeProtocols() >>> 0);
    },
    handleProtocolMessage(handler, node, message) {
      // assembly/prn-protocols/handleProtocolMessage(assembly/prn-protocols/ProtocolHandler, assembly/prn-node/NetworkNode, assembly/prn-protocols/ProtocolMessage) => assembly/prn-protocols/ProtocolMessage | null
      handler = __retain(__lowerInternref(handler) || __notnull());
      node = __retain(__lowerInternref(node) || __notnull());
      message = __lowerInternref(message) || __notnull();
      try {
        return __liftInternref(exports.handleProtocolMessage(handler, node, message) >>> 0);
      } finally {
        __release(handler);
        __release(node);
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
  return adaptedExports;
}
export const {
  memory,
  __new,
  __pin,
  __unpin,
  __collect,
  __rtti_base,
  ProtocolType,
  initializeProtocols,
  handleProtocolMessage,
} = await (async url => instantiate(
  await (async () => {
    const isNodeOrBun = typeof process != "undefined" && process.versions != null && (process.versions.node != null || process.versions.bun != null);
    if (isNodeOrBun) { return globalThis.WebAssembly.compile(await (await import("node:fs/promises")).readFile(url)); }
    else { return await globalThis.WebAssembly.compileStreaming(globalThis.fetch(url)); }
  })(), {
  }
))(new URL("prn-protocols.wasm", import.meta.url));
