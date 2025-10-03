export interface ResonanceSpace {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'locked' | 'archived';
  memberCount: number;
  ownerOrg: string;
  createdAt: string;
  epoch: number;
  version: number;
  config: {
    basis: {
      primes: number[];
      order: 'ascending' | 'descending' | 'learned';
      cutoff: number;
    };
    phases: {
      golden: boolean;
      silver: boolean;
    };
    operators: {
      resonanceTarget: number;
      localityBias: number;
      mixer: {
        gamma0: number;
        temperature0: number;
      };
    };
    entropy: {
      lambda: number;
      collapseThreshold: number;
    };
    policy: {
      maxMembers: number;
      publishHz: number;
      allowGuest: boolean;
    };
  };
  telemetry: {
    resonanceStrength: number;
    coherence: number;
    locality: number;
    entropy: number;
    dominance: number;
  };
}

export interface SpaceMember {
  id: string;
  userId: string;
  email: string;
  role: 'owner' | 'admin' | 'writer' | 'reader';
  joinedAt: string;
  lastActivity: string;
  isOnline: boolean;
}