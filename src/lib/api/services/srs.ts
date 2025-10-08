import apiClient from '../client';
import {
  SRSRequest,
  SRSolution,
  ApiResponse
} from '../types';

// Types for SRS management
export interface SRSProblem {
  id: string;
  name: string;
  type: 'TSP' | 'SAT' | 'KNAPSACK' | 'GRAPH_COLORING' | 'MAX_CLIQUE' | 'SUBSET_SUM';
  description?: string;
  size: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  status: 'unsolved' | 'solving' | 'solved' | 'failed';
  attempts: number;
  createdAt: string;
  bestSolution?: {
    value: number;
    time: number;
    algorithm: string;
    solvedAt: string;
  };
  data?: Record<string, unknown>;
}

export interface SRSSolverConfig {
  id: string;
  name: string;
  description?: string;
  algorithm: 'quantum_annealing' | 'simulated_annealing' | 'genetic_algorithm' | 'branch_bound' | 'hybrid';
  parameters: {
    maxIterations: number;
    temperature?: number;
    coolingRate?: number;
    populationSize?: number;
    mutationRate?: number;
    primeBasisSize?: number;
    resonanceThreshold?: number;
  };
  isActive: boolean;
  createdAt: string;
  performance?: {
    avgSolveTime: number;
    successRate: number;
    problemsSolved: number;
  };
}

export class SRSApiService {
  /**
   * Solve an NP-complete problem using Symbolic Resonance
   */
  async solve(request: SRSRequest): Promise<ApiResponse<SRSolution>> {
    return apiClient.post<SRSolution>('/srs/solve', request);
  }

  // Problem Management

  /**
   * Get all problems
   */
  async getProblems(): Promise<ApiResponse<SRSProblem[]>> {
    return apiClient.get<SRSProblem[]>('/srs/problems');
  }

  /**
   * Get a single problem by ID
   */
  async getProblem(id: string): Promise<ApiResponse<SRSProblem>> {
    return apiClient.get<SRSProblem>(`/srs/problems/${id}`);
  }

  /**
   * Create a new problem
   */
  async createProblem(problem: Omit<SRSProblem, 'id' | 'createdAt'>): Promise<ApiResponse<SRSProblem>> {
    return apiClient.post<SRSProblem>('/srs/problems', problem);
  }

  /**
   * Update an existing problem
   */
  async updateProblem(id: string, problem: Partial<SRSProblem>): Promise<ApiResponse<SRSProblem>> {
    return apiClient.put<SRSProblem>(`/srs/problems/${id}`, problem);
  }

  /**
   * Delete a problem
   */
  async deleteProblem(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/srs/problems/${id}`);
  }

  // Solver Configuration Management

  /**
   * Get all solver configurations
   */
  async getConfigs(): Promise<ApiResponse<SRSSolverConfig[]>> {
    return apiClient.get<SRSSolverConfig[]>('/srs/configs');
  }

  /**
   * Get a single solver configuration by ID
   */
  async getConfig(id: string): Promise<ApiResponse<SRSSolverConfig>> {
    return apiClient.get<SRSSolverConfig>(`/srs/configs/${id}`);
  }

  /**
   * Create a new solver configuration
   */
  async createConfig(config: Omit<SRSSolverConfig, 'id' | 'createdAt'>): Promise<ApiResponse<SRSSolverConfig>> {
    return apiClient.post<SRSSolverConfig>('/srs/configs', config);
  }

  /**
   * Update an existing solver configuration
   */
  async updateConfig(id: string, config: Partial<SRSSolverConfig>): Promise<ApiResponse<SRSSolverConfig>> {
    return apiClient.put<SRSSolverConfig>(`/srs/configs/${id}`, config);
  }

  /**
   * Delete a solver configuration
   */
  async deleteConfig(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/srs/configs/${id}`);
  }

  /**
   * Solve a 3-SAT problem
   */
  async solve3SAT(
    variables: number,
    clauses: Array<Array<{ var: number; neg: boolean }>>,
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    const request: SRSRequest = {
      Problem: '3sat',
      Spec: { variables, clauses },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Solve a Subset Sum problem
   */
  async solveSubsetSum(
    weights: number[],
    target: number,
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    const request: SRSRequest = {
      Problem: 'subsetsum',
      Spec: { weights, target },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Solve a Hamiltonian Path problem
   */
  async solveHamiltonianPath(
    adjacencyMatrix: number[][],
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    // Convert adjacency matrix to the expected format
    const edges = [];
    for (let i = 0; i < adjacencyMatrix.length; i++) {
      for (let j = 0; j < adjacencyMatrix[i].length; j++) {
        if (adjacencyMatrix[i][j] === 1) {
          edges.push([i, j]);
        }
      }
    }

    const request: SRSRequest = {
      Problem: 'hamiltonian_path',
      Spec: { edges },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Solve a Vertex Cover problem
   */
  async solveVertexCover(
    edges: Array<[number, number]>,
    maxCoverSize?: number,
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    const request: SRSRequest = {
      Problem: 'vertex_cover',
      Spec: { edges, maxCoverSize },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Solve a Graph Clique problem
   */
  async solveClique(
    edges: Array<[number, number]>,
    minCliqueSize?: number,
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    const request: SRSRequest = {
      Problem: 'clique',
      Spec: { edges, minCliqueSize },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Solve an Exact Cover (X3C) problem
   */
  async solveX3C(
    universe: number[],
    subsets: number[][],
    config?: SRSRequest['Config']
  ): Promise<ApiResponse<SRSolution>> {
    const request: SRSRequest = {
      Problem: 'x3c',
      Spec: { universe, subsets },
      Config: config
    };

    return this.solve(request);
  }

  /**
   * Get default configuration for different problem types
   */
  getDefaultConfig(problemType: string) {
    const baseConfig = {
      stop: {
        plateauEps: 1e-6,
        plateauT: 150,
        massThreshold: 0.97,
        satProb: 0.995,
        iterMax: 20000,
        restarts: 20
      },
      entropy: {
        lambdaPrime: 0.1,
        betaPrimes: 'auto'
      }
    };

    switch (problemType) {
      case '3sat':
        return {
          ...baseConfig,
          schedules: {
            eta0: 0.3,
            etaDecay: 0.002,
            alphaMin: 0.2,
            alphaGrowth: 0.01
          }
        };

      case 'subsetsum':
        return {
          ...baseConfig,
          schedules: {
            eta0: 0.25,
            etaDecay: 0.001,
            alphaMin: 0.15,
            alphaGrowth: 0.005
          }
        };

      default:
        return baseConfig;
    }
  }
}

// Create singleton instance
const srsApi = new SRSApiService();

export default srsApi;