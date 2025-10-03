// SAI Core Library - Symbol Mapping and Prime-Based Encoding
export * from './types';
export * from './primes';
export * from './symbols';
export * from './encoding';
export * from './mapping';
export * from './entropy';
export * from './training';

// Main SAI classes for convenience
export { SAIPrimeGenerator } from './primes';
export { SAISymbolAnalyzer } from './symbols';
export { SAIPrimeMappingEngine } from './mapping';
export { SAIEncoder, SAIStreamingProcessor } from './encoding';
export { SAIEntropyCalculator } from './entropy';
export { SAITrainingEngine } from './training';