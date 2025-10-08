export interface ApiParameter {
  name: string;
  type: 'string' | 'integer' | 'boolean' | 'array' | 'object';
  required: boolean;
  description: string;
  example?: unknown;
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  title: string;
  description: string;
  parameters: ApiParameter[];
  category: string;
  tags: string[];
  sampleResponse?: unknown;
}

export const apiEndpoints: ApiEndpoint[] = [
  // SRS (Symbolic Resonance Solver) APIs
  {
    id: "srs-solve",
    method: "POST",
    path: "/v1/srs/solve",
    title: "Solve NP-Complete Problem",
    description: "Solve complex NP-complete problems using advanced Symbolic Resonance algorithms with multiple problem types support",
    category: "srs",
    tags: ["srs", "np-complete", "3sat", "subsetsum", "hamiltonian"],
    parameters: [
      {
        name: "problem",
        type: "string",
        required: true,
        description: "Problem type: 3sat, ksat, subsetsum, hamiltonian_path, vertex_cover, clique, x3c, custom",
        example: "3sat"
      },
      {
        name: "spec",
        type: "object",
        required: true,
        description: "Problem specification (variables, clauses, weights, etc.)",
        example: {
          variables: 4,
          clauses: [
            [{ var: 1, neg: false }, { var: 2, neg: true }, { var: 3, neg: false }],
            [{ var: 2, neg: false }, { var: 3, neg: false }, { var: 4, neg: true }]
          ]
        }
      },
      {
        name: "config",
        type: "object",
        required: false,
        description: "Advanced SRS algorithm configuration",
        example: {
          stop: { iterMax: 5000, plateauEps: 1e-6 },
          schedules: { eta0: 0.3, etaDecay: 0.002 }
        }
      },
    ],
    sampleResponse: {
      feasible: true,
      certificate: { assignment: [1, 0, 1, 0] },
      metrics: {
        entropy: 0.034,
        plateauDetected: true,
        dominance: 0.89,
        resonanceStrength: 0.95
      }
    }
  }
];