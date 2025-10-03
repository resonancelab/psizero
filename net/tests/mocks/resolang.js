export class ResonantFragment {
  constructor(coeffs, center, entropy) {
    this.coeffs = coeffs;
    this.center = center;
    this.entropy = entropy;
  }

  static encode(pattern) {
    return new ResonantFragment(new Map(), [0, 0], 0);
  }
}

export class EntangledNode {
  constructor(id, pri, phaseRing, coherence) {
    this.id = id;
    this.pri = pri;
    this.phaseRing = phaseRing;
    this.coherence = coherence;
  }

  static generateNode(p1, p2, p3) {
    return new EntangledNode(`Node_${p1}_${p2}_${p3}`, [p1, p2, p3], [], 0);
  }
}

export class Attractor {
  constructor(symbol, primes, targetPhase, coherence) {
    this.symbol = symbol;
    this.primes = primes;
    this.targetPhase = targetPhase;
    this.coherence = coherence;
  }

  static create(symbol, coherence) {
    return new Attractor(symbol, [], [], coherence);
  }
}

export function tensor(a, b) {
  return new ResonantFragment(new Map(), [0, 0], 0);
}

export function collapse(fragment) {
  return fragment;
}

export function linkEntanglement(a, b) {}

export function route(a, b, via) {
  return true;
}