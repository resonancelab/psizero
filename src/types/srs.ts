export interface ProblemInstance {
  id: string;
  name: string;
  type: 'TSP' | 'SAT' | 'KNAPSACK' | 'GRAPH_COLORING' | 'MAX_CLIQUE' | 'SUBSET_SUM';
  description?: string;
  size: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  createdAt: string;
  status: 'unsolved' | 'solving' | 'solved' | 'failed';
  bestSolution?: {
    value: number;
    time: number;
    algorithm: string;
    solvedAt: string;
  };
  attempts: number;
}

export interface SolverConfig {
  id: string;
  name: string;
  description?: string;
  algorithm: 'quantum_annealing' | 'simulated_annealing' | 'genetic_algorithm' | 'branch_bound' | 'hybrid';
  parameters: {
    maxIterations: number;
    temperature: number;
    coolingRate: number;
    populationSize?: number;
    mutationRate?: number;
    crossoverRate?: number;
    primeBasisSize: number;
    resonanceThreshold: number;
  };
  isActive: boolean;
  createdAt: string;
  performance: {
    avgSolveTime: number;
    successRate: number;
    problemsSolved: number;
  };
}

export interface SolveJob {
  id: string;
  problemId: string;
  problemName: string;
  configId: string;
  configName: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  startTime: string;
  estimatedCompletion?: string;
  currentValue?: number;
  bestValue?: number;
  iterations: number;
  maxIterations: number;
}

export interface SolutionHistory {
  id: string;
  problemId: string;
  problemName: string;
  algorithm: string;
  value: number;
  time: number;
  iterations: number;
  solvedAt: string;
  parameters: Record<string, string | number | boolean>;
}