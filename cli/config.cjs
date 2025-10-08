/**
 * Configuration and Constants for Quantum Communication CLI
 */

// API Configuration
const API_BASE = 'https://nphardsolver.com';
const API_KEY = 'dev-key';
const SPACE_NAME = 'quaternionic-communication-global';

// Prime basis for holographic encoding (first 16 primes for quantum states)
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];

// Mathematical constants
const PHI = 1.6180339887498948; // Golden ratio (φ) - accurate to 16 decimal places
const SILVER_RATIO = 2.4142135623730951; // Silver ratio (δ_S = 1 + √2) - accurate
const PI = Math.PI;

// Quantum constants for Prime Resonance Network (simulation units)
const PLANCK_REDUCED = 1.054571817e-34; // ℏ in Joule⋅seconds
const RESONANCE_THRESHOLD = 0.7; // Empirically determined for stable entanglement
const COHERENCE_THRESHOLD = 0.9; // High coherence requirement for quantum operations
const ENTROPY_DECAY_RATE = 0.02; // Decoherence rate per simulation step

// Space configuration for RNET
const SPACE_CONFIG = {
  config: {
    name: SPACE_NAME,
    basis: {
      primes: PRIMES,
      order: 'ascending',
      cutoff: 2048
    },
    phases: {
      golden: true,
      silver: true,
      custom: []
    },
    operators: {
      mixer: {
        gamma0: 0.15,
        gammaGrowth: 0.0005,
        temperature0: 0.8,
        beta: 0.99
      },
      resonanceTarget: 0.95,
      localityBias: 0.05,
      semantic: {
        enabled: false,
        kernel: 'prime'
      }
    },
    entropy: {
      lambda: 0.01,
      plateauEps: 1e-6,
      plateauT: 150,
      collapseThreshold: 0.98
    },
    policy: {
      maxMembers: 128,
      publishHz: 30,
      historySeconds: 600,
      allowGuest: false
    }
  }
};

module.exports = {
  API_BASE,
  API_KEY,
  SPACE_NAME,
  PRIMES,
  PHI,
  SILVER_RATIO,
  PI,
  PLANCK_REDUCED,
  RESONANCE_THRESHOLD,
  COHERENCE_THRESHOLD,
  ENTROPY_DECAY_RATE,
  SPACE_CONFIG
};