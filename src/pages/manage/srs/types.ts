export interface FormData {
  problemName: string;
  problemType: 'TSP' | 'SAT' | 'KNAPSACK' | 'GRAPH_COLORING' | 'MAX_CLIQUE' | 'SUBSET_SUM' | '';
  problemDesc: string;
  problemSize: string;
  problemData: File | null;
}

export interface ConfigFormData {
  configName: string;
  algorithm: 'quantum_annealing' | 'simulated_annealing' | 'genetic_algorithm' | 'branch_bound' | 'hybrid' | '';
  configDesc: string;
  maxIterations: string;
  timeout: string;
  temperature: number;
  coolingRate: number;
  populationSize: number;
  mutationRate: number;
}

export interface FormErrors {
  [key: string]: string;
}