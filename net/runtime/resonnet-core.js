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
    }),
  };
  const { exports } = await WebAssembly.instantiate(module, adaptedImports);
  const memory = exports.memory || imports.env.memory;
  const adaptedExports = Object.setPrototypeOf({
    ProtocolType: (values => (
      // assembly/types/ProtocolType
      values[values.EIP = exports["ProtocolType.EIP"].valueOf()] = "EIP",
      values[values.MTP = exports["ProtocolType.MTP"].valueOf()] = "MTP",
      values[values.RRP = exports["ProtocolType.RRP"].valueOf()] = "RRP",
      values[values.PSP = exports["ProtocolType.PSP"].valueOf()] = "PSP",
      values
    ))({}),
    NetworkError: (values => (
      // assembly/types/NetworkError
      values[values.NODE_NOT_FOUND = exports["NetworkError.NODE_NOT_FOUND"].valueOf()] = "NODE_NOT_FOUND",
      values[values.NODE_ALREADY_EXISTS = exports["NetworkError.NODE_ALREADY_EXISTS"].valueOf()] = "NODE_ALREADY_EXISTS",
      values[values.ENTANGLEMENT_FAILED = exports["NetworkError.ENTANGLEMENT_FAILED"].valueOf()] = "ENTANGLEMENT_FAILED",
      values[values.LOW_COHERENCE = exports["NetworkError.LOW_COHERENCE"].valueOf()] = "LOW_COHERENCE",
      values[values.NOT_ENTANGLED = exports["NetworkError.NOT_ENTANGLED"].valueOf()] = "NOT_ENTANGLED",
      values[values.MEMORY_FULL = exports["NetworkError.MEMORY_FULL"].valueOf()] = "MEMORY_FULL",
      values[values.NETWORK_UNSTABLE = exports["NetworkError.NETWORK_UNSTABLE"].valueOf()] = "NETWORK_UNSTABLE",
      values[values.INVALID_PRIME = exports["NetworkError.INVALID_PRIME"].valueOf()] = "INVALID_PRIME",
      values[values.SYNCHRONIZATION_FAILED = exports["NetworkError.SYNCHRONIZATION_FAILED"].valueOf()] = "SYNCHRONIZATION_FAILED",
      values
    ))({}),
    ProtocolError: (values => (
      // assembly/types/ProtocolError
      values[values.TIMEOUT = exports["ProtocolError.TIMEOUT"].valueOf()] = "TIMEOUT",
      values[values.INVALID_MESSAGE = exports["ProtocolError.INVALID_MESSAGE"].valueOf()] = "INVALID_MESSAGE",
      values[values.NOT_ENTANGLED = exports["ProtocolError.NOT_ENTANGLED"].valueOf()] = "NOT_ENTANGLED",
      values[values.LOW_COHERENCE = exports["ProtocolError.LOW_COHERENCE"].valueOf()] = "LOW_COHERENCE",
      values[values.ROUTE_NOT_FOUND = exports["ProtocolError.ROUTE_NOT_FOUND"].valueOf()] = "ROUTE_NOT_FOUND",
      values[values.SYNC_FAILED = exports["ProtocolError.SYNC_FAILED"].valueOf()] = "SYNC_FAILED",
      values[values.FIDELITY_TOO_LOW = exports["ProtocolError.FIDELITY_TOO_LOW"].valueOf()] = "FIDELITY_TOO_LOW",
      values[values.MESSAGE_TOO_LARGE = exports["ProtocolError.MESSAGE_TOO_LARGE"].valueOf()] = "MESSAGE_TOO_LARGE",
      values[values.SIGNATURE_INVALID = exports["ProtocolError.SIGNATURE_INVALID"].valueOf()] = "SIGNATURE_INVALID",
      values
    ))({}),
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
  NetworkError,
  ProtocolError,
} = await (async url => instantiate(
  await (async () => {
    const isNodeOrBun = typeof process != "undefined" && process.versions != null && (process.versions.node != null || process.versions.bun != null);
    if (isNodeOrBun) { return globalThis.WebAssembly.compile(await (await import("node:fs/promises")).readFile(url)); }
    else { return await globalThis.WebAssembly.compileStreaming(globalThis.fetch(url)); }
  })(), {
  }
))(new URL("resonnet-core.wasm", import.meta.url));
