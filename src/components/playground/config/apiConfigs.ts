import {
  Cpu, Target, Globe, Brain, Hexagon, Atom, Network, Settings
} from "lucide-react";
import { ApiConfig } from '../types';

export const apiConfigs: ApiConfig[] = [
  {
    id: '3sat',
    name: '3-SAT Problem',
    icon: Brain,
    color: 'blue',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      plateauThreshold: 1e-6,
      eta0: 0.3,
      etaDecay: 0.002
    },
    defaultPayload: {
      Problem: '3sat',
      Spec: {
        variables: 4,
        clauses: [
          [{"var": 1, "neg": false}, {"var": 2, "neg": true}, {"var": 3, "neg": false}],
          [{"var": 2, "neg": false}, {"var": 3, "neg": false}, {"var": 4, "neg": true}],
          [{"var": 1, "neg": true}, {"var": 3, "neg": true}, {"var": 4, "neg": false}]
        ]
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Solve Boolean satisfiability problems with 3 literals per clause'
  },
  {
    id: 'ksat',
    name: 'k-SAT Problem',
    icon: Cpu,
    color: 'purple',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      k: 4,
      plateauThreshold: 1e-6
    },
    defaultPayload: {
      Problem: 'ksat',
      Spec: {
        variables: 5,
        k: 4,
        clauses: [
          [{"var": 1, "neg": false}, {"var": 2, "neg": true}, {"var": 3, "neg": false}, {"var": 4, "neg": true}],
          [{"var": 2, "neg": false}, {"var": 3, "neg": true}, {"var": 4, "neg": false}, {"var": 5, "neg": true}]
        ]
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Generalized SAT with k literals per clause'
  },
  {
    id: 'subset-sum',
    name: 'Subset Sum',
    icon: Target,
    color: 'emerald',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      plateauThreshold: 1e-6
    },
    defaultPayload: {
      Problem: 'subsetsum',
      Spec: {
        numbers: [3, 7, 1, 14, 2, 9, 5],
        target: 15
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Find subset of weights that sum to target value'
  },
  {
    id: 'hamiltonian',
    name: 'Hamiltonian Path',
    icon: Network,
    color: 'cyan',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 8000,
      plateauThreshold: 1e-6
    },
    defaultPayload: {
      Problem: 'hamiltonian',
      Spec: {
        nodes: 5,
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 0],
          [0, 2], [1, 3], [2, 4]
        ]
      },
      Config: {
        stop: {
          iterMax: 8000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Find path visiting all vertices exactly once'
  },
  {
    id: 'vertex-cover',
    name: 'Vertex Cover',
    icon: Hexagon,
    color: 'amber',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      coverSize: 3
    },
    defaultPayload: {
      Problem: 'vertexcover',
      Spec: {
        nodes: 6,
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
          [0, 3], [1, 4], [2, 5]
        ],
        cover_size: 3
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Find minimum set of vertices covering all edges'
  },
  {
    id: 'clique',
    name: 'Clique Detection',
    icon: Globe,
    color: 'pink',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      cliqueSize: 3
    },
    defaultPayload: {
      Problem: 'clique',
      Spec: {
        nodes: 5,
        edges: [
          [0, 1], [0, 2], [0, 3],
          [1, 2], [1, 3],
          [2, 3], [2, 4],
          [3, 4]
        ],
        clique_size: 3
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Find complete subgraph of size k'
  },
  {
    id: 'exact-cover',
    name: 'Exact 3-Cover',
    icon: Atom,
    color: 'indigo',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 6000,
      plateauThreshold: 1e-6
    },
    defaultPayload: {
      Problem: 'exact3cover',
      Spec: {
        universe: 9,
        subsets: [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
          [1, 4, 7],
          [2, 5, 8],
          [3, 6, 9]
        ]
      },
      Config: {
        stop: {
          iterMax: 6000,
          plateauEps: 1e-6
        }
      }
    },
    description: 'Partition universe into disjoint 3-element sets'
  },
  {
    id: 'custom',
    name: 'Custom Problem',
    icon: Settings,
    color: 'teal',
    endpoint: '/srs/solve',
    params: {
      maxIterations: 5000,
      plateauThreshold: 1e-6
    },
    defaultPayload: {
      Problem: '3sat',
      Spec: {
        variables: 3,
        clauses: [
          [{"var": 1, "neg": false}, {"var": 2, "neg": false}, {"var": 3, "neg": true}]
        ]
      },
      Config: {
        stop: {
          iterMax: 5000,
          plateauEps: 1e-6
        },
        schedules: {
          eta0: 0.3,
          etaDecay: 0.002
        }
      }
    },
    description: 'Define your own custom constraint problem'
  }
];